import { db } from "../src/db";
import { products, regions, variants } from "../src/db/schema";
import { REGIONS, SEED_PRODUCTS, SIZES, seedPrice } from "../src/lib/products";

/** Starting stock per size. A couple of products are scarce on purpose. */
const BASE_STOCK = { "250g": 40, "500g": 25, "1kg": 12 } as const;
const OVERRIDES: Record<string, Partial<Record<"250g" | "500g" | "1kg", number>>> = {
  "nagaland-highland-arabica": { "250g": 8, "500g": 3, "1kg": 0 }, // rare lot
  "chikmagalur-peaberry": { "1kg": 4 },
};

async function main() {
  console.log("Seeding Aurevino database...");

  // clear in dependency order so the script can be re-run safely
  await db.delete(variants);
  await db.delete(products);
  await db.delete(regions);

  await db.insert(regions).values(REGIONS);

  await db.insert(products).values(
    SEED_PRODUCTS.map((p, i) => ({
      slug: p.slug,
      name: p.name,
      regionId: p.region,
      type: p.type,
      roast: p.roast,
      notes: p.notes,
      description: p.description,
      strength: p.strength,
      bestseller: !!p.bestseller,
      isNew: !!p.isNew,
      basePrice: p.basePrice,
      sortOrder: i,
    })),
  );

  await db.insert(variants).values(
    SEED_PRODUCTS.flatMap((p) =>
      SIZES.map((s) => ({
        productSlug: p.slug,
        size: s.id,
        price: seedPrice(p.basePrice, s.id),
        stock: OVERRIDES[p.slug]?.[s.id] ?? BASE_STOCK[s.id],
      })),
    ),
  );

  console.log(
    `Done: ${REGIONS.length} regions, ${SEED_PRODUCTS.length} products, ${
      SEED_PRODUCTS.length * SIZES.length
    } variants.`,
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
