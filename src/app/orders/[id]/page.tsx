import { and, eq } from "drizzle-orm";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/db";
import { orderItems, orders } from "@/db/schema";
import { orderRef } from "@/lib/pricing";
import { formatINR } from "@/lib/products";
import { OrderStatusBadge } from "./OrderStatusBadge";

export const metadata = { title: "Your order · Aurevino" };

export default async function OrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user?.id) redirect(`/login?callbackUrl=/orders/${id}`);

  // Only the owner can see an order.
  const [order] = await db
    .select()
    .from(orders)
    .where(and(eq(orders.id, id), eq(orders.userId, session.user.id)));
  if (!order) notFound();
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));

  return (
    <div className="mx-auto max-w-3xl px-6 pb-8 pt-36">
      <OrderStatusBadge status={order.status} />

      <p className="mt-8 text-center text-sm text-latte">
        Order <span className="font-medium text-cream">{orderRef(order.id)}</span>
      </p>

      <div className="mt-10 overflow-hidden rounded-3xl border border-cream/10 bg-roast">
        <ul className="divide-y divide-cream/10">
          {items.map((i) => (
            <li key={i.id} className="flex items-center justify-between gap-4 px-6 py-4">
              <div className="min-w-0">
                <p className="truncate font-medium">{i.productName}</p>
                <p className="text-xs text-latte">
                  {i.size}
                  {i.grind ? ` · ${i.grind}` : ""} · Qty {i.qty}
                </p>
              </div>
              <p className="tabular-nums">{formatINR(i.unitPrice * i.qty)}</p>
            </li>
          ))}
        </ul>
        <div className="space-y-2 border-t border-cream/10 bg-bean/30 px-6 py-5 text-sm">
          <div className="flex justify-between text-latte">
            <span>Subtotal</span>
            <span className="tabular-nums text-cream">{formatINR(order.subtotal)}</span>
          </div>
          <div className="flex justify-between text-latte">
            <span>Shipping</span>
            <span className="tabular-nums text-cream">
              {order.shipping === 0 ? "Free" : formatINR(order.shipping)}
            </span>
          </div>
          <div className="flex justify-between pt-2 text-lg font-semibold">
            <span>Total</span>
            <span className="tabular-nums">{formatINR(order.total)}</span>
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-3xl border border-cream/10 bg-roast px-6 py-5 text-sm">
        <p className="text-latte">Delivering to</p>
        <p className="mt-2 font-medium">{order.shipName} · {order.shipPhone}</p>
        <p className="text-latte">
          {order.shipLine1}
          {order.shipLine2 ? `, ${order.shipLine2}` : ""}, {order.shipCity}, {order.shipState} {order.shipPincode}
        </p>
        {order.razorpayPaymentId && (
          <p className="mt-4 text-xs text-latte">Payment reference: {order.razorpayPaymentId}</p>
        )}
      </div>

      <div className="mt-8 text-center">
        <Link
          href="/shop"
          className="inline-block rounded-full bg-caramel px-7 py-3.5 text-sm font-semibold text-espresso hover:bg-crema"
        >
          Keep shopping
        </Link>
      </div>
    </div>
  );
}
