"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { Product } from "@/lib/products";

interface CatalogValue {
  products: Product[];
  get: (slug: string) => Product | undefined;
}

const CatalogContext = createContext<CatalogValue | null>(null);

/** Hands the database catalogue (loaded on the server) to client components. */
export function CatalogProvider({
  products,
  children,
}: {
  products: Product[];
  children: ReactNode;
}) {
  const value = useMemo<CatalogValue>(
    () => ({ products, get: (slug) => products.find((p) => p.slug === slug) }),
    [products],
  );
  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog(): CatalogValue {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error("useCatalog must be used inside <CatalogProvider>");
  return ctx;
}
