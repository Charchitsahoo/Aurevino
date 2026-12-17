import { desc, eq, inArray } from "drizzle-orm";
import Link from "next/link";
import { db } from "@/db";
import { orderItems, orders, users } from "@/db/schema";
import { StatusChip } from "@/components/StatusChip";
import { NEXT_STATUS, requireAdmin } from "@/lib/admin";
import { formatDate } from "@/lib/order-queries";
import { orderRef } from "@/lib/pricing";
import { formatINR } from "@/lib/products";
import { updateOrderStatusAction } from "../actions";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "paid", label: "To ship" },
  { id: "shipped", label: "Shipped" },
  { id: "delivered", label: "Delivered" },
  { id: "pending", label: "Awaiting payment" },
  { id: "cancelled", label: "Cancelled" },
  { id: "failed", label: "Failed" },
];

export default async function AdminOrders({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await requireAdmin();
  const { status } = await searchParams;
  const filter = FILTERS.some((f) => f.id === status) ? status! : "all";

  const rows = await db
    .select({ order: orders, email: users.email })
    .from(orders)
    .innerJoin(users, eq(users.id, orders.userId))
    .where(filter === "all" ? undefined : eq(orders.status, filter))
    .orderBy(desc(orders.createdAt))
    .limit(100);

  const items = rows.length
    ? await db.select().from(orderItems).where(inArray(orderItems.orderId, rows.map((r) => r.order.id)))
    : [];

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <Link
            key={f.id}
            href={f.id === "all" ? "/admin/orders" : `/admin/orders?status=${f.id}`}
            className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${
              filter === f.id ? "border-caramel bg-caramel text-espresso" : "border-cream/15 text-latte hover:text-cream"
            }`}
          >
            {f.label}
          </Link>
        ))}
      </div>

      {rows.length === 0 ? (
        <p className="mt-10 rounded-3xl border border-dashed border-cream/15 p-12 text-center text-latte">
          No orders here.
        </p>
      ) : (
        <ul className="mt-6 space-y-4">
          {rows.map(({ order: o, email }) => {
            const its = items.filter((i) => i.orderId === o.id);
            const actions = NEXT_STATUS[o.status] ?? [];
            return (
              <li key={o.id} className="rounded-3xl border border-cream/10 bg-roast p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">{orderRef(o.id)}</p>
                    <p className="text-xs text-latte">{formatDate(o.createdAt)} · {email}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusChip status={o.status} />
                    <span className="font-semibold tabular-nums">{formatINR(o.total)}</span>
                  </div>
                </div>

                <ul className="mt-4 space-y-1 text-sm text-latte">
                  {its.map((i) => (
                    <li key={i.id}>
                      {i.productName} · {i.size}{i.grind ? ` · ${i.grind}` : ""} × {i.qty}
                    </li>
                  ))}
                </ul>

                <p className="mt-4 text-sm text-latte">
                  <span className="text-cream">{o.shipName}</span> · {o.shipPhone}
                  <br />
                  {o.shipLine1}{o.shipLine2 ? `, ${o.shipLine2}` : ""}, {o.shipCity}, {o.shipState} {o.shipPincode}
                </p>

                {o.notes && (
                  <p className="mt-3 rounded-xl border border-amber-400/30 bg-amber-950/30 px-3 py-2 text-xs text-amber-200">
                    {o.notes}
                  </p>
                )}

                {actions.length > 0 && (
                  <div className="mt-4 flex gap-3">
                    {actions.map((a) => (
                      <form key={a.to} action={updateOrderStatusAction}>
                        <input type="hidden" name="orderId" value={o.id} />
                        <input type="hidden" name="to" value={a.to} />
                        <button
                          className={`rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
                            a.to === "cancelled"
                              ? "border border-red-400/40 text-red-200 hover:bg-red-950/40"
                              : "bg-caramel text-espresso hover:bg-crema"
                          }`}
                        >
                          {a.label}
                        </button>
                      </form>
                    ))}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
