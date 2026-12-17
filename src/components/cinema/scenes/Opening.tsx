"use client";

import { ArrowRight, MapPin } from "lucide-react";
import { CoffeeBag } from "@/components/CoffeeBag";
import { MagneticButton } from "@/components/MagneticButton";
import type { Product } from "@/lib/products";
import { LANDSCAPES, Landscape } from "../Landscape";
import type { SceneCtx } from "../types";

/** SCENE 01 · 0–12%: the estate at dawn, the hero package and the existing hero copy. */
export function Opening({ hero }: { hero: Product | null }) {
  return (
    <section
      data-scene="1"
      aria-label="Coffee, straight from India's hills"
      className="relative min-h-[100svh] overflow-hidden cine:absolute cine:inset-0 cine:min-h-0"
    >
      <div data-s1-land className="absolute inset-0">
        <div data-intro-land className="absolute inset-0">
          <Landscape id="estate" preset={LANDSCAPES.estate} />
        </div>
      </div>
      {/* legibility: darken behind the copy, and into the bottom */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(20,16,13,0.92)_0%,rgba(20,16,13,0.55)_42%,rgba(20,16,13,0)_70%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-espresso/80 to-transparent" />

      <div className="relative mx-auto grid min-h-[100svh] max-w-7xl items-center gap-10 px-6 pb-16 pt-28 md:grid-cols-2 cine:static cine:block cine:min-h-0 cine:max-w-none cine:p-0">
        <div
          data-s1-text
          className="relative z-10 cine:absolute cine:left-[7vw] cine:top-1/2 cine:w-[min(40rem,44vw)] cine:-translate-y-1/2"
        >
          <p data-intro className="mb-6 inline-flex items-center gap-2 rounded-full border border-cream/15 bg-espresso/30 px-4 py-1.5 text-xs uppercase tracking-[0.2em] text-latte backdrop-blur-sm">
            <MapPin size={13} className="text-crema" /> Six regions · One country
          </p>
          <h1 className="font-display text-5xl font-medium leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
            <span data-intro className="block">Coffee, straight</span>
            <span data-intro className="text-gradient block">from India&apos;s hills.</span>
          </h1>
          <p data-intro className="mt-7 max-w-md text-lg leading-relaxed text-latte">
            Single-origin beans from Coorg to Nagaland. Roasted in small batches
            and shipped fresh to your door.
          </p>
          <div data-intro className="mt-9 flex flex-wrap gap-4">
            <MagneticButton href="/shop">
              Shop coffee <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </MagneticButton>
            <MagneticButton href="/#regions" variant="ghost">
              Explore regions
            </MagneticButton>
          </div>
        </div>

        <div
          data-s1-bag
          className="relative mx-auto w-full max-w-xs [perspective:1200px] cine:absolute cine:left-[66%] cine:top-1/2 cine:mx-0 cine:w-[min(25vw,22rem)] cine:max-w-none cine:-translate-x-1/2 cine:-translate-y-1/2"
        >
          <div data-intro-bag className="[transform-style:preserve-3d]">
            <div data-tilt className="[transform-style:preserve-3d]">
              {hero && (
                <CoffeeBag product={hero} className="w-full drop-shadow-[0_50px_60px_rgba(0,0,0,0.65)]" />
              )}
            </div>
          </div>
          {/* soft contact light under the bag */}
          <div className="absolute -bottom-10 left-1/2 h-10 w-3/4 -translate-x-1/2 rounded-full bg-black/50 blur-2xl" />
        </div>
      </div>

      {/* the opening starts in darkness */}
      <div data-s1-dark className="pointer-events-none absolute inset-0 bg-espresso opacity-0" />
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
