"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { addresses } from "@/db/schema";
import { requireUser } from "@/lib/admin";
import { addressSchema } from "@/lib/validation";

export type AddressActionState = { ok: boolean; error?: string };

const MAX_ADDRESSES = 10;

const saveSchema = addressSchema.extend({
  id: z.string().max(60).optional(),
  label: z.enum(["Home", "Work", "Other"]),
  makeDefault: z.string().optional(),
});

export async function saveAddressAction(
  _prev: AddressActionState,
  formData: FormData,
): Promise<AddressActionState> {
  const user = await requireUser("/account/addresses");

  const parsed = saveSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the address and try again." };
  }
  const { id, label, makeDefault, line2, ...rest } = parsed.data;

  const existing = await db.select().from(addresses).where(eq(addresses.userId, user.id));
  const isEdit = !!id && existing.some((a) => a.id === id); // only ever touch the caller's own rows
  if (!isEdit && existing.length >= MAX_ADDRESSES) {
    return { ok: false, error: `You can save up to ${MAX_ADDRESSES} addresses.` };
  }

  const wantsDefault = makeDefault === "on" || existing.length === 0;

  await db.transaction(async (tx) => {
    if (wantsDefault) {
      await tx.update(addresses).set({ isDefault: false }).where(eq(addresses.userId, user.id));
    }
    const values = { ...rest, label, line2: line2 ?? null, userId: user.id };
    if (isEdit) {
      await tx
        .update(addresses)
        .set({ ...values, ...(wantsDefault ? { isDefault: true } : {}) })
        .where(and(eq(addresses.id, id!), eq(addresses.userId, user.id)));
    } else {
      await tx.insert(addresses).values({ ...values, isDefault: wantsDefault });
    }
  });

  revalidatePath("/account/addresses");
  revalidatePath("/checkout");
  return { ok: true };
}

export async function deleteAddressAction(formData: FormData): Promise<void> {
  const user = await requireUser("/account/addresses");
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  await db.transaction(async (tx) => {
    await tx.delete(addresses).where(and(eq(addresses.id, id), eq(addresses.userId, user.id)));
    // keep one default if any addresses remain
    const left = await tx.select().from(addresses).where(eq(addresses.userId, user.id));
    if (left.length > 0 && !left.some((a) => a.isDefault)) {
      await tx.update(addresses).set({ isDefault: true }).where(eq(addresses.id, left[0].id));
    }
  });
  revalidatePath("/account/addresses");
  revalidatePath("/checkout");
}

export async function setDefaultAddressAction(formData: FormData): Promise<void> {
  const user = await requireUser("/account/addresses");
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  await db.transaction(async (tx) => {
    const [mine] = await tx
      .select({ id: addresses.id })
      .from(addresses)
      .where(and(eq(addresses.id, id), eq(addresses.userId, user.id)));
    if (!mine) return;
    await tx.update(addresses).set({ isDefault: false }).where(eq(addresses.userId, user.id));
    await tx.update(addresses).set({ isDefault: true }).where(eq(addresses.id, id));
  });
  revalidatePath("/account/addresses");
  revalidatePath("/checkout");
}
