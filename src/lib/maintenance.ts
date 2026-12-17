import { and, eq, lt } from "drizzle-orm";
import { db } from "@/db";
import { orders } from "@/db/schema";

/**
 * Cancels orders left "pending" (customer opened the payment window and never paid)
 * for longer than `hours`. 24 hours leaves plenty of time for Razorpay's webhook
 * retries; and even if a payment lands afterwards, markOrderPaid revives the order.
 * Returns how many orders were cancelled.
 */
export async function expireStaleOrders(hours = 24): Promise<number> {
  const cutoff = new Date(Date.now() - hours * 60 * 60 * 1000);
  const done = await db
    .update(orders)
    .set({ status: "cancelled" })
    .where(and(eq(orders.status, "pending"), lt(orders.createdAt, cutoff)))
    .returning({ id: orders.id });
  return done.length;
}
