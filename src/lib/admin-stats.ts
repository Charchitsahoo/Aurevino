import { and, desc, eq, gte, inArray, lte, sql } from "drizzle-orm";
import { db } from "@/db";
import { orderItems, orders, products, variants } from "@/db/schema";

/** Orders that count as real sales. */
export const SOLD = ["paid", "shipped", "delivered"];
export const LOW_STOCK_AT = 5;
const IST = "Asia/Kolkata";

const dayKey = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: IST }); // YYYY-MM-DD

export async function getAdminStats() {
  const since = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);

  const [[sales], byStatus, recent, low, top] = await Promise.all([
    db
      .select({
        revenue: sql<number>`coalesce(sum(${orders.total}), 0)`,
        n: sql<number>`count(*)`,
      })
      .from(orders)
      .where(inArray(orders.status, SOLD)),
    db
      .select({ status: orders.status, n: sql<number>`count(*)` })
      .from(orders)
      .groupBy(orders.status),
    db
      .select({ paidAt: orders.paidAt, total: orders.total })
      .from(orders)
      .where(and(inArray(orders.status, SOLD), gte(orders.paidAt, since))),
    db
      .select({
        slug: variants.productSlug,
        name: products.name,
        size: variants.size,
        stock: variants.stock,
      })
      .from(variants)
      .innerJoin(products, eq(products.slug, variants.productSlug))
      .where(lte(variants.stock, LOW_STOCK_AT))
      .orderBy(variants.stock)
      .limit(10),
    db
      .select({
        slug: orderItems.productSlug,
        name: orderItems.productName,
        qty: sql<number>`sum(${orderItems.qty})`,
      })
      .from(orderItems)
      .innerJoin(orders, eq(orders.id, orderItems.orderId))
      .where(inArray(orders.status, SOLD))
      .groupBy(orderItems.productSlug, orderItems.productName)
      .orderBy(desc(sql`sum(${orderItems.qty})`))
      .limit(5),
  ]);

  // revenue per day for the last 14 days (India time), zero-filled
  const perDay = new Map<string, number>();
  for (let i = 13; i >= 0; i--) perDay.set(dayKey(new Date(Date.now() - i * 86_400_000)), 0);
  for (const r of recent) {
    if (!r.paidAt) continue;
    const k = dayKey(r.paidAt);
    if (perDay.has(k)) perDay.set(k, (perDay.get(k) ?? 0) + r.total);
  }
  const chart = [...perDay].map(([date, value]) => ({
    label: new Date(date + "T12:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
    value,
  }));

  const count = (s: string) => Number(byStatus.find((b) => b.status === s)?.n ?? 0);

  return {
    revenue: Number(sales.revenue),
    soldOrders: Number(sales.n),
    toShip: count("paid"),
    shipped: count("shipped"),
    delivered: count("delivered"),
    chart,
    lowStock: low,
    topProducts: top.map((t) => ({ ...t, qty: Number(t.qty) })),
  };
}
