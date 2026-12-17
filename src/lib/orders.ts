import { and, eq, gte, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { orderItems, orders, variants } from "@/db/schema";
import { invalidateCatalog } from "@/lib/catalog";

/** Statuses from which an incoming, verified payment can still complete the order. */
const REVIVABLE = ["pending", "cancelled", "failed"];

export type PaidResult =
  | { ok: true; orderId: string; alreadyPaid: boolean }
  | { ok: false; reason: "not_found" | "amount_mismatch" };

/**
 * Marks an order paid and takes the stock out, exactly once.
 *
 * Both the browser's verify call and Razorpay's webhook can arrive, in either
 * order or at the same time. The conditional UPDATE (status must still be
 * "pending") makes sure only one of them wins and deducts the stock.
 */
export async function markOrderPaid(
  razorpayOrderId: string,
  paymentId: string,
  paidAmountPaise?: number,
): Promise<PaidResult> {
  // If the verify call and the webhook collide, the database may briefly refuse
  // one write ("database is locked"). Retrying lets it see the finished result.
  for (let attempt = 1; ; attempt++) {
    try {
      const result = await applyPayment(razorpayOrderId, paymentId, paidAmountPaise);
      // Stock just changed: make the shop show it straight away.
      if (result.ok && !result.alreadyPaid) invalidateCatalog();
      return result;
    } catch (err) {
      const msg = String((err as { message?: string })?.message ?? err);
      const busy = /SQLITE_BUSY|SQLITE_LOCKED|database is locked|conflict/i.test(msg);
      if (!busy || attempt >= 6) throw err;
      await new Promise((r) => setTimeout(r, 40 * attempt + Math.random() * 120));
    }
  }
}

async function applyPayment(
  razorpayOrderId: string,
  paymentId: string,
  paidAmountPaise?: number,
): Promise<PaidResult> {
  return db.transaction(async (tx) => {
    const [order] = await tx
      .select()
      .from(orders)
      .where(eq(orders.razorpayOrderId, razorpayOrderId));
    if (!order) return { ok: false, reason: "not_found" } as const;

    if (paidAmountPaise !== undefined && paidAmountPaise !== order.total * 100) {
      return { ok: false, reason: "amount_mismatch" } as const;
    }
    // Money has arrived. An order that was cancelled or expired while the customer
    // was still paying is revived rather than ignored, so a paid customer is never
    // left without an order. Orders already paid/shipped/delivered are left alone.
    if (!REVIVABLE.includes(order.status)) {
      return { ok: true, orderId: order.id, alreadyPaid: true } as const;
    }
    const revived = order.status !== "pending";

    const won = await tx
      .update(orders)
      .set({
        status: "paid",
        razorpayPaymentId: paymentId,
        paidAt: new Date(),
        ...(revived
          ? { notes: `Payment arrived after this order was ${order.status}. Check stock before shipping.` }
          : {}),
      })
      .where(and(eq(orders.id, order.id), inArray(orders.status, REVIVABLE)))
      .returning({ id: orders.id });
    if (won.length === 0) {
      return { ok: true, orderId: order.id, alreadyPaid: true } as const;
    }

    const items = await tx.select().from(orderItems).where(eq(orderItems.orderId, order.id));
    const short: string[] = [];
    for (const it of items) {
      const updated = await tx
        .update(variants)
        .set({ stock: sql`${variants.stock} - ${it.qty}` })
        .where(
          and(
            eq(variants.productSlug, it.productSlug),
            eq(variants.size, it.size),
            gte(variants.stock, it.qty), // never go below zero
          ),
        )
        .returning({ id: variants.id });
      if (updated.length === 0) short.push(`${it.productSlug} ${it.size}`);
    }
    if (short.length > 0) {
      // Someone else bought the last bags while this payment was in flight.
      const shortNote = `Stock shortfall, needs attention: ${short.join(", ")}`;
      await tx
        .update(orders)
        .set({ notes: revived ? `Late payment. ${shortNote}` : shortNote })
        .where(eq(orders.id, order.id));
    }

    return { ok: true, orderId: order.id, alreadyPaid: false } as const;
  });
}
