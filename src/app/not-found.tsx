import Link from "next/link";

export const metadata = { title: "Page not found · Aurevino" };

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center px-6 pt-28 text-center">
      <p className="text-xs uppercase tracking-[0.3em] text-caramel">404</p>
      <h1 className="mt-4 font-display text-5xl">This cup is empty</h1>
      <p className="mt-4 text-latte">
        We couldn&apos;t find that page. It may have moved, or the link might be wrong.
      </p>
      <div className="mt-8 flex gap-3">
        <Link href="/shop" className="rounded-full bg-caramel px-6 py-3 font-semibold text-espresso hover:bg-crema">
          Browse coffees
        </Link>
        <Link href="/" className="rounded-full border border-cream/20 px-6 py-3 hover:border-crema">
          Home
        </Link>
      </div>
    </section>
  );
}
