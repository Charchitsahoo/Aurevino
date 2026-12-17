import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { getCurrentUser } from "@/lib/admin";
import { orders } from "@/db/schema";
import { markOrderPaid } from "@/lib/orders";
import { fetchRazorpayPayment, verifyPaymentSignature } from "@/lib/razorpay";
import { sameOrigin } from "@/lib/security";

const bodySchema = z.object({
  razorpay_order_id: z.string().min(1).max(100),
  razorpay_payment_id: z.string().min(1).max(100),
  razorpay_signature: z.string().min(1).max(200),
});

/** Called by the browser right after Razorpay's popup reports success. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: "Bad origin" }, { status: 403 });

  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const userId = user.id;

  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid payment data" }, { status: 400 });
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = parsed.data;

  // The order must belong to the person asking.
  const [order] = await db
    .select({ id: orders.id, userId: orders.userId })
    .from(orders)
    .where(eq(orders.razorpayOrderId, razorpay_order_id));
  if (!order || order.userId !== userId) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  if (!verifyPaymentSignature(razorpay_order_id, razorpay_payment_id, razorpay_signature)) {
    return NextResponse.json({ error: "Payment could not be verified" }, { status: 400 });
  }

  // The signature proves Razorpay issued this payment id for this order. Also ask
  // Razorpay for the payment itself, so the amount and status are never taken on
  // the browser's word.
  let payment;
  try {
    payment = await fetchRazorpayPayment(razorpay_payment_id);
  } catch (err) {
    // Not a rejection: the webhook will still mark the order paid when it arrives.
    console.error("verify: could not look up payment", err);
    return NextResponse.json({ error: "Payment is being confirmed", retryable: true }, { status: 503 });
  }
  if (
    payment.order_id !== razorpay_order_id ||
    payment.currency !== "INR" ||
    !["captured", "authorized"].includes(payment.status)
  ) {
    return NextResponse.json({ error: "Payment was not successful" }, { status: 400 });
  }

  const result = await markOrderPaid(razorpay_order_id, razorpay_payment_id, payment.amount);
  if (!result.ok) {
    if (result.reason === "amount_mismatch") {
      console.error("verify: amount mismatch", razorpay_order_id, payment.amount);
      return NextResponse.json({ error: "Payment amount did not match the order" }, { status: 409 });
    }
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, orderId: result.orderId });
}
