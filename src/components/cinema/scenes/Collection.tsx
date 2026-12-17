"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CoffeeBag } from "@/components/CoffeeBag";
import { ProductCard } from "@/components/ProductCard";
import { formatINR, getRegion, type Product } from "@/lib/products";
import { AddToCart } from "../AddToCart";
import { CeramicCup } from "../CeramicCup";
import { staggerFromTo, type SceneCtx } from "../types";

// keep these in step with the CSS widths used for the row below
const spacing = (W: number) => Math.min(W * 0.2, 300);
const itemW = (W: number) => Math.min(W * 0.15, 230);
const FOCUS_X = 0.68;

/** SCENE 06 · 65–78%: the four featured coffees on a lit display, one at a time. */
export function Collection({ picks }: { picks: Product[] }) {
  return (
    <section
      id="collection"
      data-scene="6"
      aria-label="The Aurevino collection"
      className="relative scroll-mt-24 overflow-hidden bg-roast py-24 cine:absolute cine:inset-0 cine:bg-espresso cine:py-0"
    >
      {/* display wall */}
      <div data-s6-wall className="absolute inset-0 hidden cine:block" aria-hidden>
        <div className="absolute -inset-x-[10%] inset-y-0 bg-[repeating-linear-gradient(90deg,#1d130c_0_58px,#24180f_58px_62px,#1a110b_62px_120px)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_40%_60%_at_68%_45%,rgba(255,206,140,0.28),transparent_70%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(13,9,7,0.7)_0%,transparent_30%,transparent_70%,rgba(13,9,7,0.9)_100%)]" />
      </div>
      <div className="pointer-events-none absolute left-[68%] top-0 hidden h-[70%] w-[40vw] -translate-x-1/2 bg-[linear-gradient(180deg,rgba(255,220,170,0.22),transparent)] [clip-path:polygon(44%_0,56%_0,100%_100%,0_100%)] cine:block" />

      {/* desktop: a moving shelf of bags */}
      <div data-s6-row className="absolute left-0 top-[18vh] hidden h-[64vh] cine:block" style={{ width: `calc(${picks.length} * min(20vw, 300px))` }}>
        <div className="absolute inset-x-[-40vw] bottom-[6vh] h-4 rounded-sm bg-[linear-gradient(180deg,#8a5a34,#3a2414)] shadow-[0_30px_60px_rgba(0,0,0,0.6)]" />
        {picks.map((p, i) => (
          <div
            key={p.slug}
            data-s6-item
            className="absolute bottom-[calc(6vh+1rem)] [perspective:1000px]"
            style={{ left: `calc(${i} * min(20vw, 300px))`, width: "min(15vw, 230px)" }}
          >
            <Link href={`/product/${p.slug}`} tabIndex={-1} aria-hidden className="block">
              <div data-tilt className="[transform-style:preserve-3d]">
                <CoffeeBag product={p} className="w-full drop-shadow-[0_30px_40px_rgba(0,0,0,0.7)]" />
              </div>
            </Link>
          </div>
        ))}
      </div>

      <div data-s6-cup className="absolute bottom-[4vh] right-[3vw] hidden w-[min(16vw,240px)] cine:block">
        <CeramicCup id="s6cup" className="w-full" />
      </div>

      {/* desktop: details for the product in focus */}
      <div className="absolute inset-y-0 left-[7vw] hidden items-center cine:flex">
        <div className="w-[min(30rem,36vw)]">
          <p data-s6-label className="text-xs uppercase tracking-[0.25em] text-crema">The Aurevino collection</p>
          <div className="mt-8 grid *:col-start-1 *:row-start-1">
            {picks.map((p, i) => {
              const region = getRegion(p.region);
              return (
                <article key={p.slug} data-s6-info aria-label={p.name}>
                  <p className="font-display text-sm text-crema">
                    {String(i + 1).padStart(2, "0")} <span className="text-latte">/ {String(picks.length).padStart(2, "0")}</span>
                  </p>
                  <p className="mt-4 text-xs uppercase tracking-[0.2em] text-latte">{region.name} · {p.type}</p>
                  <h3 className="mt-2 font-display text-5xl leading-[1.05]">{p.name}</h3>
                  <p className="mt-3 text-sm text-crema">{p.notes.join(" · ")}</p>
                  <p className="mt-4 leading-relaxed text-latte">{p.description}</p>
                  <p className="mt-6 text-2xl font-semibold">
                    <span className="text-sm font-normal text-latte">from </span>{formatINR(p.basePrice)}
                  </p>
                  <div className="mt-6 flex flex-wrap items-center gap-4">
                    <AddToCart product={p} />
                    <Link href={`/product/${p.slug}`} className="inline-flex items-center gap-1.5 rounded-full border border-cream/25 px-6 py-3 text-sm font-semibold transition-colors hover:border-crema hover:text-crema">
                      View product <ArrowRight size={15} />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
          <Link data-s6-all href="/shop" className="mt-10 inline-flex items-center gap-1.5 text-sm text-crema transition-all hover:gap-3">
            See all coffees <ArrowRight size={15} />
          </Link>
        </div>
      </div>

      <div className="absolute bottom-[5vh] left-[68%] hidden -translate-x-1/2 gap-2 cine:flex" aria-hidden>
        {picks.map((p) => <span key={p.slug} data-s6-dot className="h-1.5 w-6 rounded-full bg-cream/25" />)}
      </div>

      {/* mobile and reduced motion: the same products as a simple grid */}
      <div className="relative mx-auto max-w-7xl px-6 cine:hidden">
        <p className="text-xs uppercase tracking-[0.25em] text-crema">Customer favourites</p>
        <h2 className="mt-3 font-display text-4xl sm:text-5xl">The Aurevino collection</h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {picks.map((p) => (
            <div key={p.slug}>
              <ProductCard product={p} />
              <AddToCart product={p} className="mt-3 w-full justify-center" />
            </div>
          ))}
        </div>
        <Link href="/shop" className="mt-8 inline-flex items-center gap-1.5 text-sm text-crema">
          See all coffees <ArrowRight size={15} />
        </Link>
      </div>
    </section>
  );
}

export function collectionTimeline({ tl, q, W, H }: SceneCtx) {
  const scene = q('[data-scene="6"]');
  const items = q("[data-s6-item]");
  const infos = q("[data-s6-info]");
  const dots = q("[data-s6-dot]");
  const n = items.length;
  if (!n) {
    tl.fromTo(scene, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1 }, 65).to(scene, { autoAlpha: 0, duration: 1 }, 77);
    return;
  }
  const row = q("[data-s6-row]");
  const rowX = (k: number) => () => W() * FOCUS_X - (k * spacing(W()) + itemW(W()) / 2);

  tl.fromTo(scene, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.8, ease: "none" }, 64.6)
    .fromTo(q("[data-s6-wall]"), { x: 0 }, { x: () => -W() * 0.06, duration: 13, ease: "none" }, 65)
    // the freshly brewed cup pulls back and settles to one side
    .fromTo(q("[data-s6-cup]"), { x: () => -W() * 0.38, y: () => -H() * 0.3, scale: 3.2 },
      { x: 0, y: 0, scale: 1, duration: 3.4, ease: "power2.inOut" }, 64.8)
    .fromTo(row, { x: () => W() * 0.4 }, { x: rowX(0), duration: 3.4, ease: "power2.out" }, 65.4)
    .fromTo(q("[data-s6-label], [data-s6-all]"), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 1, ease: "power3.out" }, 66.6);

  staggerFromTo(tl, items, { autoAlpha: 0, y: 120, rotationY: -60 },
    { autoAlpha: 1, y: 0, rotationY: 0, duration: 1.4, ease: "power3.out" }, 65.8, 0.45);

  const START = 69.4; // first product fully in focus
  const STEP = (76.8 - START) / Math.max(1, n - 1 + 0.6);
  for (let k = 0; k < n; k++) {
    const t = START + k * STEP;
    // the first focus move waits for every bag to finish entering
    const moveAt = k === 0 ? 68.7 : t - STEP * 0.5;
    const moveFor = k === 0 ? 0.7 : STEP * 0.55;
    if (k > 0) tl.to(row, { x: rowX(k), duration: moveFor, ease: "power2.inOut" }, moveAt);
    items.forEach((el, i) => {
      const active = i === k;
      tl.to(el, {
        scale: active ? 1.28 : 0.78,
        // only the neighbours stay in view, so nothing sits behind the details panel
        opacity: active ? 1 : Math.abs(i - k) === 1 ? 0.4 : 0,
        rotationY: active ? -10 : i < k ? 28 : -28,
        z: active ? 80 : -120,
        duration: moveFor,
        ease: "power2.inOut",
      }, moveAt);
    });
    tl.fromTo(infos[k], { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: STEP * 0.4, ease: "power3.out" }, t - STEP * 0.15)
      .to(dots[k], { backgroundColor: "#e8b06a", scaleX: 1.6, duration: STEP * 0.3 }, t - STEP * 0.2);
    if (k < n - 1) {
      tl.to(infos[k], { autoAlpha: 0, y: -24, duration: STEP * 0.25, ease: "power2.in" }, t + STEP * 0.45)
        .to(dots[k], { backgroundColor: "rgba(244,234,216,0.25)", scaleX: 1, duration: STEP * 0.3 }, t + STEP * 0.5);
    }
  }

  tl.to(infos[n - 1], { autoAlpha: 0, y: -24, duration: 0.8, ease: "power2.in" }, 77.4)
    .to(q("[data-s6-label], [data-s6-all]"), { autoAlpha: 0, duration: 0.8 }, 77.4)
    .to(row, { scale: 0.85, y: () => H() * 0.05, duration: 2, ease: "power2.in" }, 77.6)
    .to(scene, { autoAlpha: 0, duration: 1.6, ease: "none" }, 78.2);
}
