"use client";

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import Link from "next/link";
import { CoffeeBag } from "./CoffeeBag";
import { formatINR, getRegion, type Product } from "@/lib/products";

/** Card with 3D tilt that follows the cursor. */
export function ProductCard({ product }: { product: Product }) {
  const region = getRegion(product.region);
  const soldOut = Object.values(product.variants).every((v) => v.stock === 0);
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rotY = useSpring(useTransform(mx, [0, 1], [-9, 9]), { stiffness: 200, damping: 20 });
  const rotX = useSpring(useTransform(my, [0, 1], [8, -8]), { stiffness: 200, damping: 20 });

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 24, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      style={{ perspective: 900 }}
    >
      <Link
        href={`/product/${product.slug}`}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          mx.set((e.clientX - r.left) / r.width);
          my.set((e.clientY - r.top) / r.height);
        }}
        onMouseLeave={() => {
          mx.set(0.5);
          my.set(0.5);
        }}
        className="group block"
      >
        <motion.div
          style={{ rotateX: rotX, rotateY: rotY, transformStyle: "preserve-3d" }}
          className="relative overflow-hidden rounded-3xl border border-cream/10 bg-roast p-5 transition-colors group-hover:border-caramel/50"
        >
          <div
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            style={{
              background: `radial-gradient(circle at 50% 35%, ${region.color}55, transparent 65%)`,
            }}
          />
          <div className="absolute left-4 top-4 z-10 flex gap-2">
            {product.bestseller && (
              <span className="rounded-full bg-caramel px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-espresso">
                Bestseller
              </span>
            )}
            {soldOut && (
              <span className="rounded-full bg-red-900/80 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-cream">
                Sold out
              </span>
            )}
            {product.isNew && (
              <span className="rounded-full bg-cream px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-espresso">
                New
              </span>
            )}
          </div>
          <div
            className="relative mx-auto w-44 transition-transform duration-500 group-hover:-translate-y-2 group-hover:scale-105"
            style={{ transform: "translateZ(40px)" }}
          >
            <CoffeeBag product={product} />
          </div>
          <div className="relative mt-5">
            <p className="text-xs uppercase tracking-[0.18em] text-latte">
              {region.name} · {product.type}
            </p>
            <h3 className="mt-1.5 font-display text-xl leading-snug">{product.name}</h3>
            <p className="mt-2 line-clamp-1 text-sm text-latte">
              {product.notes.join(" · ")}
            </p>
            <div className="mt-4 flex items-end justify-between">
              <p className="text-lg font-semibold">
                <span className="text-xs font-normal text-latte">from </span>
                {formatINR(product.basePrice)}
              </p>
              <span className="text-sm text-crema transition-transform duration-300 group-hover:translate-x-1">
                View →
              </span>
            </div>
          </div>
        </motion.div>
      </Link>
    </motion.div>
  );
}
