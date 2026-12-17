"use client";

import { ArrowRight, Coffee } from "lucide-react";
import { MagneticButton } from "@/components/MagneticButton";
import { Bean } from "../Defs";
import { CeramicCup } from "../CeramicCup";
import type { SceneCtx } from "../types";

/** SCENE 08 · 90–100%: the final cup on the table, and an invitation. */
export function Finale() {
  return (
    <section
      data-scene="8"
      aria-label="Your next favourite cup starts here"
      className="relative flex min-h-[100svh] flex-col items-center overflow-hidden bg-espresso cine:absolute cine:inset-0 cine:min-h-0"
    >
      <div data-s8-cam className="absolute inset-0" aria-hidden>
        {/* soft café bokeh behind the table */}
        <div className="absolute inset-x-0 top-0 h-[72%] bg-[radial-gradient(circle_at_20%_40%,rgba(232,176,106,0.22),transparent_18%),radial-gradient(circle_at_75%_30%,rgba(232,176,106,0.18),transparent_16%),radial-gradient(circle_at_55%_55%,rgba(255,214,150,0.12),transparent_22%),linear-gradient(180deg,#120c08,#24160d)]" />
        {/* the table top, in perspective */}
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full">
          <defs>
            <linearGradient id="fn-wood" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#6b4426" />
              <stop offset="0.5" stopColor="#4a2c16" />
              <stop offset="1" stopColor="#1e1109" />
            </linearGradient>
          </defs>
          <path d="M-200 560 L1800 560 L1800 900 L-200 900 Z" fill="url(#fn-wood)" />
          {Array.from({ length: 14 }, (_, i) => (
            <path
              key={i}
              d={`M-200 ${580 + i * 24 + i * i * 1.4} C 300 ${570 + i * 24 + i * i * 1.4}, 900 ${600 + i * 24 + i * i * 1.4}, 1800 ${585 + i * 24 + i * i * 1.4}`}
              stroke="#1a0d06"
              strokeOpacity={0.18 + (i % 3) * 0.06}
              strokeWidth={1 + (i % 4) * 0.6}
              fill="none"
            />
          ))}
          <path d="M-200 560 L1800 560" stroke="#a87444" strokeOpacity="0.5" strokeWidth="2" />
        </svg>
        <div className="absolute bottom-[6vh] left-1/2 w-[min(62vw,360px)] -translate-x-1/2 cine:w-[min(27vw,400px)]">
          <CeramicCup id="s8cup" className="w-full" />
          <div data-s8-bean className="absolute bottom-[6%] right-[-14%]">
            <Bean size={44} style={{ transform: "rotate(-30deg)" }} />
          </div>
        </div>
      </div>
      <div data-s8-gold className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_70%,rgba(255,196,110,0.3),transparent_55%)] mix-blend-screen" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-2/3 bg-gradient-to-b from-espresso/90 via-espresso/50 to-transparent" />

      <div className="relative z-10 mt-[14vh] flex flex-col items-center px-6 text-center cine:mt-[12vh]">
        <div data-s8-logo className="flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-caramel text-espresso">
            <Coffee size={22} />
          </span>
          <span className="font-display text-3xl font-semibold tracking-tight">
            Aure<span className="text-crema">vino</span>
          </span>
        </div>
        <h2 data-s8-t1 className="mt-8 max-w-3xl font-display text-4xl leading-[1.05] sm:text-6xl cine:text-7xl">
          Your next favourite cup <span className="text-gradient">starts here.</span>
        </h2>
        <p data-s8-t2 className="mt-5 max-w-md text-lg text-latte">
          Discover India&apos;s finest coffee, one origin at a time.
        </p>
        <div data-s8-cta className="mt-8 flex flex-wrap justify-center gap-4">
          <MagneticButton href="/#collection" variant="ghost">
            Explore our collection
          </MagneticButton>
          <MagneticButton href="/shop">
            Shop coffee <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
          </MagneticButton>
        </div>
      </div>
    </section>
  );
}

export function finaleTimeline({ tl, q, H }: SceneCtx) {
  const scene = q('[data-scene="8"]');
  tl.fromTo(scene, { autoAlpha: 0 }, { autoAlpha: 1, duration: 2, ease: "none" }, 89.2)
    .fromTo(q("[data-s8-cam]"), { scale: 1.18, transformOrigin: "50% 85%" }, { scale: 1.02, duration: 3, ease: "power2.out" }, 89.2)
    .to(q("[data-s8-cam]"), { scale: 1.12, duration: 7.6, ease: "sine.inOut" }, 92.2)
    .fromTo(q("[data-s8-gold]"), { opacity: 0 }, { opacity: 1, duration: 5, ease: "none" }, 91)
    // a single bean drops beside the cup and settles
    .fromTo(q("[data-s8-bean]"), { y: () => -H() * 0.7, rotation: -260, autoAlpha: 0 },
      { y: 0, rotation: 0, autoAlpha: 1, duration: 2.6, ease: "bounce.out" }, 91.6)
    .fromTo(q("[data-s8-logo]"), { autoAlpha: 0, y: 24, scale: 0.92 }, { autoAlpha: 1, y: 0, scale: 1, duration: 1.4, ease: "power3.out" }, 93.6)
    .fromTo(q("[data-s8-t1]"), { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 1.6, ease: "power3.out" }, 94.4)
    .fromTo(q("[data-s8-t2]"), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1.2, ease: "power3.out" }, 95.6)
    .fromTo(q("[data-s8-cta]"), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1.2, ease: "power3.out" }, 96.4);
}
