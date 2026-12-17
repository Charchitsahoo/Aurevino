"use client";

import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { ProductCard } from "@/components/ProductCard";
import { useCatalog } from "@/components/CatalogProvider";
import {
  PRODUCT_TYPES,
  REGIONS,
  type ProductType,
  type RegionId,
} from "@/lib/products";

function Chip({
  active,
  onClick,
  children,
  group,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  group: string;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={`relative rounded-full px-4 py-2 text-sm transition-colors ${
        active ? "text-espresso" : "text-latte hover:text-cream"
      }`}
    >
      {active && (
        <motion.span
          layoutId={`chip-${group}`}
          className="absolute inset-0 rounded-full bg-caramel"
          transition={{ type: "spring", stiffness: 400, damping: 32 }}
        />
      )}
      {!active && <span className="absolute inset-0 rounded-full border border-cream/15" />}
      <span className="relative font-medium">{children}</span>
    </button>
  );
}

export function ShopClient() {
  const params = useSearchParams();
  const { products } = useCatalog();
  const initialRegion = REGIONS.find((r) => r.id === params.get("region"))?.id ?? null;
  const initialType = PRODUCT_TYPES.find((t) => t === params.get("type")) ?? null;

  const [region, setRegion] = useState<RegionId | null>(initialRegion);
  const [type, setType] = useState<ProductType | null>(initialType);
  const [sort, setSort] = useState<"featured" | "low" | "high">("featured");

  const list = useMemo(() => {
    const out = products.filter(
      (p) => (!region || p.region === region) && (!type || p.type === type),
    );
    if (sort === "low") out.sort((a, b) => a.basePrice - b.basePrice);
    if (sort === "high") out.sort((a, b) => b.basePrice - a.basePrice);
    return out;
  }, [products, region, type, sort]);

  const activeRegion = REGIONS.find((r) => r.id === region);

  return (
    <div className="mx-auto max-w-7xl px-6 pb-8 pt-36">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <p className="text-xs uppercase tracking-[0.25em] text-crema">The collection</p>
        <h1 className="mt-3 font-display text-5xl sm:text-6xl">
          {activeRegion ? activeRegion.name : "All coffees"}
        </h1>
        <p className="mt-4 max-w-xl text-latte">
          {activeRegion
            ? activeRegion.blurb
            : "Fresh-roasted single origins and blends from across India."}
        </p>
      </motion.div>

      <LayoutGroup>
        <div className="mt-10 space-y-4">
          <div className="flex flex-wrap gap-2">
            <Chip group="region" active={!region} onClick={() => setRegion(null)}>
              All regions
            </Chip>
            {REGIONS.map((r) => (
              <Chip
                key={r.id}
                group="region"
                active={region === r.id}
                onClick={() => setRegion(region === r.id ? null : r.id)}
              >
                {r.name}
              </Chip>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              <Chip group="type" active={!type} onClick={() => setType(null)}>
                All types
              </Chip>
              {PRODUCT_TYPES.map((t) => (
                <Chip
                  key={t}
                  group="type"
                  active={type === t}
                  onClick={() => setType(type === t ? null : t)}
                >
                  {t}
                </Chip>
              ))}
            </div>
            <label className="flex items-center gap-2 text-sm text-latte">
              Sort
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as typeof sort)}
                className="rounded-full border border-cream/15 bg-roast px-4 py-2 text-cream outline-none focus:border-crema"
              >
                <option value="featured">Featured</option>
                <option value="low">Price: low to high</option>
                <option value="high">Price: high to low</option>
              </select>
            </label>
          </div>
        </div>

        <motion.div layout className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {list.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </AnimatePresence>
        </motion.div>

        {list.length === 0 && (
          <div className="py-24 text-center">
            <p className="font-display text-2xl">Nothing matches those filters.</p>
            <button
              onClick={() => {
                setRegion(null);
                setType(null);
              }}
              className="mt-4 text-crema underline underline-offset-4"
            >
              Clear filters
            </button>
          </div>
        )}
      </LayoutGroup>
    </div>
  );
}
