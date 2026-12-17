import Link from "next/link";
import { Coffee } from "lucide-react";
import { REGIONS } from "@/lib/products";

export function Footer() {
  return (
    <footer className="mt-32 border-t border-cream/10 bg-roast">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 py-16 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-caramel text-espresso">
              <Coffee size={18} />
            </span>
            <span className="font-display text-xl font-semibold">
              Aure<span className="text-crema">vino</span>
            </span>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-latte">
            Single-origin coffee from six Indian growing regions, roasted fresh
            and delivered across India.
          </p>
        </div>
        <div>
          <h4 className="mb-4 text-xs uppercase tracking-[0.2em] text-latte">Regions</h4>
          <ul className="space-y-2 text-sm">
            {REGIONS.map((r) => (
              <li key={r.id}>
                <Link href={`/shop?region=${r.id}`} className="hover:text-crema">
                  {r.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="mb-4 text-xs uppercase tracking-[0.2em] text-latte">Shop</h4>
          <ul className="space-y-2 text-sm">
            <li><Link href="/shop" className="hover:text-crema">All coffees</Link></li>
            <li><Link href="/shop?type=Filter%20Blend" className="hover:text-crema">Filter kaapi</Link></li>
            <li><Link href="/shop?type=Cold%20Brew" className="hover:text-crema">Cold brew</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-cream/10 py-6 text-center text-xs text-latte">
        <nav aria-label="Policies" className="mb-3 flex flex-wrap justify-center gap-x-6 gap-y-2">
          <Link href="/legal/shipping" className="hover:text-crema">Shipping</Link>
          <Link href="/legal/returns" className="hover:text-crema">Returns</Link>
          <Link href="/legal/privacy" className="hover:text-crema">Privacy</Link>
          <Link href="/legal/terms" className="hover:text-crema">Terms</Link>
        </nav>
        © {new Date().getFullYear()} Aurevino · Made in India
      </div>
    </footer>
  );
}
