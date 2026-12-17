import { eq, inArray } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { getCurrentUser } from "@/lib/admin";
import { addresses, orderItems, orders, products, variants } from "@/db/schema";
import { totalsFor } from "@/lib/pricing";
import { GRINDS, hasGrind, type ProductType } from "@/lib/products";
import { rateLimit } from "@/lib/rate-limit";
import {
  createRazorpayOrder,
  razorpayConfigured,
  razorpayKeyId,
} from "@/lib/razorpay";
import { sameOrigin } from "@/lib/security";
import { checkoutSchema } from "@/lib/validation";

const fail = (error: string, status: number) =>
  NextResponse.json({ error }, { status });

const MAX_LINE_QTY = 20;

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Bad origin", 403);

  const user = await getCurrentUser();
  if (!user) return fail("Please sign in to check out.", 401);
  const userId = user.id;

  if (!razorpayConfigured()) {
    return fail("Online payments are not set up yet. Please try again later.", 503);
  }

  if (!(await rateLimit(`checkout:${userId}`, 10, 60_000)).ok) {
    return fail("Too many attempts. Please wait a minute.", 429);
  }

  const parsed = checkoutSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message ?? "Invalid checkout details", 400);
  }
  const { items, address, saveAddress } = parsed.data;

  // Merge duplicate lines so stock is checked against the combined quantity.
  const merged = new Map<string, (typeof items)[number]>();
  for (const it of items) {
    const key = `${it.slug}|${it.size}|${it.grind ?? ""}`;
    const prev = merged.get(key);
    merged.set(key, prev ? { ...prev, qty: prev.qty + it.qty } : it);
  }
  const lines = [...merged.values()];
  if (lines.some((l) => l.qty > MAX_LINE_QTY)) {
    return fail(`You can order at most ${MAX_LINE_QTY} of any one item.`, 400);
  }

  // Prices and stock always come from the database, never from the browser.
  const slugs = [...new Set(lines.map((l) => l.slug))];
  const [productRows, variantRows] = await Promise.all([
    db.select().from(products).where(inArray(products.slug, slugs)),
    db.select().from(variants).where(inArray(variants.productSlug, slugs)),
  ]);

  const problems: string[] = [];
  const priced = lines.flatMap((l) => {
    const p = productRows.find((x) => x.slug === l.slug);
    const v = variantRows.find((x) => x.productSlug === l.slug && x.size === l.size);
    if (!p || !v) {
      problems.push("An item in your cart is no longer available.");
      return [];
    }
    const grindable = hasGrind(p.type as ProductType);
    if (grindable && (!l.grind || !(GRINDS as readonly string[]).includes(l.grind))) {
      problems.push(`Choose a grind for ${p.name}.`);
      return [];
    }
    const sameSize = lines
      .filter((x) => x.slug === l.slug && x.size === l.size)
      .reduce((n, x) => n + x.qty, 0);
    if (sameSize > v.stock) {
      problems.push(
        v.stock === 0
          ? `${p.name} (${l.size}) just sold out.`
          : `Only ${v.stock} of ${p.name} (${l.size}) left.`,
      );
      return [];
    }
    return [
      {
        productSlug: p.slug,
        productName: p.name,
        size: l.size,
        grind: grindable ? l.grind : null,
        qty: l.qty,
        unitPrice: v.price,
      },
    ];
  });
  if (problems.length > 0) return fail([...new Set(problems)].join(" "), 409);

  const subtotal = priced.reduce((n, i) => n + i.unitPrice * i.qty, 0);
  const { shipping, total } = totalsFor(subtotal);

  const orderId = crypto.randomUUID();
  await db.transaction(async (tx) => {
    await tx.insert(orders).values({
      id: orderId,
      userId,
      status: "pending",
      subtotal,
      shipping,
      total,
      shipName: address.name,
      shipPhone: address.phone,
      shipLine1: address.line1,
      shipLine2: address.line2 ?? null,
      shipCity: address.city,
      shipState: address.state,
      shipPincode: address.pincode,
    });
    await tx.insert(orderItems).values(priced.map((i) => ({ ...i, orderId })));
  });

  if (saveAddress) {
    // Best effort: a problem saving the address must never block the order.
    try {
      const mine = await db.select().from(addresses).where(eq(addresses.userId, userId));
      const dupe = mine.some(
        (a) =>
          a.pincode === address.pincode &&
          a.line1.trim().toLowerCase() === address.line1.trim().toLowerCase(),
      );
      if (!dupe && mine.length < 10) {
        await db.insert(addresses).values({
          userId,
          label: "Home",
          name: address.name,
          phone: address.phone,
          line1: address.line1,
          line2: address.line2 ?? null,
          city: address.city,
          state: address.state,
          pincode: address.pincode,
          isDefault: mine.length === 0,
        });
      }
    } catch (err) {
      console.error("create-order: could not save address", err);
    }
  }

  try {
    const rzp = await createRazorpayOrder({
      amountPaise: total * 100,
      receipt: orderId.slice(0, 40),
      notes: { orderId },
    });
    await db.update(orders).set({ razorpayOrderId: rzp.id }).where(eq(orders.id, orderId));

    return NextResponse.json({
      orderId,
      razorpayOrderId: rzp.id,
      amount: total * 100,
      currency: "INR",
      keyId: razorpayKeyId(),
    });
  } catch (err) {
    console.error("create-order: Razorpay error", err);
    await db.update(orders).set({ status: "failed" }).where(eq(orders.id, orderId));
    return fail("We couldn't start the payment. Please try again.", 502);
  }
}
