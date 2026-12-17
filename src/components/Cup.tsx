"use client";

import { motion } from "framer-motion";

/** Coffee cup with animated rising steam. */
export function Cup({ className = "" }: { className?: string }) {
  const steam = [
    { d: "M0 0 C-10 -22 10 -40 0 -62", x: 92, delay: 0 },
    { d: "M0 0 C12 -24 -10 -44 2 -70", x: 124, delay: 0.7 },
    { d: "M0 0 C-8 -20 8 -36 -2 -56", x: 156, delay: 1.4 },
  ];
  return (
    <svg viewBox="0 0 260 240" className={className} aria-hidden>
      <defs>
        <linearGradient id="cup" x1="0" x2="1">
          <stop offset="0" stopColor="#f4ead8" />
          <stop offset="1" stopColor="#b9a88f" />
        </linearGradient>
      </defs>
      {steam.map((s, i) => (
        <motion.path
          key={i}
          d={s.d}
          transform={`translate(${s.x} 90)`}
          fill="none"
          stroke="#e8b06a"
          strokeWidth="5"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0, y: 0 }}
          animate={{ pathLength: [0, 1, 1], opacity: [0, 0.8, 0], y: [8, -14, -26] }}
          transition={{
            duration: 3.2,
            repeat: Infinity,
            delay: s.delay,
            ease: "easeOut",
          }}
        />
      ))}
      {/* saucer */}
      <ellipse cx="124" cy="214" rx="104" ry="14" fill="#2a2018" />
      <ellipse cx="124" cy="210" rx="98" ry="11" fill="url(#cup)" opacity="0.9" />
      {/* handle */}
      <path
        d="M196 118 q44 -6 40 28 q-4 30 -48 30"
        fill="none"
        stroke="url(#cup)"
        strokeWidth="14"
        strokeLinecap="round"
      />
      {/* cup body */}
      <path
        d="M48 100 H200 Q196 190 124 198 Q52 190 48 100 Z"
        fill="url(#cup)"
      />
      <ellipse cx="124" cy="100" rx="76" ry="12" fill="#3b2a1d" />
      <ellipse cx="124" cy="102" rx="66" ry="8" fill="#7a4a24" />
    </svg>
  );
}
