"use client";

import Link from "next/link";
import { ArrowRight, Mountain } from "lucide-react";
import { REGIONS, type RegionId } from "@/lib/products";
import { INDIA_PATH, MAP_H, MAP_W, REGION_POINT, ROUTE, ROUTE_SEGMENTS, ROUTE_ZOOM, project } from "../geo";
import { LANDSCAPES, Landscape } from "../Landscape";
import { staggerFromTo, type SceneCtx } from "../types";

const byId = Object.fromEntries(REGIONS.map((r) => [r.id, r])) as Record<RegionId, (typeof REGIONS)[number]>;

/** Faint latitude / longitude lines for the map. */
const GRATICULE = (() => {
  let d = "";
  for (let lat = 10; lat <= 35; lat += 5) {
    const [x1, y] = project(lat, 66);
    const [x2] = project(lat, 99);
    d += `M${x1},${y} L${x2},${y} `;
  }
  for (let lon = 70; lon <= 95; lon += 5) {
    const [x, y1] = project(38, lon);
    const [, y2] = project(6, lon);
    d += `M${x},${y1} L${x},${y2} `;
  }
  return d;
})();

/**
 * The stylised map of India with the six regions. Used full screen for the aerial
 * flight and, small, framed on the shop wall. No SVG filters: it is redrawn while
 * the camera moves, so glows are plain gradients.
 */
export function MapSvg({ id, className, route = true }: { id: string; className?: string; route?: boolean }) {
  return (
    <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} className={`overflow-visible ${className ?? ""}`} role="img" aria-label="Map of India showing Aurevino's six coffee-growing regions">
      <defs>
        <radialGradient id={`${id}-land`} cx="0.45" cy="0.7" r="0.8">
          <stop offset="0" stopColor="#3a2a1c" stopOpacity="0.9" />
          <stop offset="1" stopColor="#1d1712" stopOpacity="0.8" />
        </radialGradient>
        {ROUTE.map((rid) => (
          <radialGradient key={rid} id={`${id}-glow-${rid}`}>
            <stop offset="0" stopColor={byId[rid].color} stopOpacity="0.9" />
            <stop offset="0.45" stopColor={byId[rid].color} stopOpacity="0.35" />
            <stop offset="1" stopColor={byId[rid].color} stopOpacity="0" />
          </radialGradient>
        ))}
      </defs>
      <path d={GRATICULE} stroke="#f4ead8" strokeOpacity="0.07" strokeWidth="1" fill="none" vectorEffect="non-scaling-stroke" />
      <path d={INDIA_PATH} fill={`url(#${id}-land)`} />
      <path data-s3-outline-glow d={INDIA_PATH} fill="none" stroke="#e8b06a" strokeOpacity="0.14" strokeWidth="9" strokeLinejoin="round" />
      <path data-s3-outline d={INDIA_PATH} pathLength={1} strokeDasharray="1 1" fill="none" stroke="#e8b06a" strokeOpacity="0.8" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
      {route && ROUTE_SEGMENTS.map((d, i) => (
        <path key={i} data-s3-seg d={d} pathLength={1} strokeDasharray="1 1" fill="none" stroke="#e8b06a" strokeWidth="2" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      ))}
      {ROUTE.map((rid) => {
        const [x, y] = REGION_POINT[rid];
        return (
          <g key={rid} data-s3-pin={rid} transform={`translate(${x} ${y})`}>
            <circle data-s3-pulse r="26" fill={`url(#${id}-glow-${rid})`} />
            <circle r="6.5" fill="none" stroke="#f4ead8" strokeOpacity="0.6" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            <circle r="3.2" fill="#e8b06a" />
          </g>
        );
      })}
    </svg>
  );
}

/** SCENE 03 · 25–40%: an aerial flight across a stylised India, one region at a time. */
export function Regions() {
  return (
    <section
      id="regions"
      data-scene="3"
      aria-label="Six regions, six different identities"
      className="relative scroll-mt-24 overflow-hidden bg-espresso py-20 cine:absolute cine:inset-0 cine:py-0"
    >
      {/* one atmosphere per region, cross-faded as the camera arrives */}
      <div className="absolute inset-0 opacity-40 cine:opacity-100">
        {ROUTE.map((id, i) => (
          <div key={id} data-s3-env={id} className={`absolute inset-0 ${i === 0 ? "" : "hidden cine:block"}`}>
            <Landscape id={`r-${id}`} preset={LANDSCAPES[id]} />
          </div>
        ))}
        <div data-s3-shade className="absolute inset-0 bg-espresso/60" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(20,16,13,0.9)_0%,rgba(20,16,13,0.5)_38%,rgba(20,16,13,0)_62%)]" />
      </div>

      <div data-s3-stage className="relative mx-auto mb-12 w-full max-w-sm px-6 cine:absolute cine:inset-0 cine:mb-0 cine:max-w-none cine:px-0 cine:[perspective:1800px]">
        <div data-s3-tilt className="cine:absolute cine:inset-0 cine:origin-[60%_55%] cine:[transform-style:preserve-3d]">
          <div
            data-s3-cam
            className="relative aspect-[880/960] w-full cine:absolute cine:left-0 cine:top-0 cine:aspect-auto cine:origin-top-left"
          >
            <MapSvg id="m-static" className="h-full w-full cine:h-[960px] cine:w-[880px]" />
          </div>
        </div>
      </div>

      <div className="relative mx-auto max-w-7xl px-6 cine:absolute cine:inset-y-0 cine:left-[7vw] cine:flex cine:max-w-none cine:items-center cine:px-0">
        <div data-s3-panels className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 cine:grid-cols-1 cine:gap-0 cine:*:col-start-1 cine:*:row-start-1">
          {ROUTE.map((id, i) => {
            const r = byId[id];
            return (
              <article
                key={id}
                data-s3-panel={id}
                className="rounded-3xl border border-cream/10 bg-roast/85 p-7 backdrop-blur cine:w-[min(30rem,36vw)] cine:rounded-none cine:border-0 cine:bg-transparent cine:p-0 cine:backdrop-blur-none"
              >
                <p className="font-display text-sm text-crema">
                  {String(i + 1).padStart(2, "0")} <span className="text-latte">/ 06</span>
                </p>
                <p className="mt-4 text-xs uppercase tracking-[0.25em] text-latte">{r.state}</p>
                <h3 className="mt-2 font-display text-4xl cine:text-7xl">{r.name}</h3>
                <p className="mt-4 inline-flex items-center gap-2 text-sm text-crema">
                  <Mountain size={15} /> {r.altitude}
                </p>
                <p className="mt-4 max-w-md leading-relaxed text-latte cine:text-lg">{r.blurb}</p>
                <Link
                  href={`/shop?region=${r.id}`}
                  className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-crema transition-all hover:gap-3"
                >
                  Shop {r.name} <ArrowRight size={15} />
                </Link>
              </article>
            );
          })}
        </div>
      </div>

      <nav
        data-s3-chips
        aria-label="All regions"
        className="absolute inset-x-0 bottom-[7vh] hidden justify-center cine:flex"
      >
        <ul className="flex flex-wrap justify-center gap-3 px-6">
          {REGIONS.map((r) => (
            <li key={r.id}>
              <Link
                href={`/shop?region=${r.id}`}
                className="inline-flex items-center gap-2 rounded-full border border-cream/20 bg-espresso/60 px-4 py-2 text-sm backdrop-blur transition-colors hover:border-crema hover:text-crema"
              >
                <span className="h-2 w-2 rounded-full" style={{ background: r.color }} />
                {r.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  );
}

/* ---------- camera ---------- */

const overviewScale = (H: number) => (H * 0.84) / MAP_H;

/** Screen position of the first region when the map is at its overview framing. */
export function firstRegionOnScreen(W: number, H: number) {
  const s = overviewScale(H);
  const [px, py] = REGION_POINT[ROUTE[0]];
  return { x: W * 0.62 - (MAP_W / 2) * s + px * s, y: H * 0.52 - (MAP_H / 2) * s + py * s };
}

export function regionsTimeline({ tl, q, W, H }: SceneCtx) {
  const cam = q("[data-s3-cam]");
  const tilt = q("[data-s3-tilt]");
  const overview = {
    scale: () => overviewScale(H()),
    x: () => W() * 0.62 - (MAP_W / 2) * overviewScale(H()),
    y: () => H() * 0.52 - (MAP_H / 2) * overviewScale(H()),
  };
  const at = (id: RegionId) => {
    const [px, py] = REGION_POINT[id];
    const s = () => overviewScale(H()) * ROUTE_ZOOM[id];
    return { scale: s, x: () => W() * 0.66 - px * s(), y: () => H() * 0.5 - py * s() };
  };

  const scene = q('[data-scene="3"]');
  tl.fromTo(scene, { autoAlpha: 0 }, { autoAlpha: 1, duration: 2.2, ease: "none" }, 24.6)
    .fromTo(cam, { ...overview, scale: () => overviewScale(H()) * 0.7, opacity: 0.2 },
      { ...overview, opacity: 1, duration: 3, ease: "power2.out" }, 24.8)
    .fromTo(q("[data-s3-outline]"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 3.2, ease: "power1.inOut" }, 25.2)
    .fromTo(q("[data-s3-outline-glow]"), { opacity: 0 }, { opacity: 1, duration: 2, ease: "none" }, 26.4)
    .fromTo(q("[data-s3-seg]"), { strokeDashoffset: 1 }, { strokeDashoffset: 1, duration: 0.01 }, 25);
  staggerFromTo(tl, q("[data-s3-pin]"), { opacity: 0, scale: 0.2, transformOrigin: "50% 50%" },
    { opacity: 1, scale: 1, duration: 1.4, ease: "back.out(2)" }, 27.2, 0.25);

  // flight: tilt the map into a 3D aerial view, then fly from stop to stop
  tl.fromTo(tilt, { rotationX: 0 }, { rotationX: 34, duration: 1.6, ease: "power2.inOut" }, 28.3);
  const panels = q("[data-s3-panel]");
  const envs = q("[data-s3-env]");
  const segs = q("[data-s3-seg]");
  tl.set(envs.slice(1), { autoAlpha: 0 }, 24.5);

  const STEP = 1.75;
  ROUTE.forEach((id, i) => {
    const arrive = 29.6 + i * STEP;
    tl.to(cam, { ...at(id), duration: 1.0, ease: "power2.inOut" }, arrive - 1.0);
    if (i > 0) {
      tl.to(segs[i - 1], { strokeDashoffset: 0, duration: 0.95, ease: "power1.inOut" }, arrive - 1.0)
        .to(envs[i], { autoAlpha: 1, duration: 1, ease: "none" }, arrive - 1)
        .to(envs[i - 1], { autoAlpha: 0, duration: 0.6, ease: "none" }, arrive - 0.3);
    }
    tl.fromTo(q(`[data-s3-pin="${id}"] [data-s3-pulse]`), { scale: 1, transformOrigin: "50% 50%" },
      { scale: 2.2, opacity: 0.8, duration: 0.6, ease: "power2.out" }, arrive - 0.3)
      .to(q(`[data-s3-pin="${id}"] [data-s3-pulse]`), { scale: 1, opacity: 0.45, duration: 0.6 }, arrive + 0.9)
      .fromTo(panels[i], { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power3.out" }, arrive - 0.35);
    if (i < ROUTE.length - 1) {
      tl.to(panels[i], { autoAlpha: 0, y: -30, duration: 0.35, ease: "power2.in" }, arrive + STEP - 0.72);
    }
  });

  // end of the flight: pull back to see every region, then leave the map
  const end = 29.6 + 5 * STEP + 0.6; // ≈ 38.95
  tl.to(panels[panels.length - 1], { autoAlpha: 0, y: -30, duration: 0.45, ease: "power2.in" }, end - 0.4)
    .to(tilt, { rotationX: 0, duration: 1.2, ease: "power2.inOut" }, end - 0.3)
    .to(cam, { ...overview, duration: 1.2, ease: "power2.inOut" }, end - 0.3)
    .fromTo(q("[data-s3-chips]"), { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power3.out" }, end + 0.4)
    .to(q("[data-s3-chips]"), { autoAlpha: 0, y: 20, duration: 0.5 }, end + 1.5)
    .to(cam, { scale: () => overviewScale(H()) * 0.55, x: () => W() * 0.5 - (MAP_W / 2) * overviewScale(H()) * 0.55,
      y: () => H() * 0.5 - (MAP_H / 2) * overviewScale(H()) * 0.55, opacity: 0, duration: 1.8, ease: "power2.in" }, end + 1.3)
    .to(scene, { autoAlpha: 0, duration: 1.6, ease: "none" }, end + 1.9);
}
