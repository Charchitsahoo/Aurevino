import { and, desc, eq, gte, inArray } from "drizzle-orm";
import { db } from "@/db";
import { addresses, orders } from "@/db/schema";
import { orderRef } from "@/lib/pricing";
import { requireUser } from "@/lib/admin";
import { razorpayConfigured } from "@/lib/razorpay";
import { CheckoutClient } from "./CheckoutClient";

export const metadata = { title: "Checkout · Aurevino" };

export default async function CheckoutPage() {
  const user = await requireUser("/checkout");

  const saved = await db
    .select()
    .from(addresses)
    .where(eq(addresses.userId, user.id))
    .orderBy(desc(addresses.isDefault), desc(addresses.createdAt));

  // A payment that is still in flight (e.g. the page was refreshed mid-payment) or
  // finished a moment ago. Shown so the customer doesn't pay a second time.
  const [recent] = await db
    .select({ id: orders.id, status: orders.status })
    .from(orders)
    .where(
      and(
        eq(orders.userId, user.id),
        inArray(orders.status, ["pending", "paid"]),
        gte(orders.createdAt, new Date(Date.now() - 20 * 60_000)),
      ),
    )
    .orderBy(desc(orders.createdAt))
    .limit(1);

  return (
    <CheckoutClient
      recentOrder={recent ? { id: recent.id, ref: orderRef(recent.id), status: recent.status } : null}
      userName={user.name}
      userEmail={user.email}
      paymentsReady={razorpayConfigured()}
      savedAddresses={saved.map((a) => ({
        id: a.id,
        label: a.label,
        name: a.name,
        phone: a.phone,
        line1: a.line1,
        line2: a.line2 ?? "",
        city: a.city,
        state: a.state,
        pincode: a.pincode,
        isDefault: a.isDefault,
      }))}
    />
  );
}
