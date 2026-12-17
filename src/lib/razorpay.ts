import { createHmac, timingSafeEqual } from "node:crypto";

const KEY_ID = process.env.RAZORPAY_KEY_ID;
const KEY_SECRET = process.env.RAZORPAY_KEY_SECRET;

export const razorpayConfigured = () => !!(KEY_ID && KEY_SECRET);
export const razorpayKeyId = () => KEY_ID ?? "";

/** Constant-time comparison of two hex signatures. */
function safeEqualHex(a: string, b: string): boolean {
  const ab = Buffer.from(a, "hex");
  const bb = Buffer.from(b, "hex");
  return ab.length > 0 && ab.length === bb.length && timingSafeEqual(ab, bb);
}

const hmacHex = (secret: string, data: string) =>
  createHmac("sha256", secret).update(data).digest("hex");

/**
 * Checks the signature Razorpay returns to the browser after payment.
 * signature = HMAC_SHA256(razorpay_order_id + "|" + razorpay_payment_id, key_secret)
 */
export function verifyPaymentSignature(
  razorpayOrderId: string,
  paymentId: string,
  signature: string,
  secret = KEY_SECRET,
): boolean {
  if (!secret) return false;
  return safeEqualHex(hmacHex(secret, `${razorpayOrderId}|${paymentId}`), signature);
}

/** Checks the X-Razorpay-Signature header on a webhook, using the raw request body. */
export function verifyWebhookSignature(
  rawBody: string,
  signature: string,
  secret = process.env.RAZORPAY_WEBHOOK_SECRET,
): boolean {
  if (!secret || !signature) return false;
  return safeEqualHex(hmacHex(secret, rawBody), signature);
}

// Overridable only so automated tests can point at a local fake; never set in production.
const API_BASE = process.env.RAZORPAY_API_BASE || "https://api.razorpay.com";

/**
 * Asks Razorpay directly about a payment, so we never trust the amount or status
 * the browser reports. Throws if Razorpay can't be reached.
 */
export async function fetchRazorpayPayment(paymentId: string): Promise<{
  id: string;
  order_id: string | null;
  amount: number;
  currency: string;
  status: string;
}> {
  if (!KEY_ID || !KEY_SECRET) throw new Error("Razorpay is not configured");
  const res = await fetch(`${API_BASE}/v1/payments/${encodeURIComponent(paymentId)}`, {
    headers: { Authorization: "Basic " + Buffer.from(`${KEY_ID}:${KEY_SECRET}`).toString("base64") },
    signal: AbortSignal.timeout(10_000),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Razorpay payment lookup failed (${res.status})`);
  return res.json();
}

/** Creates an order on Razorpay's side. Amount is in paise (₹1 = 100). */
export async function createRazorpayOrder(input: {
  amountPaise: number;
  receipt: string;
  notes?: Record<string, string>;
}): Promise<{ id: string }> {
  if (!KEY_ID || !KEY_SECRET) throw new Error("Razorpay is not configured");

  const res = await fetch(`${API_BASE}/v1/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Basic " + Buffer.from(`${KEY_ID}:${KEY_SECRET}`).toString("base64"),
    },
    body: JSON.stringify({
      amount: input.amountPaise,
      currency: "INR",
      receipt: input.receipt,
      notes: input.notes ?? {},
    }),
    signal: AbortSignal.timeout(15_000),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Razorpay order failed (${res.status}): ${text.slice(0, 200)}`);
  }
  return (await res.json()) as { id: string };
}
