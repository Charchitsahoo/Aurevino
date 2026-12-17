import { and, eq, gte, sql } from "drizzle-orm";
import { db } from "@/db";
import { orderItems, orders, variants } from "@/db/schema";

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
      return await applyPayment(razorpayOrderId, paymentId, paidAmountPaise);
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
    if (order.status !== "pending") {
      return { ok: true, orderId: order.id, alreadyPaid: true } as const;
    }

    const won = await tx
      .update(orders)
      .set({ status: "paid", razorpayPaymentId: paymentId, paidAt: new Date() })
      .where(and(eq(orders.id, order.id), eq(orders.status, "pending")))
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
      await tx
        .update(orders)
        .set({ notes: `Stock shortfall, needs attention: ${short.join(", ")}` })
        .where(eq(orders.id, order.id));
    }

    return { ok: true, orderId: order.id, alreadyPaid: false } as const;
  });
}
