import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { expireStaleOrders } from "@/lib/maintenance";

export const dynamic = "force-dynamic";

/** Constant-time check of the Authorization header against CRON_SECRET. */
function authorised(req: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const given = Buffer.from(req.headers.get("authorization") ?? "");
  const want = Buffer.from(`Bearer ${secret}`);
  return given.length === want.length && timingSafeEqual(given, want);
}

/**
 * Daily job (see vercel.json). Vercel sends `Authorization: Bearer $CRON_SECRET`
 * automatically once CRON_SECRET is set in the project's environment variables.
 */
export async function GET(req: Request) {
  if (!process.env.CRON_SECRET) {
    return NextResponse.json({ error: "Cron is not configured" }, { status: 503 });
  }
  if (!authorised(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const cancelled = await expireStaleOrders(24);
  return NextResponse.json({ ok: true, cancelledStaleOrders: cancelled });
}
