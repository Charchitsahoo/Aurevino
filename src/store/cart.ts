"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useEffect, useState } from "react";
import {
  FREE_SHIPPING_ABOVE,
  SHIPPING_FLAT,
  getProduct,
  priceFor,
  type SizeId,
} from "@/lib/products";

export interface CartLine {
  id: string;
  slug: string;
  size: SizeId;
  grind: string | null;
  qty: number;
}

interface CartState {
  lines: CartLine[];
  open: boolean;
  setOpen: (open: boolean) => void;
  add: (line: Omit<CartLine, "id">) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
}

export const MAX_QTY = 20;

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      open: false,
      setOpen: (open) => set({ open }),
      add: (line) =>
        set((s) => {
          const id = `${line.slug}|${line.size}|${line.grind ?? "-"}`;
          const existing = s.lines.find((l) => l.id === id);
          if (existing) {
            return {
              lines: s.lines.map((l) =>
                l.id === id
                  ? { ...l, qty: Math.min(MAX_QTY, l.qty + line.qty) }
                  : l,
              ),
            };
          }
          return { lines: [...s.lines, { ...line, id }] };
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

export function cartTotals(lines: CartLine[]) {
  let subtotal = 0;
  let count = 0;
  for (const l of lines) {
    const p = getProduct(l.slug);
    if (!p) continue;
    subtotal += priceFor(p, l.size) * l.qty;
    count += l.qty;
  }
  const shipping =
    subtotal === 0 || subtotal >= FREE_SHIPPING_ABOVE ? 0 : SHIPPING_FLAT;
  return { subtotal, count, shipping, total: subtotal + shipping };
}
