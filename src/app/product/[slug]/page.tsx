import { notFound } from "next/navigation";
import { getCatalog } from "@/lib/catalog";
import { ProductClient } from "./ProductClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = (await getCatalog()).find((x) => x.slug === slug);
  return { title: p ? `${p.name} · Aurevino` : "Not found" };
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
  return <ProductClient product={product} related={related} />;
}
