import { asc } from "drizzle-orm";
import { revalidateTag, unstable_cache } from "next/cache";
import { db } from "@/db";
import { products, variants } from "@/db/schema";
import {
  SIZES,
  type Product,
  type ProductType,
  type RegionId,
  type SizeId,
} from "./products";

const CATALOG_TAG = "catalog";

/**
 * Drops the cached catalogue so the next page view reads fresh prices and stock.
 * Call after anything that changes products, prices or stock. Safe outside a
 * Next.js request (scripts, tests): it just does nothing there.
 */
export function invalidateCatalog() {
  try {
    revalidateTag(CATALOG_TAG);
  } catch {
    /* not inside a Next.js request */
  }
}

/**
 * The full catalogue (products + per-size price and stock). Cached, because every
 * page needs it and a database round trip on every click is slow. It refreshes
 * immediately when stock/price change (invalidateCatalog) and at least every 5
 * minutes regardless. Server only.
 */
export const getCatalog = unstable_cache(readCatalog, ["catalog-v1"], {
  tags: [CATALOG_TAG],
  revalidate: 300,
});

async function readCatalog(): Promise<Product[]> {
  const [productRows, variantRows] = await Promise.all([
    db.select().from(products).orderBy(asc(products.sortOrder)),
    db.select().from(variants),
  ]);

  return productRows.map((p) => {
    const vs = {} as Product["variants"];
    for (const s of SIZES) {
      const row = variantRows.find(
        (v) => v.productSlug === p.slug && v.size === s.id,
      );
      vs[s.id as SizeId] = { price: row?.price ?? 0, stock: row?.stock ?? 0 };
    }
    return {
      slug: p.slug,
      name: p.name,
      region: p.regionId as RegionId,
      type: p.type as ProductType,
      basePrice: p.basePrice,
      roast: p.roast as Product["roast"],
      notes: p.notes,
      description: p.description,
      strength: p.strength as Product["strength"],
      bestseller: p.bestseller,
      isNew: p.isNew,
      variants: vs,
    };
  });
}
