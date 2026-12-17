import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { razorpayConfigured } from "@/lib/razorpay";
import { CheckoutClient } from "./CheckoutClient";

export const metadata = { title: "Checkout · Aurevino" };

export default async function CheckoutPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=/checkout");

  return (
    <CheckoutClient
      userName={session.user.name ?? ""}
      userEmail={session.user.email ?? ""}
      paymentsReady={razorpayConfigured()}
    />
  );
}
