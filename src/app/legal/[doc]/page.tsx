import Link from "next/link";
import { notFound } from "next/navigation";
import { LEGAL } from "@/lib/legal";

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(LEGAL).map((doc) => ({ doc }));
}

export async function generateMetadata({ params }: { params: Promise<{ doc: string }> }) {
  const { doc } = await params;
  const d = LEGAL[doc];
  return { title: d ? `${d.title} · Aurevino` : "Not found" };
}

export default async function LegalPage({ params }: { params: Promise<{ doc: string }> }) {
  const { doc } = await params;
  const d = Object.hasOwn(LEGAL, doc) ? LEGAL[doc] : undefined;
  if (!d) notFound();
  return (
    <article className="mx-auto max-w-3xl px-6 pb-20 pt-32">
      <Link href="/" className="text-sm text-latte hover:text-crema">← Home</Link>
      <h1 className="mt-4 font-display text-4xl md:text-5xl">{d.title}</h1>
      <p className="mt-2 text-sm text-latte">Last updated {d.updated}</p>
      <div className="mt-10 space-y-8">
        {d.sections.map((s) => (
          <section key={s.h}>
            <h2 className="font-display text-2xl">{s.h}</h2>
            {s.p.map((t, i) => (
              <p key={i} className="mt-3 leading-relaxed text-latte">{t}</p>
            ))}
          </section>
        ))}
      </div>
    </article>
  );
}
