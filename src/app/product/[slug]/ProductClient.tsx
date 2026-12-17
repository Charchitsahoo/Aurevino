"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronLeft, Minus, Plus, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { CoffeeBag } from "@/components/CoffeeBag";
import { ProductCard } from "@/components/ProductCard";
import { Reveal } from "@/components/Reveal";
import {
  GRINDS,
  SIZES,
  formatINR,
  getRegion,
  hasGrind,
  type Product,
  type SizeId,
} from "@/lib/products";
import { MAX_QTY, useCart } from "@/store/cart";

export function ProductClient({
  product,
  related,
}: {
  product: Product;
  related: Product[];
}) {
  const region = getRegion(product.region);
  const grindable = hasGrind(product.type);

  // start on the first size that is actually in stock
  const [size, setSize] = useState<SizeId>(
    () => SIZES.find((s) => product.variants[s.id].stock > 0)?.id ?? "250g",
  );
  const [grind, setGrind] = useState<string>(grindable ? "Whole Bean" : "");
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const add = useCart((s) => s.add);
  const setOpen = useCart((s) => s.setOpen);

  const variant = product.variants[size];
  const unit = variant.price;
  const soldOut = variant.stock === 0;
  const maxQty = Math.min(MAX_QTY, variant.stock);
  const q = Math.min(qty, Math.max(1, maxQty)); // never exceed what's in stock

  const handleAdd = () => {
    if (soldOut) return;
    add({ slug: product.slug, size, grind: grindable ? grind : null, qty: q }, maxQty);
    setAdded(true);
    setTimeout(() => {
      setAdded(false);
      setOpen(true);
    }, 650);
  };

  return (
    <div className="mx-auto max-w-7xl px-6 pb-8 pt-32">
      <Link
        href="/shop"
        className="inline-flex items-center gap-1 text-sm text-latte hover:text-crema"
      >
        <ChevronLeft size={16} /> Back to shop
      </Link>

      <div className="mt-8 grid gap-12 lg:grid-cols-2">
        {/* visual */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="relative grid aspect-square place-items-center overflow-hidden rounded-[2rem] border border-cream/10 bg-roast"
        >
          <div
            className="absolute inset-0 opacity-60"
            style={{
              background: `radial-gradient(circle at 50% 45%, ${region.color}88, transparent 65%)`,
            }}
          />
          <motion.div
            key={size}
            initial={{ scale: 0.92, rotate: -3 }}
            animate={{
              scale: size === "250g" ? 1 : size === "500g" ? 1.07 : 1.14,
              rotate: 0,
            }}
            transition={{ type: "spring", stiffness: 180, damping: 15 }}
            className="float relative w-1/2"
          >
            <CoffeeBag product={product} />
          </motion.div>
        </motion.div>

        {/* details */}
        <div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
          >
            <p className="text-xs uppercase tracking-[0.2em] text-crema">
              {region.name}, {region.state} · {product.type}
            </p>
            <h1 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">
              {product.name}
            </h1>
            <p className="mt-5 leading-relaxed text-latte">{product.description}</p>

            <div className="mt-6 flex flex-wrap gap-2">
              {product.notes.map((n) => (
                <span
                  key={n}
                  className="rounded-full border border-cream/15 px-3.5 py-1.5 text-sm text-cream/90"
                >
                  {n}
                </span>
              ))}
            </div>

            <dl className="mt-7 grid grid-cols-3 gap-4 border-y border-cream/10 py-5 text-sm">
              <div>
                <dt className="text-latte">Roast</dt>
                <dd className="mt-1 font-medium">{product.roast}</dd>
              </div>
              <div>
                <dt className="text-latte">Altitude</dt>
                <dd className="mt-1 font-medium">{region.altitude}</dd>
              </div>
              <div>
                <dt className="text-latte">Strength</dt>
                <dd className="mt-2 flex gap-1">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <motion.span
                      key={i}
                      initial={{ scaleY: 0 }}
                      animate={{ scaleY: 1 }}
                      transition={{ delay: 0.4 + i * 0.07 }}
                      className={`h-4 w-1.5 origin-bottom rounded-full ${
                        i <= product.strength ? "bg-caramel" : "bg-cream/15"
                      }`}
                    />
                  ))}
                </dd>
              </div>
            </dl>

            {/* size */}
            <fieldset className="mt-7">
              <legend className="mb-3 text-sm text-latte">Size</legend>
              <div className="flex gap-3">
                {SIZES.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setSize(s.id)}
                    aria-pressed={size === s.id}
                    className="relative flex-1 rounded-2xl border border-cream/15 px-4 py-3 text-left transition-colors hover:border-crema/60"
                    style={product.variants[s.id].stock === 0 ? { opacity: 0.45 } : undefined}
                  >
                    {size === s.id && (
                      <motion.span
                        layoutId="size-pill"
                        className="absolute inset-0 rounded-2xl border-2 border-caramel bg-caramel/10"
                        transition={{ type: "spring", stiffness: 400, damping: 30 }}
                      />
                    )}
                    <span className="relative block text-sm font-medium">{s.label}</span>
                    <span className="relative block text-xs text-latte">
                      {product.variants[s.id].stock === 0
                        ? "Sold out"
                        : formatINR(product.variants[s.id].price)}
                    </span>
                  </button>
                ))}
              </div>
              <AnimatePresence mode="wait" initial={false}>
                {variant.stock > 0 && variant.stock <= 5 && (
                  <motion.p
                    key={`${size}-low`}
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="mt-3 text-sm text-crema"
                  >
                    Only {variant.stock} left in this size
                  </motion.p>
                )}
              </AnimatePresence>
            </fieldset>

            {/* grind */}
            {grindable && (
              <label className="mt-6 block">
                <span className="mb-3 block text-sm text-latte">Grind</span>
                <select
                  value={grind}
                  onChange={(e) => setGrind(e.target.value)}
                  className="w-full rounded-2xl border border-cream/15 bg-roast px-4 py-3 outline-none focus:border-crema"
                >
                  {GRINDS.map((g) => (
                    <option key={g}>{g}</option>
                  ))}
                </select>
              </label>
            )}

            {/* quantity + add */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <div className="flex items-center rounded-full border border-cream/20">
                <button
                  onClick={() => setQty(Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="grid h-12 w-12 place-items-center hover:text-crema"
                >
                  <Minus size={16} />
                </button>
                <div className="relative h-12 w-10 overflow-hidden text-center">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                      key={q}
                      initial={{ y: 18, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: -18, opacity: 0 }}
                      transition={{ duration: 0.18 }}
                      className="absolute inset-0 grid place-items-center text-lg font-medium tabular-nums"
                    >
                      {q}
                    </motion.span>
                  </AnimatePresence>
                </div>
                <button
                  onClick={() => setQty(Math.min(maxQty, q + 1))}
                  disabled={q >= maxQty}
                  aria-label="Increase quantity"
                  className="grid h-12 w-12 place-items-center hover:text-crema disabled:opacity-30"
                >
                  <Plus size={16} />
                </button>
              </div>

              <motion.button
                onClick={handleAdd}
                disabled={soldOut}
                whileTap={soldOut ? undefined : { scale: 0.96 }}
                className="relative flex h-12 min-w-56 flex-1 items-center justify-center gap-2 overflow-hidden rounded-full bg-caramel px-8 font-semibold text-espresso transition-colors hover:bg-crema"
              >
                <AnimatePresence mode="wait" initial={false}>
                  {added ? (
                    <motion.span
                      key="added"
                      initial={{ y: 24, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: -24, opacity: 0 }}
                      className="flex items-center gap-2"
                    >
                      <Check size={18} /> Added
                    </motion.span>
                  ) : (
                    <motion.span
                      key="add"
                      initial={{ y: 24, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: -24, opacity: 0 }}
                      className="flex items-center gap-2"
                    >
                      <ShoppingBag size={17} /> {soldOut ? "Sold out" : "Add to cart ·"}{" "}
                      <span className="tabular-nums">{soldOut ? "" : formatINR(unit * q)}</span>
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            </div>
          </motion.div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-28">
          <Reveal>
            <h2 className="font-display text-3xl sm:text-4xl">You may also like</h2>
          </Reveal>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p, i) => (
              <Reveal key={p.slug} delay={i * 0.08}>
                <ProductCard product={p} />
              </Reveal>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
