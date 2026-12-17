"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Only the reference id: the real error is logged on the server (Vercel logs).
    console.error("Page error, reference:", error.digest);
  }, [error]);
  return (
    <section className="mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center px-6 pt-28 text-center">
      <p className="text-xs uppercase tracking-[0.3em] text-caramel">Something went wrong</p>
      <h1 className="mt-4 font-display text-5xl">We spilled the beans</h1>
      <p className="mt-4 text-latte">
        An unexpected error happened. Your cart is safe. Try again, and if it keeps happening, come back in a few minutes.
      </p>
      {error.digest && <p className="mt-2 text-xs text-latte/70">Reference: {error.digest}</p>}
      <div className="mt-8 flex gap-3">
        <button onClick={reset} className="rounded-full bg-caramel px-6 py-3 font-semibold text-espresso hover:bg-crema">
          Try again
        </button>
        <Link href="/" className="rounded-full border border-cream/20 px-6 py-3 hover:border-crema">
          Home
        </Link>
      </div>
    </section>
  );
}
