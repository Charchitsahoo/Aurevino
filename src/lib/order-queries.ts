import { desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { orderItems, orders } from "@/db/schema";

const TWO_HOURS = 2 * 60 * 60 * 1000;

/**
 * A customer's orders, newest first, with their items. Hides orders that never
 * went through (failed, or abandoned at the payment step for over two hours).
 */
export async function getUserOrders(userId: string, limit = 50) {
  const rows = await db
    .select()
    .from(orders)
    .where(eq(orders.userId, userId))
    .orderBy(desc(orders.createdAt))
    .limit(limit);

  const visible = rows.filter(
    (o) =>
      o.status !== "failed" &&
      !(o.status === "pending" && Date.now() - o.createdAt.getTime() > TWO_HOURS),
  );
  if (visible.length === 0) return [];

  const items = await db
    .select()
    .from(orderItems)
    .where(inArray(orderItems.orderId, visible.map((o) => o.id)));

  return visible.map((o) => ({ ...o, items: items.filter((i) => i.orderId === o.id) }));
}

export const formatDate = (d: Date) =>
  d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
