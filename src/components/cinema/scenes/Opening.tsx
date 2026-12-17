"use client";

import { ArrowRight, MapPin } from "lucide-react";
import { MagneticButton } from "@/components/MagneticButton";
import type { Product } from "@/lib/products";
import { HeroStage } from "../world/Hero";
import type { SceneCtx } from "../types";

/** SCENE 01 (phones and reduced motion): the hero cup as a still composition. */
export function Opening({ hero }: { hero: Product | null }) {
  void hero;
  return (
    <section
      data-scene="1"
      aria-label="Coffee, straight from India's hills"
      className="relative overflow-hidden bg-[#e9d3b0] pt-28"
    >
      <div className="relative z-10 mx-auto max-w-7xl px-6">
        <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-espresso/15 bg-cream/60 px-4 py-1.5 text-xs uppercase tracking-[0.2em] text-roast">
          <MapPin size={13} className="text-caramel" /> Six regions · One country
        </p>
        <h1 className="font-display text-5xl font-medium leading-[1.02] tracking-tight text-espresso sm:text-6xl">
          Coffee, straight <span className="block text-[#8a4f22]">from India&apos;s hills.</span>
        </h1>
        <p className="mt-6 max-w-md text-lg leading-relaxed text-roast/80">
          Single-origin beans from Coorg to Nagaland. Roasted in small batches
          and shipped fresh to your door.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <MagneticButton href="/shop">
            Shop coffee <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
          </MagneticButton>
          <MagneticButton href="/#regions" variant="dark">
            Explore regions
          </MagneticButton>
        </div>
      </div>
      <div className="relative -mt-10 aspect-[4/3.4] w-full overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_24%)] sm:aspect-[16/9]">
        <HeroStage className="left-1/2 top-auto bottom-0 w-[170%] -translate-x-1/2 sm:w-[120%]" />
      </div>
      <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-espresso/70 to-transparent" />
    </section>
  );
}

export function openingTimeline({ tl, q, W }: SceneCtx) {
  const depth = (d: string) => q(`[data-s1-land] [data-depth="${d}"]`);
  // camera pushes forward through the plantation: near layers move most
  const move = { duration: 14, ease: "none" };
  tl.to(depth("sky"), { ...move, scale: 1.08 }, 0)
    .to(depth("sun"), { ...move, scale: 1.25, opacity: 0.6 }, 0)
    .to(depth("0"), { ...move, scale: 1.12, yPercent: 2 }, 0)
    .to(depth("1"), { ...move, scale: 1.25, yPercent: 5 }, 0)
    .to(depth("2"), { ...move, scale: 1.5, yPercent: 12, ease: "power1.in" }, 0)
    .to(depth("3"), { ...move, scale: 2.1, yPercent: 30, ease: "power1.in" }, 0)
    .to(depth("shafts"), { ...move, opacity: 0.2 }, 0)
    .to(depth("mist"), { ...move, scale: 1.6, opacity: 0 }, 0);

  // copy leaves first, lifting away
  tl.to(q("[data-s1-text]"), { y: -140, autoAlpha: 0, ease: "power2.in", duration: 5 }, 2.5);

  // the package drifts back and turns, then the camera dives into its surface
  const bag = q("[data-s1-bag]");
  tl.to(bag, { scale: 0.82, rotationY: -28, rotationZ: -4, y: 20, ease: "sine.inOut", duration: 4.5 }, 1.5)
    .to(bag, {
      x: () => W() * -0.16,
      scale: 9,
      rotationY: 0,
      rotationZ: 0,
      y: 0,
      ease: "power3.in",
      duration: 8,
    }, 6)
    .to(q('[data-scene="1"]'), { autoAlpha: 0, duration: 1.6, ease: "none" }, 13);
}

/** Load-in, played once in time (not scroll) when the page opens at the top. */
export function openingIntro(q: SceneCtx["q"], tl: gsap.core.Timeline) {
  tl.fromTo(q("[data-s1-dark]"), { opacity: 1 }, { opacity: 0, duration: 1.8, ease: "power2.inOut" }, 0)
    .fromTo(q("[data-intro-land]"), { scale: 1.12 }, { scale: 1, duration: 3, ease: "power3.out" }, 0)
    .fromTo(
      q("[data-intro-bag]"),
      { autoAlpha: 0, y: 80, scale: 0.7, rotationY: -70 },
      { autoAlpha: 1, y: 0, scale: 1, rotationY: 0, duration: 1.8, ease: "expo.out" },
      0.9,
    )
    ;
  q("[data-s1-text] [data-intro]").forEach((el, i) =>
    tl.fromTo(el, { autoAlpha: 0, y: 34 }, { autoAlpha: 1, y: 0, duration: 1.1, ease: "power3.out" }, 1.5 + i * 0.12),
  );
}
