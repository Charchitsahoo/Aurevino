import { NextResponse } from "next/server";
import { markOrderPaid } from "@/lib/orders";
import { verifyWebhookSignature } from "@/lib/razorpay";

export const runtime = "nodejs";

/**
 * Razorpay calls this when a payment is captured, even if the customer closed
 * the tab before our verify call. The signature is computed over the RAW body,
 * so it must be read as text before any JSON parsing.
 */
export async function POST(req: Request) {
  const raw = await req.text();
  const signature = req.headers.get("x-razorpay-signature") ?? "";

  if (!verifyWebhookSignature(raw, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  let event: {
    event?: string;
    payload?: { payment?: { entity?: { id?: string; order_id?: string; amount?: number } } };
  };
  try {
    event = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Bad payload" }, { status: 400 });
  }

  if (event.event === "payment.captured" || event.event === "order.paid") {
    const pay = event.payload?.payment?.entity;
    if (pay?.id && pay.order_id) {
      try {
        const result = await markOrderPaid(pay.order_id, pay.id, pay.amount);
        if (!result.ok) console.warn("razorpay webhook: not applied:", result.reason, pay.order_id);
      } catch (err) {
        // 500 makes Razorpay retry the webhook later
        console.error("razorpay webhook: failed", err);
        return NextResponse.json({ error: "Server error" }, { status: 500 });
      }
    }
  }
  return NextResponse.json({ ok: true });
}
