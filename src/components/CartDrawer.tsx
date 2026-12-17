"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, ShoppingBag, Truck, X } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { CoffeeBag } from "./CoffeeBag";
import { FREE_SHIPPING_ABOVE, formatINR } from "@/lib/products";
import { useCatalog } from "./CatalogProvider";
import { MAX_QTY, cartTotals, useCart, useHydrated } from "@/store/cart";

export function CartDrawer() {
  const hydrated = useHydrated();
  const { lines, open, setOpen, setQty, remove } = useCart();
  const { get, products } = useCatalog();
  const { subtotal, shipping, total, count } = cartTotals(lines, products);
  const progress = Math.min(1, subtotal / FREE_SHIPPING_ABOVE);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setOpen]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
          />
          <motion.aside
            key="drawer"
            role="dialog"
            aria-label="Shopping cart"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 280, damping: 32 }}
            className="fixed right-0 top-0 z-[55] flex h-full w-full max-w-md flex-col border-l border-cream/10 bg-roast"
          >
            <div className="flex items-center justify-between border-b border-cream/10 px-6 py-5">
              <h2 className="font-display text-2xl">
                Your cart{" "}
                <span className="text-base text-latte">
                  ({hydrated ? count : 0})
                </span>
              </h2>
              <button
                onClick={() => setOpen(false)}
                aria-label="Close cart"
                className="grid h-9 w-9 place-items-center rounded-full hover:bg-cream/10"
              >
                <X size={18} />
              </button>
            </div>

            {hydrated && lines.length > 0 && (
              <div className="border-b border-cream/10 px-6 py-4">
                <div className="mb-2 flex items-center gap-2 text-xs text-latte">
                  <Truck size={14} className="text-crema" />
                  {subtotal >= FREE_SHIPPING_ABOVE
                    ? "You've unlocked free shipping"
                    : `Add ${formatINR(FREE_SHIPPING_ABOVE - subtotal)} more for free shipping`}
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-cream/10">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-caramel to-crema"
                    animate={{ width: `${progress * 100}%` }}
                    transition={{ type: "spring", stiffness: 120, damping: 20 }}
                  />
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-6 py-4">
              {!hydrated || lines.length === 0 ? (
                <div className="grid h-full place-items-center text-center">
                  <div>
                    <ShoppingBag className="mx-auto mb-4 text-latte" size={40} />
                    <p className="font-display text-xl">Your cart is empty</p>
                    <p className="mt-1 text-sm text-latte">
                      Find a coffee from the hills of India.
                    </p>
                    <Link
                      href="/shop"
                      onClick={() => setOpen(false)}
                      className="mt-5 inline-block rounded-full bg-caramel px-6 py-2.5 text-sm font-semibold text-espresso hover:bg-crema"
                    >
                      Browse coffees
                    </Link>
                  </div>
                </div>
              ) : (
                <ul className="space-y-4">
                  <AnimatePresence initial={false}>
                    {lines.map((l) => {
                      const p = get(l.slug);
                      if (!p) return null;
                      const v = p.variants[l.size];
                      const unit = v.price;
                      const max = Math.min(MAX_QTY, v.stock);
                      return (
                        <motion.li
                          key={l.id}
                          layout
                          initial={{ opacity: 0, x: 30 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 60, height: 0, marginTop: 0 }}
                          className="flex gap-4 rounded-2xl border border-cream/10 bg-bean/40 p-3"
                        >
                          <div className="w-20 shrink-0 rounded-xl bg-espresso/60 p-1.5">
                            <CoffeeBag product={p} />
                          </div>
                          <div className="flex min-w-0 flex-1 flex-col">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <Link
                                  href={`/product/${p.slug}`}
                                  onClick={() => setOpen(false)}
                                  className="block truncate font-medium hover:text-crema"
                                >
                                  {p.name}
                                </Link>
                                <p className="text-xs text-latte">
                                  {l.size}
                                  {l.grind ? ` · ${l.grind}` : ""}
                                </p>
                              </div>
                              <button
                                onClick={() => remove(l.id)}
                                aria-label={`Remove ${p.name}`}
                                className="text-latte hover:text-cream"
                              >
                                <X size={15} />
                              </button>
                            </div>
                            <div className="mt-auto flex items-center justify-between pt-2">
                              <div className="flex items-center rounded-full border border-cream/15">
                                <button
                                  onClick={() => setQty(l.id, l.qty - 1)}
                                  aria-label="Decrease quantity"
                                  className="grid h-8 w-8 place-items-center hover:text-crema"
                                >
                                  <Minus size={14} />
                                </button>
                                <span className="w-7 text-center text-sm tabular-nums">
                                  {l.qty}
                                </span>
                                <button
                                  onClick={() => setQty(l.id, l.qty + 1)}
                                  disabled={l.qty >= max}
                                  aria-label="Increase quantity"
                                  className="grid h-8 w-8 place-items-center hover:text-crema disabled:opacity-30"
                                >
                                  <Plus size={14} />
                                </button>
                              </div>
                              <span className="font-medium tabular-nums">
                                {formatINR(unit * l.qty)}
                              </span>
                            </div>
                          </div>
                        </motion.li>
                      );
                    })}
                  </AnimatePresence>
                </ul>
              )}
            </div>

            {hydrated && lines.length > 0 && (
              <div className="space-y-2 border-t border-cream/10 px-6 py-5">
                <Row label="Subtotal" value={formatINR(subtotal)} />
                <Row
                  label="Shipping"
                  value={shipping === 0 ? "Free" : formatINR(shipping)}
                />
                <div className="flex justify-between border-t border-cream/10 pt-3 text-lg font-semibold">
                  <span>Total</span>
                  <span className="tabular-nums">{formatINR(total)}</span>
                </div>
                <Link
                  href="/checkout"
                  onClick={() => setOpen(false)}
                  className="mt-3 block w-full rounded-full bg-caramel py-3.5 text-center text-sm font-semibold text-espresso transition-colors hover:bg-crema"
                >
                  Checkout
                </Link>
                <p className="text-center text-xs text-latte">
                  UPI, cards and netbanking via Razorpay
                </p>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-sm text-latte">
      <span>{label}</span>
      <span className="tabular-nums text-cream">{value}</span>
    </div>
  );
}
