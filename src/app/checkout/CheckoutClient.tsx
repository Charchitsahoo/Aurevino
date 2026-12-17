"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, Loader2, Lock, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CoffeeBag } from "@/components/CoffeeBag";
import { useCatalog } from "@/components/CatalogProvider";
import { formatINR, FREE_SHIPPING_ABOVE } from "@/lib/products";
import { INDIAN_STATES } from "@/lib/validation";
import { cartTotals, useCart, useHydrated } from "@/store/cart";

interface RazorpayResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}
interface RazorpayInstance {
  open: () => void;
  on: (event: string, cb: (r: { error?: { description?: string } }) => void) => void;
}
declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

function loadRazorpay(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

const inputCls =
  "w-full rounded-2xl border border-cream/15 bg-roast px-4 py-3.5 outline-none transition-colors placeholder:text-latte/50 focus:border-caramel focus:bg-bean/40";

function Field({
  label,
  children,
  className = "",
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-2 block text-sm text-latte">{label}</span>
      {children}
    </label>
  );
}

interface SavedAddr {
  id: string;
  label: string;
  name: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

export function CheckoutClient({
  userName,
  userEmail,
  paymentsReady,
  savedAddresses,
  recentOrder,
}: {
  userName: string;
  userEmail: string;
  paymentsReady: boolean;
  savedAddresses: SavedAddr[];
  recentOrder: { id: string; ref: string; status: string } | null;
}) {
  const router = useRouter();
  const hydrated = useHydrated();
  const { products, get } = useCatalog();
  const lines = useCart((s) => s.lines);
  const clear = useCart((s) => s.clear);
  const { subtotal, shipping, total } = cartTotals(lines, products);

  const defaultAddr = savedAddresses.find((a) => a.isDefault) ?? savedAddresses[0] ?? null;
  const toForm = (a: SavedAddr | null) => ({
    name: a?.name ?? userName,
    phone: a?.phone ?? "",
    line1: a?.line1 ?? "",
    line2: a?.line2 ?? "",
    city: a?.city ?? "",
    state: a?.state ?? "",
    pincode: a?.pincode ?? "",
  });
  const [form, setForm] = useState(() => toForm(defaultAddr));
  const [selectedId, setSelectedId] = useState<string | null>(defaultAddr?.id ?? null);
  const [saveAddress, setSaveAddress] = useState(true);

  // typing in any field means it's no longer exactly the saved address
  const set = (k: keyof typeof form) => (v: string) => {
    setSelectedId(null);
    setForm((f) => ({ ...f, [k]: v }));
  };
  const choose = (a: SavedAddr | null) => {
    setSelectedId(a?.id ?? null);
    setForm(toForm(a));
  };

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pay = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);

    const res = await fetch("/api/checkout/create-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: lines.map((l) => ({ slug: l.slug, size: l.size, grind: l.grind, qty: l.qty })),
        address: { ...form, line2: form.line2 || undefined },
        saveAddress: saveAddress && !selectedId,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error ?? "Could not start the payment.");
      return setBusy(false);
    }

    if (!(await loadRazorpay()) || !window.Razorpay) {
      setError("Could not load the payment window. Check your connection and retry.");
      return setBusy(false);
    }

    const rzp = new window.Razorpay({
      key: data.keyId,
      amount: data.amount,
      currency: data.currency,
      order_id: data.razorpayOrderId,
      name: "Aurevino",
      description: "Regional Indian coffee",
      prefill: { name: form.name, email: userEmail, contact: form.phone },
      theme: { color: "#d4934a" },
      modal: { ondismiss: () => setBusy(false) },
      handler: async (r: RazorpayResponse) => {
        const v = await fetch("/api/checkout/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(r),
        });
        const vd = await v.json().catch(() => ({}));
        if (!v.ok) {
          setError(
            "We received your payment but couldn't confirm it yet. Check your orders shortly; you won't be charged twice.",
          );
          return setBusy(false);
        }
        clear();
        router.push(`/orders/${vd.orderId}`);
      },
    });
    rzp.on("payment.failed", (r) => {
      setError(r.error?.description ?? "The payment failed. Please try again.");
      setBusy(false);
    });
    rzp.open();
  };

  if (!hydrated) return <div className="min-h-screen" />;

  if (lines.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-6 pt-48 text-center">
        <h1 className="font-display text-4xl">Your cart is empty</h1>
        <p className="mt-3 text-latte">Add a coffee before checking out.</p>
        <Link
          href="/shop"
          className="mt-8 inline-block rounded-full bg-caramel px-7 py-3.5 text-sm font-semibold text-espresso hover:bg-crema"
        >
          Browse coffees
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-6 pb-8 pt-36">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <p className="text-xs uppercase tracking-[0.25em] text-crema">Checkout</p>
        <h1 className="mt-3 font-display text-5xl">Where should we send it?</h1>
      </motion.div>

      {recentOrder && (
        <div role="status" className="mt-8 rounded-2xl border border-crema/30 bg-crema/10 px-5 py-4 text-sm">
          {recentOrder.status === "paid"
            ? `Order ${recentOrder.ref} was just paid.`
            : `A payment for order ${recentOrder.ref} may still be going through.`}{" "}
          <Link href={`/orders/${recentOrder.id}`} className="font-semibold text-crema underline">
            Check its status
          </Link>{" "}
          before paying again, so you don&apos;t get charged twice.
        </div>
      )}

      <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_420px]">
        <form onSubmit={pay} className="space-y-5">
          {savedAddresses.length > 0 && (
            <div>
              <p className="mb-3 text-sm text-latte">Deliver to</p>
              <div className="grid gap-3 sm:grid-cols-2">
                {savedAddresses.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => choose(a)}
                    aria-pressed={selectedId === a.id}
                    className={`relative rounded-2xl border p-4 text-left text-sm transition-colors ${
                      selectedId === a.id
                        ? "border-caramel bg-caramel/10"
                        : "border-cream/15 hover:border-crema/50"
                    }`}
                  >
                    <span className="flex items-center gap-2 font-medium">
                      {a.label}
                      {a.isDefault && <span className="text-[10px] uppercase tracking-wider text-crema">Default</span>}
                    </span>
                    <span className="mt-1 block truncate text-latte">{a.name}</span>
                    <span className="block truncate text-latte">{a.line1}, {a.city} {a.pincode}</span>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => choose(null)}
                  className="rounded-2xl border border-dashed border-cream/20 p-4 text-left text-sm text-latte transition-colors hover:border-crema/50 hover:text-cream"
                >
                  + Use a different address
                </button>
              </div>
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Full name">
              <input className={inputCls} required value={form.name} onChange={(e) => set("name")(e.target.value)} autoComplete="name" />
            </Field>
            <Field label="Mobile number">
              <input className={inputCls} required inputMode="tel" placeholder="98765 43210" value={form.phone} onChange={(e) => set("phone")(e.target.value)} autoComplete="tel" />
            </Field>
          </div>
          <Field label="Address line 1">
            <input className={inputCls} required placeholder="House no., building, street" value={form.line1} onChange={(e) => set("line1")(e.target.value)} autoComplete="address-line1" />
          </Field>
          <Field label="Address line 2 (optional)">
            <input className={inputCls} placeholder="Landmark, area" value={form.line2} onChange={(e) => set("line2")(e.target.value)} autoComplete="address-line2" />
          </Field>
          <div className="grid gap-5 sm:grid-cols-3">
            <Field label="City">
              <input className={inputCls} required value={form.city} onChange={(e) => set("city")(e.target.value)} autoComplete="address-level2" />
            </Field>
            <Field label="State">
              <select className={inputCls} required value={form.state} onChange={(e) => set("state")(e.target.value)} autoComplete="address-level1">
                <option value="" disabled>Select</option>
                {INDIAN_STATES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </Field>
            <Field label="Pincode">
              <input className={inputCls} required inputMode="numeric" maxLength={6} placeholder="560001" value={form.pincode} onChange={(e) => set("pincode")(e.target.value.replace(/\D/g, ""))} autoComplete="postal-code" />
            </Field>
          </div>

          {!selectedId && (
            <label className="flex items-center gap-2 text-sm text-latte">
              <input
                type="checkbox"
                checked={saveAddress}
                onChange={(e) => setSaveAddress(e.target.checked)}
                className="accent-[#d4934a]"
              />
              Save this address for next time
            </label>
          )}

          <AnimatePresence>
            {error && (
              <motion.p
                role="alert"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex items-start gap-2 rounded-2xl border border-red-400/30 bg-red-950/40 px-4 py-3 text-sm text-red-200"
              >
                <AlertCircle size={16} className="mt-0.5 shrink-0" /> {error}
              </motion.p>
            )}
          </AnimatePresence>

          {!paymentsReady && (
            <p className="rounded-2xl border border-caramel/30 bg-caramel/10 px-4 py-3 text-sm text-crema">
              Payments aren&apos;t switched on for this site yet (Razorpay keys are missing).
            </p>
          )}

          <button
            type="submit"
            disabled={busy || !paymentsReady}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-caramel py-4 font-semibold text-espresso transition-colors hover:bg-crema disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? <Loader2 size={18} className="animate-spin" /> : <Lock size={16} />}
            Pay {formatINR(total)}
          </button>
          <p className="flex items-center justify-center gap-2 text-xs text-latte">
            <ShieldCheck size={14} className="text-crema" /> Secure payment by Razorpay: UPI, cards, netbanking, wallets
          </p>
        </form>

        {/* summary */}
        <aside className="h-fit rounded-3xl border border-cream/10 bg-roast p-6 lg:sticky lg:top-28">
          <h2 className="font-display text-2xl">Order summary</h2>
          <ul className="mt-5 space-y-4">
            {lines.map((l) => {
              const p = get(l.slug);
              if (!p) return null;
              return (
                <li key={l.id} className="flex gap-3">
                  <div className="w-14 shrink-0 rounded-xl bg-espresso/60 p-1">
                    <CoffeeBag product={p} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{p.name}</p>
                    <p className="text-xs text-latte">
                      {l.size}
                      {l.grind ? ` · ${l.grind}` : ""} · Qty {l.qty}
                    </p>
                  </div>
                  <p className="text-sm tabular-nums">{formatINR(p.variants[l.size].price * l.qty)}</p>
                </li>
              );
            })}
          </ul>
          <div className="mt-6 space-y-2 border-t border-cream/10 pt-5 text-sm">
            <div className="flex justify-between text-latte">
              <span>Subtotal</span>
              <span className="tabular-nums text-cream">{formatINR(subtotal)}</span>
            </div>
            <div className="flex justify-between text-latte">
              <span>Shipping</span>
              <span className="tabular-nums text-cream">{shipping === 0 ? "Free" : formatINR(shipping)}</span>
            </div>
            {shipping > 0 && (
              <p className="text-xs text-crema">
                Add {formatINR(FREE_SHIPPING_ABOVE - subtotal)} more for free shipping
              </p>
            )}
            <div className="flex justify-between border-t border-cream/10 pt-3 text-lg font-semibold">
              <span>Total</span>
              <span className="tabular-nums">{formatINR(total)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
