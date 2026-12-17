import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { requireAdmin } from "@/lib/admin";
import { getAdminStats, LOW_STOCK_AT } from "@/lib/admin-stats";
import { CountUp, SalesChart } from "./Charts";

export default async function AdminOverview() {
  await requireAdmin();
  const s = await getAdminStats();

  const tiles = [
    { label: "Revenue", node: <CountUp value={s.revenue} prefix="₹" />, sub: `${s.soldOrders} paid orders` },
    { label: "To ship", node: <CountUp value={s.toShip} />, sub: "paid, waiting to dispatch", href: "/admin/orders?status=paid", hot: s.toShip > 0 },
    { label: "Shipped", node: <CountUp value={s.shipped} />, sub: "on the way", href: "/admin/orders?status=shipped" },
    { label: "Delivered", node: <CountUp value={s.delivered} />, sub: "completed", href: "/admin/orders?status=delivered" },
  ];

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map((t) => {
          const body = (
            <div className={`h-full rounded-3xl border p-6 transition-colors ${t.hot ? "border-caramel/50 bg-caramel/5" : "border-cream/10 bg-roast"} ${t.href ? "hover:border-caramel/50" : ""}`}>
              <p className="text-sm text-latte">{t.label}</p>
              <p className="mt-2 font-display text-4xl tabular-nums">{t.node}</p>
              <p className="mt-1 text-xs text-latte">{t.sub}</p>
            </div>
          );
          return t.href ? <Link key={t.label} href={t.href}>{body}</Link> : <div key={t.label}>{body}</div>;
        })}
      </div>

      <section className="rounded-3xl border border-cream/10 bg-roast p-6">
        <h2 className="font-display text-2xl">Revenue, last 14 days</h2>
        <div className="mt-6">
          <SalesChart data={s.chart} />
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border border-cream/10 bg-roast p-6">
          <h2 className="font-display text-2xl">Best sellers</h2>
          {s.topProducts.length === 0 ? (
            <p className="mt-4 text-sm text-latte">No sales yet.</p>
          ) : (
            <ol className="mt-4 space-y-3">
              {s.topProducts.map((p, i) => (
                <li key={p.slug} className="flex items-center justify-between gap-3 text-sm">
                  <span className="flex min-w-0 items-center gap-3">
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-caramel/15 text-xs text-crema">{i + 1}</span>
                    <span className="truncate">{p.name}</span>
                  </span>
                  <span className="tabular-nums text-latte">{p.qty} sold</span>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section className="rounded-3xl border border-cream/10 bg-roast p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl">Low stock</h2>
            <Link href="/admin/inventory" className="text-sm text-crema hover:underline">Manage</Link>
          </div>
          {s.lowStock.length === 0 ? (
            <p className="mt-4 text-sm text-latte">Everything has more than {LOW_STOCK_AT} in stock.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {s.lowStock.map((l) => (
                <li key={`${l.slug}-${l.size}`} className="flex items-center justify-between gap-3 text-sm">
                  <span className="truncate">{l.name} <span className="text-latte">({l.size})</span></span>
                  <span className={`flex shrink-0 items-center gap-1 tabular-nums ${l.stock === 0 ? "text-red-300" : "text-crema"}`}>
                    <AlertTriangle size={14} /> {l.stock === 0 ? "Sold out" : `${l.stock} left`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
