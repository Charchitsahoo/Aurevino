import { notFound } from "next/navigation";
import { getCatalog } from "@/lib/catalog";
import { ProductClient } from "./ProductClient";
import { SITE_URL } from "@/lib/site";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = (await getCatalog()).find((x) => x.slug === slug);
  if (!p) return { title: "Not found" };
  return {
    title: `${p.name} · Aurevino`,
    description: p.description,
    alternates: { canonical: `/product/${p.slug}` },
    openGraph: { title: p.name, description: p.description, type: "website", url: `/product/${p.slug}` },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const catalog = await getCatalog();
  const product = catalog.find((p) => p.slug === slug);
  if (!product) notFound();
  const related = catalog
    .filter(
      (p) =>
        p.slug !== product.slug &&
        (p.region === product.region || p.type === product.type),
    )
    .slice(0, 4);
  const prices = Object.values(product.variants).map((v) => v.price);
  const inStock = Object.values(product.variants).some((v) => v.stock > 0);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    brand: { "@type": "Brand", name: "Aurevino" },
    url: `${SITE_URL}/product/${product.slug}`,
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "INR",
      lowPrice: Math.min(...prices),
      highPrice: Math.max(...prices),
      offerCount: prices.length,
      availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  };
  return (
    <>
      <script
        type="application/ld+json"
        // "<" is escaped so product text can never close the script tag
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <ProductClient product={product} related={related} />
    </>
  );
}
