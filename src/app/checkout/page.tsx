import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { addresses } from "@/db/schema";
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

  return (
    <CheckoutClient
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
