"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/inventory", label: "Inventory" },
];

export function AdminNav() {
  const path = usePathname();
  return (
    <nav className="mt-8 inline-flex rounded-full border border-cream/15 p-1" aria-label="Admin sections">
      {TABS.map((t) => {
        const active = t.href === "/admin" ? path === "/admin" : path.startsWith(t.href);
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={active ? "page" : undefined}
            className={`relative rounded-full px-5 py-2 text-sm font-medium transition-colors ${
              active ? "text-espresso" : "text-latte hover:text-cream"
            }`}
          >
            {active && (
              <motion.span
                layoutId="admin-tab"
                className="absolute inset-0 rounded-full bg-caramel"
                transition={{ type: "spring", stiffness: 400, damping: 32 }}
              />
            )}
            <span className="relative">{t.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
