import { asc } from "drizzle-orm";
import { db } from "@/db";
import { products, variants } from "@/db/schema";
import { requireAdmin } from "@/lib/admin";
import { getRegion, SIZES, type RegionId } from "@/lib/products";
import { VariantRow } from "./VariantRow";

export default async function AdminInventory() {
  await requireAdmin();
  const [ps, vs] = await Promise.all([
    db.select().from(products).orderBy(asc(products.sortOrder)),
    db.select().from(variants),
  ]);

  return (
    <div className="space-y-5">
      <p className="text-sm text-latte">
        Change a price or stock level and press Save on that row. The shop updates straight away.
      </p>
      {ps.map((p) => (
        <section key={p.slug} className="rounded-3xl border border-cream/10 bg-roast p-5">
          <h2 className="font-display text-xl">{p.name}</h2>
          <p className="text-xs text-latte">{getRegion(p.regionId as RegionId).name} · {p.type}</p>
          <div className="mt-4 space-y-2">
            {SIZES.map((s) => {
              const v = vs.find((x) => x.productSlug === p.slug && x.size === s.id);
              if (!v) return null;
              return <VariantRow key={s.id} slug={p.slug} size={s.id} label={s.label} price={v.price} stock={v.stock} />;
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
