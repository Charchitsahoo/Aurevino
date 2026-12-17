import type { MetadataRoute } from "next";
import { getCatalog } from "@/lib/catalog";
import { REGIONS } from "@/lib/products";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const catalog = await getCatalog();
  return [
    { url: `${SITE_URL}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/shop`, changeFrequency: "weekly", priority: 0.9 },
    ...REGIONS.map((r) => ({
      url: `${SITE_URL}/shop?region=${r.id}`,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...catalog.map((p) => ({
      url: `${SITE_URL}/product/${p.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    { url: `${SITE_URL}/legal/shipping`, priority: 0.3 },
    { url: `${SITE_URL}/legal/returns`, priority: 0.3 },
    { url: `${SITE_URL}/legal/privacy`, priority: 0.3 },
    { url: `${SITE_URL}/legal/terms`, priority: 0.3 },
  ];
}
