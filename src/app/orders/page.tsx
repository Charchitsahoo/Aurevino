import Link from "next/link";
import { ChevronLeft, PackageOpen } from "lucide-react";
import { StatusChip } from "@/components/StatusChip";
import { requireUser } from "@/lib/admin";
import { formatDate, getUserOrders } from "@/lib/order-queries";
import { orderRef } from "@/lib/pricing";
import { formatINR } from "@/lib/products";

export const metadata = { title: "My orders · Aurevino" };

export default async function OrdersPage() {
  const user = await requireUser("/orders");
  const list = await getUserOrders(user.id);

  return (
    <div className="mx-auto max-w-3xl px-6 pb-8 pt-36">
      <Link href="/account" className="inline-flex items-center gap-1 text-sm text-latte hover:text-crema">
        <ChevronLeft size={16} /> My account
      </Link>
      <h1 className="mt-4 font-display text-5xl">My orders</h1>

      {list.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-cream/15 p-12 text-center text-latte">
          <PackageOpen className="mx-auto mb-3" size={32} />
          <p className="font-display text-xl text-cream">No orders yet</p>
          <p className="mt-1 text-sm">When you order, it&apos;ll show up here.</p>
          <Link href="/shop" className="mt-6 inline-block rounded-full bg-caramel px-7 py-3 text-sm font-semibold text-espresso hover:bg-crema">
            Browse coffees
          </Link>
        </div>
      ) : (
        <ul className="mt-10 space-y-4">
          {list.map((o) => (
            <li key={o.id}>
              <Link
                href={`/orders/${o.id}`}
                className="block rounded-3xl border border-cream/10 bg-roast p-5 transition-colors hover:border-caramel/50"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-medium">{orderRef(o.id)}</p>
                    <p className="text-xs text-latte">{formatDate(o.createdAt)}</p>
                  </div>
                  <StatusChip status={o.status} />
                </div>
                <p className="mt-4 text-sm text-latte">
                  {o.items.map((i) => `${i.productName} (${i.size}) × ${i.qty}`).join(" · ")}
                </p>
                <p className="mt-3 text-right font-semibold tabular-nums">{formatINR(o.total)}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
