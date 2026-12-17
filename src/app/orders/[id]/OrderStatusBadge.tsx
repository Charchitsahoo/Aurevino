"use client";

import { motion } from "framer-motion";
import { Clock, XCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Animated header for the order page. While pending, it re-checks for the webhook. */
export function OrderStatusBadge({ status }: { status: string }) {
  const router = useRouter();

  useEffect(() => {
    if (status !== "pending") return;
    let tries = 0;
    const t = setInterval(() => {
      router.refresh();
      if (++tries >= 10) clearInterval(t);
    }, 4000);
    return () => clearInterval(t);
  }, [status, router]);

  if (status === "pending") {
    return (
      <div className="text-center">
        <Clock className="mx-auto text-crema" size={44} />
        <h1 className="mt-5 font-display text-4xl">Confirming your payment…</h1>
        <p className="mt-2 text-latte">This page updates automatically.</p>
      </div>
    );
  }

  if (status === "failed" || status === "cancelled") {
    return (
      <div className="text-center">
        <XCircle className="mx-auto text-red-300" size={44} />
        <h1 className="mt-5 font-display text-4xl">This order wasn&apos;t completed</h1>
        <p className="mt-2 text-latte">No payment was taken. You can place the order again.</p>
      </div>
    );
  }

  return (
    <div className="text-center">
      <motion.svg
        viewBox="0 0 80 80"
        className="mx-auto h-24 w-24"
        initial="hidden"
        animate="visible"
        aria-hidden
      >
        <motion.circle
          cx="40"
          cy="40"
          r="34"
          fill="none"
          stroke="#d4934a"
          strokeWidth="4"
          variants={{ hidden: { pathLength: 0 }, visible: { pathLength: 1 } }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        />
        <motion.path
          d="M24 41 L35 52 L56 29"
          fill="none"
          stroke="#e8b06a"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
          variants={{ hidden: { pathLength: 0 }, visible: { pathLength: 1 } }}
          transition={{ duration: 0.5, delay: 0.6, ease: "easeOut" }}
        />
      </motion.svg>
      <motion.h1
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9 }}
        className="mt-6 font-display text-4xl sm:text-5xl"
      >
        Thank you, your order is placed
      </motion.h1>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.1 }}
        className="mt-3 text-latte"
      >
        We&apos;ll roast it fresh and ship it within 48 hours.
      </motion.p>
    </div>
  );
}
