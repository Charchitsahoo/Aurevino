"use client";

import Link from "next/link";
import { AnimatePresence, motion, useScroll, useMotionValueEvent } from "framer-motion";
import { Coffee, Menu, ShoppingBag, X } from "lucide-react";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { cartTotals, useCart, useHydrated } from "@/store/cart";
import { useCatalog } from "./CatalogProvider";
import { UserMenu } from "./UserMenu";

const LINKS = [
  { href: "/shop", label: "Shop" },
  { href: "/#regions", label: "Regions" },
  { href: "/#story", label: "Our story" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => setMenuOpen(false), [pathname]);
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 24));

  const hydrated = useHydrated();
  const lines = useCart((s) => s.lines);
  const setOpen = useCart((s) => s.setOpen);
  const { products } = useCatalog();
  const count = hydrated ? cartTotals(lines, products).count : 0;

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ${
        scrolled
          ? "bg-espresso/75 backdrop-blur-xl border-b border-cream/10 py-3"
          : "py-5"
      }`}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-caramel text-espresso">
            <Coffee size={18} />
          </span>
          <span className="font-display text-xl font-semibold tracking-tight">
            Aure<span className="text-crema">vino</span>
          </span>
        </Link>

        <ul className="hidden items-center gap-9 md:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className="group relative text-sm text-latte transition-colors hover:text-cream"
              >
                {l.label}
                <span className="absolute -bottom-1 left-0 h-px w-0 bg-crema transition-all duration-300 group-hover:w-full" />
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3">
        <button
          onClick={() => setMenuOpen((o) => !o)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          className="grid h-11 w-11 place-items-center rounded-full border border-cream/20 transition-colors hover:border-crema md:hidden"
        >
          {menuOpen ? <X size={19} /> : <Menu size={19} />}
        </button>
        <UserMenu />
        <button
          onClick={() => setOpen(true)}
          aria-label={`Open cart, ${count} items`}
          className="relative grid h-11 w-11 place-items-center rounded-full border border-cream/20 transition-colors hover:border-crema hover:text-crema"
        >
          <ShoppingBag size={19} />
          <AnimatePresence mode="popLayout">
            {count > 0 && (
              <motion.span
                key={count}
                initial={{ scale: 0.3, y: -6 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.3, opacity: 0 }}
                transition={{ type: "spring", stiffness: 500, damping: 18 }}
                className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-caramel px-1 text-[11px] font-bold text-espresso"
              >
                {count}
              </motion.span>
            )}
          </AnimatePresence>
        </button>
        </div>
      </nav>
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-cream/10 bg-espresso/95 backdrop-blur-xl md:hidden"
          >
            <ul className="mx-auto max-w-7xl space-y-1 px-6 py-4">
              {LINKS.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    onClick={() => setMenuOpen(false)}
                    className="block rounded-xl px-3 py-3 text-lg text-cream hover:bg-bean/60"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
