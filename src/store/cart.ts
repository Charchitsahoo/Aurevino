"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useEffect, useState } from "react";
import {
  FREE_SHIPPING_ABOVE,
  SHIPPING_FLAT,
  type Product,
  type SizeId,
} from "@/lib/products";

export interface CartLine {
  id: string;
  slug: string;
  size: SizeId;
  grind: string | null;
  qty: number;
}

export const MAX_QTY = 20;

interface CartState {
  lines: CartLine[];
  open: boolean;
  setOpen: (open: boolean) => void;
  /** `max` is the most the shopper may hold of this line (stock, capped). */
  add: (line: Omit<CartLine, "id">, max?: number) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
}

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      open: false,
      setOpen: (open) => set({ open }),
      add: (line, max = MAX_QTY) =>
        set((s) => {
          const id = `${line.slug}|${line.size}|${line.grind ?? "-"}`;
          const existing = s.lines.find((l) => l.id === id);
          if (existing) {
            return {
              lines: s.lines.map((l) =>
                l.id === id ? { ...l, qty: Math.min(max, l.qty + line.qty) } : l,
              ),
            };
          }
          return {
            lines: [...s.lines, { ...line, id, qty: Math.min(max, line.qty) }],
          };
        }),
      setQty: (id, qty) =>
        set((s) => ({
          lines:
            qty <= 0
              ? s.lines.filter((l) => l.id !== id)
              : s.lines.map((l) =>
                  l.id === id ? { ...l, qty: Math.min(MAX_QTY, qty) } : l,
                ),
        })),
      remove: (id) =>
        set((s) => ({ lines: s.lines.filter((l) => l.id !== id) })),
      clear: () => set({ lines: [] }),
    }),
    {
      name: "coffee-cart-v1",
      partialize: (s) => ({ lines: s.lines }),
    },
  ),
);

/** true only after the first client render, to avoid hydration mismatches. */
export function useHydrated() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  return hydrated;
}

/** Totals are priced from the live catalogue, never from the stored cart. */
export function cartTotals(lines: CartLine[], catalog: Product[]) {
  let subtotal = 0;
  let count = 0;
  for (const l of lines) {
    const p = catalog.find((x) => x.slug === l.slug);
    if (!p) continue;
    subtotal += p.variants[l.size].price * l.qty;
    count += l.qty;
  }
  const shipping =
    subtotal === 0 || subtotal >= FREE_SHIPPING_ABOVE ? 0 : SHIPPING_FLAT;
  return { subtotal, count, shipping, total: subtotal + shipping };
}
