import { asc } from "drizzle-orm";
import { db } from "@/db";
import { products, variants } from "@/db/schema";
import {
  SIZES,
  type Product,
  type ProductType,
  type RegionId,
  type SizeId,
} from "./products";

/** Reads the full catalogue (products + per-size price and stock). Server only. */
export async function getCatalog(): Promise<Product[]> {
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
