"use client";

import { Leaf, MapPin, Truck } from "lucide-react";
import { CeramicCup } from "../CeramicCup";
import { staggerFromTo, type SceneCtx } from "../types";

const PRINCIPLES = [
  { i: Leaf, t: "Shade-grown", d: "Biodiversity-friendly farms" },
  { i: MapPin, t: "Traceable", d: "Estate and altitude on every bag" },
  { i: Truck, t: "Pan-India", d: "Free shipping above ₹999" },
];

/** SCENE 07 · 78–90%: a sunlit coffee shop; the brand story. */
export function Story() {
  return (
    <section
      id="story"
      data-scene="7"
      aria-label="Our story"
      className="relative scroll-mt-24 overflow-hidden bg-roast cine:absolute cine:inset-0"
    >
      {/* far: wall, windows and light */}
      <div data-s7-far className="absolute inset-0 cine:-inset-x-[8%]" aria-hidden>
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
          <defs>
            <linearGradient id="st-wall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#2b1c12" />
              <stop offset="1" stopColor="#4a3121" />
            </linearGradient>
            <linearGradient id="st-glass" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#fff3d6" />
              <stop offset="0.6" stopColor="#f0c584" />
              <stop offset="1" stopColor="#b97a3a" />
            </linearGradient>
            <linearGradient id="st-floor" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#5a3820" />
              <stop offset="1" stopColor="#1a0f08" />
            </linearGradient>
            <linearGradient id="st-shaft" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ffe2b0" stopOpacity="0.45" />
              <stop offset="1" stopColor="#ffe2b0" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect width="1600" height="900" fill="url(#st-wall)" />
          {[260, 760].map((x) => (
            <g key={x}>
              <rect x={x} y="90" width="380" height="470" rx="6" fill="url(#st-glass)" />
              <path d={`M${x} 90 h380 v470 h-380 Z M${x + 190} 90 v470 M${x} 325 h380`} stroke="#2a1a10" strokeWidth="14" fill="none" />
              <path d={`M${x + 10} 100 h170 v215 h-170 Z`} fill="#fff" opacity="0.08" />
            </g>
          ))}
          <path d="M0 640 H1600 V900 H0 Z" fill="url(#st-floor)" />
          {Array.from({ length: 13 }, (_, i) => (
            <line key={i} x1={800 + (i - 6) * 60} y1="640" x2={800 + (i - 6) * 260} y2="900" stroke="#000" strokeOpacity="0.25" strokeWidth="2" />
          ))}
          <g style={{ mixBlendMode: "screen" }}>
            <path d="M300 120 L660 120 L1100 900 L620 900 Z" fill="url(#st-shaft)" />
            <path d="M800 120 L1150 120 L1560 900 L1100 900 Z" fill="url(#st-shaft)" opacity="0.8" />
          </g>
        </svg>
      </div>

      {/* mid: shelves, plant, a customer by the window */}
      <div data-s7-mid className="absolute inset-0 cine:-inset-x-[12%]" aria-hidden>
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
          <defs>
            <filter id="st-soft"><feGaussianBlur stdDeviation="2.5" /></filter>
          </defs>
          {/* shelves on the right wall */}
          {[230, 360, 490].map((y) => (
            <g key={y}>
              <rect x="1240" y={y} width="300" height="12" fill="#6b4428" />
              {[0, 1, 2, 3, 4].map((i) => (
                i % 2 ? (
                  <path key={i} d={`M${1262 + i * 56} ${y - 30} h40 l-5 30 h-30 z`} fill="#eadfca" />
                ) : (
                  <rect key={i} x={1258 + i * 56} y={y - 56} width="40" height="56" rx="7" fill={i === 2 ? "#8a5a34" : "#4a3020"} />
                )
              ))}
            </g>
          ))}
          {/* plant */}
          <g transform="translate(120 520)">
            <path d="M-40 120 h80 l-10 80 h-60 z" fill="#5a3820" />
            {[-60, -30, 0, 30, 60, -45, 45].map((a, i) => (
              <ellipse key={i} cx="0" cy="0" rx="18" ry="70" fill={i % 2 ? "#2f5a28" : "#1f3a1c"} transform={`rotate(${a}) translate(0 -40)`} />
            ))}
          </g>
          {/* customer at a window table, softly out of focus */}
          <g filter="url(#st-soft)">
            <circle cx="560" cy="452" r="30" fill="#2a1a10" />
            <path d="M500 640 Q505 510 560 494 Q620 510 626 640 Z" fill="#3a2418" />
            <path d="M610 560 Q650 570 680 590" stroke="#3a2418" strokeWidth="20" strokeLinecap="round" />
          </g>
          <rect x="430" y="600" width="380" height="16" rx="4" fill="#6b4428" />
          <path d="M600 616 v120 M480 616 l-20 130 M760 616 l20 130" stroke="#3a2418" strokeWidth="10" />
          <path d="M680 584 h30 l-4 16 h-22 z" fill="#eadfca" />
          {/* empty chairs */}
          <path d="M900 520 v220 M900 600 h90 v140 M990 520 v80" stroke="#2a1a10" strokeWidth="12" fill="none" />
          <rect x="1020" y="610" width="260" height="14" rx="4" fill="#6b4428" />
          <path d="M1150 624 v120" stroke="#3a2418" strokeWidth="10" />
        </svg>
      </div>

      {/* near: the table we arrive at */}
      <div data-s7-near className="absolute bottom-0 right-[-6vw] hidden w-[46vw] cine:block" aria-hidden>
        <div className="absolute inset-x-0 bottom-0 h-[18vh] rounded-t-[50%] bg-[linear-gradient(180deg,#7a4e2c,#2a180c)] shadow-[0_-20px_60px_rgba(0,0,0,0.5)]" />
        <CeramicCup id="s7cup" className="relative mx-auto mb-[9vh] w-[min(22vw,300px)]" />
      </div>

      <div data-s7-sun className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_40%_20%,rgba(255,214,150,0.25),transparent_60%)] mix-blend-screen" />
      <div className="pointer-events-none absolute inset-0 bg-espresso/70 cine:bg-transparent cine:bg-[linear-gradient(90deg,rgba(20,14,10,0.92)_0%,rgba(20,14,10,0.6)_40%,rgba(20,14,10,0)_65%)]" />

      <div className="relative mx-auto max-w-7xl px-6 py-28 cine:absolute cine:inset-y-0 cine:left-[7vw] cine:flex cine:max-w-none cine:items-center cine:p-0">
        <div className="max-w-xl">
          <p data-s7-t0 className="text-xs uppercase tracking-[0.25em] text-crema">Our story</p>
          <h2 data-s7-t1 className="mt-3 font-display text-4xl leading-tight sm:text-5xl cine:text-6xl">
            Indian coffee deserves better than a footnote.
          </h2>
          <p data-s7-t2 className="mt-6 leading-relaxed text-latte cine:text-lg">
            India grows some of the world&apos;s only shade-grown, rain-fed coffee,
            under canopies of pepper, cardamom and silver oak. We buy directly
            from estates and co-operatives, roast in small batches, and ship
            within 48 hours so every bag arrives at its peak.
          </p>
          <div className="mt-10 grid gap-5 sm:grid-cols-3">
            {PRINCIPLES.map((f) => (
              <div key={f.t} data-s7-p>
                <f.i className="text-crema" size={22} />
                <p className="mt-3 font-medium">{f.t}</p>
                <p className="mt-1 text-sm text-latte">{f.d}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function storyTimeline({ tl, q, W }: SceneCtx) {
  const scene = q('[data-scene="7"]');
  tl.fromTo(scene, { autoAlpha: 0 }, { autoAlpha: 1, duration: 2, ease: "none" }, 77.8)
    // a slow dolly through the room: near things slide past faster than far ones
    .fromTo(q("[data-s7-far]"), { x: () => W() * 0.04, scale: 1.05 }, { x: () => -W() * 0.04, scale: 1.12, duration: 13, ease: "none" }, 77.8)
    .fromTo(q("[data-s7-mid]"), { x: () => W() * 0.1, scale: 1 }, { x: () => -W() * 0.1, scale: 1.14, duration: 13, ease: "none" }, 77.8)
    .fromTo(q("[data-s7-near]"), { x: () => W() * 0.3, y: 80, scale: 0.9 }, { x: () => -W() * 0.12, y: 0, scale: 1.25, duration: 13, ease: "power1.in" }, 77.8)
    .fromTo(q("[data-s7-sun]"), { opacity: 0.4 }, { opacity: 1, duration: 8, ease: "none" }, 79);

  staggerFromTo(tl, q("[data-s7-p]"), { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 1.2, ease: "power3.out" }, 83, 0.6);
  tl.fromTo(q("[data-s7-t0]"), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 1, ease: "power3.out" }, 79.6)
    .fromTo(q("[data-s7-t1]"), { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 1.6, ease: "power3.out" }, 80)
    .fromTo(q("[data-s7-t2]"), { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 1.6, ease: "power3.out" }, 81.4)
    .to(q("[data-s7-t0], [data-s7-t1], [data-s7-t2], [data-s7-p]"), { autoAlpha: 0, y: -30, duration: 1.2, stagger: 0.08, ease: "power2.in" }, 87.6)
    .to(scene, { autoAlpha: 0, duration: 1.8, ease: "none" }, 89.4);
}
