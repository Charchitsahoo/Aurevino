"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { invalidateCatalog } from "@/lib/catalog";
import { z } from "zod";
import { db } from "@/db";
import { orders, variants } from "@/db/schema";
import { NEXT_STATUS, requireAdmin } from "@/lib/admin";

export type AdminActionState = { ok: boolean; message?: string };

const statusSchema = z.object({
  orderId: z.string().min(1).max(60),
  to: z.enum(["shipped", "delivered", "cancelled"]),
});

/** Moves an order one step along its allowed flow. */
export async function updateOrderStatusAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const parsed = statusSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return;
  const { orderId, to } = parsed.data;

  const [order] = await db.select({ status: orders.status }).from(orders).where(eq(orders.id, orderId));
  if (!order) return;

  // Only follow the allowed flow (paid → shipped → delivered; pending → cancelled).
  const allowed = (NEXT_STATUS[order.status] ?? []).some((n) => n.to === to);
  if (!allowed) return;

  // The status in the WHERE clause stops two admins clicking at once from clashing.
  await db
    .update(orders)
    .set({ status: to })
    .where(and(eq(orders.id, orderId), eq(orders.status, order.status)));

  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath(`/orders/${orderId}`);
}

const variantSchema = z.object({
  slug: z.string().min(1).max(80),
  size: z.enum(["250g", "500g", "1kg"]),
  price: z.coerce.number().int("Price must be a whole number").min(1).max(100000),
  stock: z.coerce.number().int("Stock must be a whole number").min(0).max(100000),
});

/** Updates one size's price and stock. Used by the inventory table. */
export async function updateVariantAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  await requireAdmin();
  const parsed = variantSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Invalid values" };
  }
  const { slug, size, price, stock } = parsed.data;

  const updated = await db
    .update(variants)
    .set({ price, stock })
    .where(and(eq(variants.productSlug, slug), eq(variants.size, size)))
    .returning({ id: variants.id });
  if (updated.length === 0) return { ok: false, message: "Product not found" };

  invalidateCatalog();
  revalidatePath("/admin");
  revalidatePath("/admin/inventory");
  revalidatePath("/shop");
  revalidatePath(`/product/${slug}`);
  return { ok: true, message: "Saved" };
}
