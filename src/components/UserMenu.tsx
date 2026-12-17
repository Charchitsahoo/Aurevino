"use client";

import { AnimatePresence, motion } from "framer-motion";
import { LayoutDashboard, LogOut, Package, User } from "lucide-react";
import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export function UserMenu() {
  const { data: session, status } = useSession();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (status === "loading") return <div className="h-11 w-11" aria-hidden />;

  if (!session?.user) {
    return (
      <Link
        href="/login"
        className="hidden rounded-full border border-cream/20 px-5 py-2.5 text-sm font-medium transition-colors hover:border-crema hover:text-crema sm:block"
      >
        Sign in
      </Link>
    );
  }

  const name = session.user.name ?? "Account";
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Account menu"
        aria-expanded={open}
        className="grid h-11 w-11 place-items-center overflow-hidden rounded-full bg-caramel text-sm font-bold text-espresso ring-offset-2 ring-offset-espresso transition-shadow hover:ring-2 hover:ring-crema"
      >
        {session.user.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={session.user.image} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
        ) : (
          initials
        )}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-14 w-60 origin-top-right overflow-hidden rounded-2xl border border-cream/10 bg-roast shadow-2xl"
          >
            <div className="border-b border-cream/10 px-4 py-3">
              <p className="truncate text-sm font-medium">{name}</p>
              <p className="truncate text-xs text-latte">{session.user.email}</p>
            </div>
            <Link
              href="/account"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 px-4 py-3 text-sm hover:bg-cream/5"
            >
              <User size={16} className="text-latte" /> My account
            </Link>
            <Link
              href="/orders"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 px-4 py-3 text-sm hover:bg-cream/5"
            >
              <Package size={16} className="text-latte" /> My orders
            </Link>
            {session.user.role === "admin" && (
              <Link
                href="/admin"
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 px-4 py-3 text-sm hover:bg-cream/5"
              >
                <LayoutDashboard size={16} className="text-latte" /> Admin
              </Link>
            )}
            <button
              onClick={() => signOut({ callbackUrl: "/" })}
              className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm hover:bg-cream/5"
            >
              <LogOut size={16} className="text-latte" /> Sign out
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
