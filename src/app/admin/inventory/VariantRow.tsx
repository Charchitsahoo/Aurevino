"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Loader2 } from "lucide-react";
import { startTransition, useActionState, useState } from "react";
import { updateVariantAction, type AdminActionState } from "../actions";

const numCls =
  "w-28 rounded-xl border border-cream/15 bg-espresso px-3 py-2 text-right tabular-nums outline-none focus:border-caramel";

export function VariantRow({
  slug,
  size,
  label,
  price,
  stock,
}: {
  slug: string;
  size: string;
  label: string;
  price: number;
  stock: number;
}) {
  const [state, action, pending] = useActionState<AdminActionState, FormData>(updateVariantAction, { ok: false });
  // Controlled so a failed save keeps what you typed (React 19 resets plain forms).
  const [p, setP] = useState(String(price));
  const [s, setS] = useState(String(stock));

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData();
    fd.set("slug", slug);
    fd.set("size", size);
    fd.set("price", p);
    fd.set("stock", s);
    startTransition(() => action(fd));
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-wrap items-center gap-3 rounded-2xl bg-bean/30 px-4 py-3">
      <span className="w-16 text-sm font-medium">{label}</span>
      <label className="flex items-center gap-2 text-sm text-latte">
        Price ₹
        <input type="number" min={1} step={1} value={p} onChange={(e) => setP(e.target.value)} className={numCls} />
      </label>
      <label className="flex items-center gap-2 text-sm text-latte">
        Stock
        <input
          type="number"
          min={0}
          step={1}
          value={s}
          onChange={(e) => setS(e.target.value)}
          className={`${numCls} ${Number(s) <= 5 ? "border-amber-400/50" : ""}`}
        />
      </label>
      <button
        disabled={pending}
        className="ml-auto flex items-center gap-2 rounded-full bg-caramel px-5 py-2 text-sm font-semibold text-espresso hover:bg-crema disabled:opacity-60"
      >
        {pending && <Loader2 size={14} className="animate-spin" />}
        Save
      </button>
      <AnimatePresence mode="wait">
        {state.message && (
          <motion.span
            key={state.message + String(state.ok)}
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
            className={`flex items-center gap-1 text-sm ${state.ok ? "text-emerald-300" : "text-red-300"}`}
          >
            {state.ok && <Check size={14} />} {state.message}
          </motion.span>
        )}
      </AnimatePresence>
    </form>
  );
}
