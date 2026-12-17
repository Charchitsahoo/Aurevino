"use client";

import { animate, motion } from "framer-motion";
import { useEffect, useRef } from "react";

/** Number that counts up from zero when it appears. */
export function CountUp({ value, prefix = "" }: { value: number; prefix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const controls = animate(0, value, {
      duration: 1.1,
      ease: "easeOut",
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = prefix + Math.round(v).toLocaleString("en-IN");
      },
    });
    return () => controls.stop();
  }, [value, prefix]);
  return <span ref={ref}>{prefix}{value.toLocaleString("en-IN")}</span>;
}

/** Bars that grow up from the baseline. */
export function SalesChart({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const total = data.reduce((n, d) => n + d.value, 0);
  return (
    <div>
      <div className="flex h-44 items-end gap-1.5 sm:gap-2" role="img" aria-label={`Revenue over the last 14 days, total ₹${total}`}>
        {data.map((d, i) => (
          <div key={d.label} className="group relative flex h-full flex-1 flex-col justify-end">
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: `${Math.max(d.value > 0 ? 4 : 1, (d.value / max) * 100)}%` }}
              transition={{ delay: i * 0.04, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className={`rounded-t-md ${d.value > 0 ? "bg-gradient-to-t from-caramel to-crema" : "bg-cream/10"}`}
            />
            <span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-bean px-2 py-1 text-xs opacity-0 transition-opacity group-hover:opacity-100">
              {d.label}: ₹{d.value.toLocaleString("en-IN")}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-xs text-latte">
        <span>{data[0]?.label}</span>
        <span>{data[data.length - 1]?.label}</span>
      </div>
    </div>
  );
}
