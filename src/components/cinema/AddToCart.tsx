"use client";

import { Check, ShoppingBag } from "lucide-react";
import { useEffect, useState } from "react";
import { SIZES, formatINR, hasGrind, type Product } from "@/lib/products";
import { MAX_QTY, useCart } from "@/store/cart";

/**
 * Quick add from the cinematic showcase: the first pack size in stock, whole bean
 * where a grind applies. Same cart rules as the product page (capped by stock).
 */
export function AddToCart({ product, className = "" }: { product: Product; className?: string }) {
  const add = useCart((s) => s.add);
  const [added, setAdded] = useState(false);
  useEffect(() => {
    if (!added) return;
    const t = setTimeout(() => setAdded(false), 1800);
    return () => clearTimeout(t);
  }, [added]);

  const size = SIZES.find((s) => product.variants[s.id].stock > 0);
  if (!size) {
    return (
      <span className={`inline-flex items-center rounded-full border border-cream/15 px-6 py-3 text-sm text-latte ${className}`}>
        Sold out
      </span>
    );
  }
  const v = product.variants[size.id];
  return (
    <button
      type="button"
      onClick={() => {
        add(
          { slug: product.slug, size: size.id, grind: hasGrind(product.type) ? "Whole Bean" : null, qty: 1 },
          Math.min(MAX_QTY, v.stock),
        );
        setAdded(true);
      }}
      className={`group inline-flex items-center gap-2 rounded-full bg-caramel px-6 py-3 text-sm font-semibold text-espresso transition-colors hover:bg-crema ${className}`}
      aria-label={`Add ${product.name}, ${size.label}, to cart`}
    >
      {added ? <Check size={16} /> : <ShoppingBag size={16} />}
      <span aria-live="polite">{added ? "Added to cart" : `Add ${size.label} · ${formatINR(v.price)}`}</span>
    </button>
  );
}
