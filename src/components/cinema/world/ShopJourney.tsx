"use client";

import Link from "next/link";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRight, Coffee, Leaf, MapPin, Mountain, Truck } from "lucide-react";
import { MagneticButton } from "@/components/MagneticButton";
import { scrollToY } from "@/components/SmoothScroll";
import { REGIONS, formatINR, getRegion, type Product, type RegionId } from "@/lib/products";
import { AddToCart } from "../AddToCart";
import { createBeanField } from "../beanField";
import { MAP_W, REGION_POINT, ROUTE, ROUTE_ZOOM } from "../geo";
import { BEANS, Branch } from "../scenes/Origin";
import { MapSvg } from "../scenes/Regions";
import { Bean } from "../Defs";
import { staggerFromTo, type Q } from "../types";
import { SPOTS, STATIONS, STATION_W, ShopWorld, WORLD_W, st } from "./Shop";
import { HeroStage, heroTimeline } from "./Hero";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export const CINE_QUERY = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";

const CHAPTERS: [number, string][] = [
  [0, "The cup"], [12.6, "Origin"], [20.4, "The map wall"], [39.6, "The roaster"],
  [50, "At the bar"], [64, "The shelf"], [76.4, "Window seats"], [88.6, "Your cup"],
];
const ANCHORS: Record<string, number> = { regions: 28.6, collection: 68.8, story: 81.2 };
const byId = Object.fromEntries(REGIONS.map((r) => [r.id, r])) as Record<RegionId, (typeof REGIONS)[number]>;
const PRINCIPLES = [
  { i: Leaf, t: "Shade-grown", d: "Biodiversity-friendly farms" },
  { i: MapPin, t: "Traceable", d: "Estate and altitude on every bag" },
  { i: Truck, t: "Pan-India", d: "Free shipping above ₹999" },
];

/**
 * "A Journey Through Indian Coffee", told inside one coffee shop. A single camera
 * (x, y, zoom) moves through one continuous interior; scroll scrubs one GSAP
 * timeline, so every move reverses exactly. Only one transform is written per
 * frame for the whole room, which keeps the motion smooth.
 */
export function ShopJourney({ hero, picks }: { hero: Product | null; picks: Product[] }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(CINE_QUERY, () => {
        const el = root.current!;
        const q = gsap.utils.selector(el) as Q;
        const world = q("[data-world]")[0];
        const stations = q("[data-station]");
        const W = () => window.innerWidth;
        const H = () => window.innerHeight;
        const k = () => Math.max(W() / 1600, H() / 900);

        /* ---------- camera ---------- */
        // the camera waits, unseen, inside the big jar: the hero dives into the coffee and lands there
        const cam = { x: SPOTS.heroJar.x, y: SPOTS.heroJar.y, z: 2.6 };
        let idle = 0;
        const apply = () => {
          const K = k() * cam.z;
          const tx = W() / 2 - cam.x * K;
          const ty = H() / 2 - cam.y * K;
          world.style.transform = `translate3d(${tx}px,${ty}px,0) scale(${K})`;
          // promote the room to its own layer only while it moves; at rest it re-rasters sharp
          if (world.style.willChange !== "transform") world.style.willChange = "transform";
          clearTimeout(idle);
          idle = window.setTimeout(() => (world.style.willChange = "auto"), 220);
          // draw only the stations in view
          const half = W() / 2 / K + 160;
          stations.forEach((s, i) => {
            const vis = (i + 1) * STATION_W > cam.x - half && i * STATION_W < cam.x + half;
            const v = vis ? "visible" : "hidden";
            if (s.style.visibility !== v) s.style.visibility = v;
          });
        };
        /** Camera aimed so world point (px, py) lands at screen fraction (sx, sy). */
        const aim = (px: number, py: number, z: number | (() => number), sx = 0.5, sy = 0.5) => {
          const zz = typeof z === "function" ? z : () => z;
          return {
            x: () => px - ((sx - 0.5) * W()) / (k() * zz()),
            y: () => py - ((sy - 0.5) * H()) / (k() * zz()),
            z: () => zz(),
          };
        };
        const move = (to: ReturnType<typeof aim>, at: number, dur: number, ease = "power2.inOut") =>
          tl.to(cam, { ...to, duration: dur, ease }, at);

        const field = createBeanField(canvas.current!, 18, [
          [0, 0], [0.13, 0], [0.14, 0.9], [0.195, 0.8], [0.205, 0], [1, 0],
        ]);
        const hudNum = q("[data-hud-num]")[0];
        const hudLabel = q("[data-hud-label]")[0];
        let chapter = -1;

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: true, invalidateOnRefresh: true },
          onUpdate() {
            apply();
            const t = tl.progress() * 100;
            field.setProgress(tl.progress());
            let c = 0;
            while (c < CHAPTERS.length - 1 && t >= CHAPTERS[c + 1][0]) c++;
            if (c !== chapter) {
              chapter = c;
              hudNum.textContent = String(c + 1).padStart(2, "0");
              hudLabel.textContent = CHAPTERS[c][1];
            }
          },
        });
        const show = (sel: string | Element | Element[], at: number, dur = 1.2, y = 40) =>
          tl.fromTo(sel, { autoAlpha: 0, y }, { autoAlpha: 1, y: 0, duration: dur, ease: "power3.out" }, at);
        const hide = (sel: string | Element | Element[], at: number, dur = 1, y = -30) =>
          tl.to(sel, { autoAlpha: 0, y, duration: dur, ease: "power2.in" }, at);

        /* ---------- 01 · the hero cup ---------- */
        tl.set(cam, { ...aim(SPOTS.heroJar.x, SPOTS.heroJar.y, 2.6) }, 0);
        heroTimeline(tl, q, W, H);
        // the shop's dark mood (vignette, text shade) arrives after the bright hero
        tl.fromTo(q("[data-h-vignette], [data-h-shade-left]"), { opacity: 0 }, { opacity: 1, duration: 1.4 }, 12.8);

        /* ---------- 02 · origin: inside the coffee, the beans ---------- */
        const macro = q("[data-i-macro]");
        tl.fromTo(macro, { autoAlpha: 0, scale: 1.35 }, { autoAlpha: 1, scale: 1, duration: 1.6, ease: "power2.out" }, 12.9);
        q("[data-i-bean]").forEach((b, i) => {
          const [, , , , r, dx, dy] = BEANS[i];
          tl.fromTo(b, { x: -dx * 0.6, y: -dy * 0.6, scale: 0.85, rotation: 0 },
            { x: dx, y: dy, scale: 1.25, rotation: r * 0.8, duration: 8.4, ease: "none" }, 12.2);
        });
        tl.fromTo(q("[data-i-branch-l]"), { x: -100 }, { x: 30, duration: 8.4 }, 12.2)
          .fromTo(q("[data-i-branch-r]"), { x: 100 }, { x: -30, duration: 8.4 }, 12.2);
        show(q("[data-h-o1]"), 13.6, 1.4, 60);
        hide(q("[data-h-o1]"), 16.4, 1, -50);
        show(q("[data-h-o2]"), 17, 1.4, 60);
        hide(q("[data-h-o2]"), 19.4, 0.9, -50);
        tl.to(macro, { autoAlpha: 0, scale: 0.75, duration: 1.4, ease: "power2.in" }, 19.6);

        /* ---------- 03 · the map on the wall, then into it ---------- */
        move(aim(st(2, 800), 400, 1.02), 20.4, 4);
        const mapZ = () => (0.86 * H()) / SPOTS.map.h / k();
        move({ x: () => SPOTS.map.x + SPOTS.map.w / 2, y: () => SPOTS.map.y + SPOTS.map.h / 2, z: mapZ }, 24.4, 2.6);

        // the full-screen map starts exactly over the framed one, so the hand-off is invisible
        const matched = () => {
          const K = (0.86 * H()) / SPOTS.map.h;
          return { scale: (SPOTS.map.w * K) / MAP_W, x: W() / 2 - (SPOTS.map.w / 2) * K, y: H() / 2 - (SPOTS.map.h / 2) * K };
        };
        const mcam = q("[data-i-mapcam]");
        const tilt = q("[data-i-maptilt]");
        const inset = q("[data-i-map]");
        tl.fromTo(mcam, { scale: () => matched().scale, x: () => matched().x, y: () => matched().y },
          { scale: () => matched().scale, x: () => matched().x, y: () => matched().y, duration: 0.01 }, 26.9)
          .fromTo(inset, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5 }, 26.9)
          .fromTo(q("[data-i-mapbg]"), { opacity: 0 }, { opacity: 1, duration: 1.2, ease: "power1.inOut" }, 27.3)
          .fromTo(q("[data-i-map] [data-s3-seg]"), { strokeDashoffset: 1 }, { strokeDashoffset: 1, duration: 0.01 }, 26.9)
          .fromTo(tilt, { rotationX: 0 }, { rotationX: 30, duration: 1.4, ease: "power2.inOut" }, 28);

        const panels = q("[data-h-region]");
        const segs = q("[data-i-map] [data-s3-seg]");
        const STEP = 1.55;
        ROUTE.forEach((id, i) => {
          const arrive = 29.4 + i * STEP;
          const [px, py] = REGION_POINT[id];
          const s = () => matched().scale * ROUTE_ZOOM[id] * 1.05;
          tl.to(mcam, { scale: s, x: () => W() * 0.66 - px * s(), y: () => H() * 0.5 - py * s(), duration: 1.05, ease: "power2.inOut" }, arrive - 1.05);
          if (i > 0) tl.to(segs[i - 1], { strokeDashoffset: 0, duration: 1, ease: "power1.inOut" }, arrive - 1.05);
          tl.fromTo(q(`[data-i-map] [data-s3-pin="${id}"] [data-s3-pulse]`), { scale: 1, transformOrigin: "50% 50%" },
            { scale: 2.2, duration: 0.6, ease: "power2.out" }, arrive - 0.3)
            .to(q(`[data-i-map] [data-s3-pin="${id}"] [data-s3-pulse]`), { scale: 1, duration: 0.5 }, arrive + 0.6);
          show(panels[i], arrive - 0.3, 0.5, 30);
          if (i < ROUTE.length - 1) hide(panels[i], arrive + STEP - 0.7, 0.32, -24);
        });
        const flightEnd = 29.4 + 5 * STEP + 0.7; // ≈ 37.85
        hide(panels[panels.length - 1], flightEnd - 0.3, 0.4, -24);
        tl.to(tilt, { rotationX: 0, duration: 1.1, ease: "power2.inOut" }, flightEnd)
          .to(mcam, { scale: () => matched().scale, x: () => matched().x, y: () => matched().y, duration: 1.1, ease: "power2.inOut" }, flightEnd)
          .to(q("[data-i-mapbg]"), { opacity: 0, duration: 0.8 }, flightEnd + 0.9)
          .to(q("[data-w-mapsegs]"), { opacity: 1, duration: 0.3 }, flightEnd + 1.3)
          .to(inset, { autoAlpha: 0, duration: 0.4 }, flightEnd + 1.6);
        show(q("[data-h-chips]"), flightEnd + 0.8, 0.6, 20);
        hide(q("[data-h-chips]"), flightEnd + 2.3, 0.5, 20);

        /* ---------- 04 · the roaster ---------- */
        move(aim(st(3, 760), 450, 1.05), 39.6, 3);
        move(aim(SPOTS.drum.x, SPOTS.drum.y, 1.5, 0.62, 0.5), 42.6, 7.4, "sine.inOut");
        roasterMotion(tl, q);
        q("[data-h-roast] [data-hidden-start]").forEach((e, i) => show(e, 42.2 + i * 0.5, 1.3, 40));
        hide(q("[data-h-roast] [data-hidden-start]"), 49.4, 0.9, -30);

        /* ---------- 05 · the bar ---------- */
        move(aim(st(4, 860), 470, 1.05), 50, 4);
        move(aim(st(4, 900), 480, 1.12), 54, 6.2, "sine.inOut");
        move(aim(SPOTS.cup.x, SPOTS.cup.y, 2.3, 0.62, 0.55), 60.2, 3.8, "power2.inOut");
        brewMotion(tl, q);
        show(q("[data-h-bar] > *"), 54.4, 1.4, 40);
        hide(q("[data-h-bar] > *"), 62.4, 0.9, -30);

        /* ---------- 06 · the retail shelf ---------- */
        move(aim(st(5, 800), 450, 1), 64, 3.4);
        const bags = q("[data-w-bag]");
        staggerFromTo(tl, bags, { autoAlpha: 0, y: -260 }, { autoAlpha: 1, y: 0, duration: 1.1, ease: "bounce.out" }, 64.4, 0.4);
        show(q("[data-h-shelf-label], [data-h-shelf-all], [data-h-dots]"), 66.6, 1, 20);
        const infos = q("[data-h-info]");
        const dots = q("[data-h-dot]");
        bags.forEach((_, n) => {
          const arrive = 68.8 + n * 2.05;
          const b = SPOTS.bags[n];
          const from = n === 0 ? 67.4 : arrive - 1.1;
          move(aim(b.x, b.y, 1.6, 0.66, 0.5), from, arrive - from);
          bags.forEach((bag, i) => {
            const on = i === n;
            // the bag in focus lifts toward you; the others step back into the shade
            tl.to(bag, { y: on ? -26 : 0, scale: on ? 1.1 : 1, opacity: on ? 1 : 0.35, duration: arrive - from, ease: "power2.inOut" }, from);
          });
          show(infos[n], arrive - 0.35, 0.5, 30);
          tl.to(dots[n], { backgroundColor: "#e8b06a", scaleX: 1.6, duration: 0.4 }, arrive - 0.4);
          if (n < bags.length - 1) {
            hide(infos[n], arrive + 1.05, 0.35, -24);
            tl.to(dots[n], { backgroundColor: "rgba(244,234,216,0.25)", scaleX: 1, duration: 0.4 }, arrive + 1.1);
          }
        });
        if (infos.length) hide(infos[infos.length - 1], 76.2, 0.6, -24);
        hide(q("[data-h-shelf-label], [data-h-shelf-all], [data-h-dots]"), 76.2, 0.6, 0);
        tl.to(bags, { y: 0, scale: 1, opacity: 1, duration: 1 }, 76.4);

        /* ---------- 07 · window seats ---------- */
        move(aim(st(6, 620), 430, 1.05), 76.4, 4);
        move(aim(st(6, 820), 440, 1.15), 80.4, 8.2, "sine.inOut");
        show(q("[data-h-story-0]"), 79.8, 1, 20);
        show(q("[data-h-story-1]"), 80.2, 1.5, 50);
        show(q("[data-h-story-2]"), 81.6, 1.5, 30);
        q("[data-h-p]").forEach((p, i) => show([p], 83 + i * 0.6, 1.1, 30));
        hide(q("[data-h-story] > *"), 87.4, 1.1, -30);

        /* ---------- 08 · the final table ---------- */
        move(aim(SPOTS.tableCup.x, SPOTS.tableCup.y, 2.1, 0.5, 0.74), 88.6, 6.4);
        move(aim(SPOTS.tableCup.x, SPOTS.tableCup.y, 2.25, 0.5, 0.74), 95, 5, "sine.inOut");
        tl.fromTo(q("[data-w-bean]"), { y: -420, rotation: -260, autoAlpha: 0 }, { y: 0, rotation: 0, autoAlpha: 1, duration: 2.6, ease: "bounce.out" }, 91.6)
          .to(q("[data-h-shade-left]"), { opacity: 0, duration: 2 }, 89)
          .fromTo(q("[data-h-shade-top]"), { opacity: 0 }, { opacity: 1, duration: 2 }, 90);
        show(q("[data-h-fin-logo]"), 93.4, 1.3, 24);
        show(q("[data-h-fin-1]"), 94.2, 1.5, 50);
        show(q("[data-h-fin-2]"), 95.4, 1.1, 24);
        show(q("[data-h-fin-cta]"), 96.2, 1.1, 24);

        /* ---------- light: one room, the mood shifts as you move through it ---------- */
        const grade = q("[data-h-grade]");
        tl.fromTo(grade, { backgroundColor: "rgba(255,196,120,0.05)" }, { backgroundColor: "rgba(255,196,120,0.08)", duration: 8 }, 0)
          .to(grade, { backgroundColor: "rgba(20,12,8,0.15)", duration: 6 }, 20)
          .to(grade, { backgroundColor: "rgba(255,130,50,0.12)", duration: 6 }, 40)
          .to(grade, { backgroundColor: "rgba(255,190,120,0.06)", duration: 6 }, 51)
          .to(grade, { backgroundColor: "rgba(255,200,140,0.04)", duration: 6 }, 64)
          .to(grade, { backgroundColor: "rgba(255,206,140,0.1)", duration: 6 }, 77)
          .to(grade, { backgroundColor: "rgba(255,190,100,0.16)", duration: 6 }, 90);

        tl.fromTo(q("[data-hud-bar]"), { scaleX: 0 }, { scaleX: 1, duration: 100 }, 0)
          .fromTo(q("[data-hud-cue]"), { autoAlpha: 1 }, { autoAlpha: 0, duration: 2 }, 0.4)
          .set({}, {}, 100);
        apply();
        tl.eventCallback("onUpdate")?.call(tl);

        /* ---------- intro, mouse, links ---------- */
        const html = document.documentElement;
        if (html.classList.contains("cine-intro")) {
          html.classList.remove("cine-intro");
          if (window.scrollY < 40) {
            const it = gsap.timeline({ delay: 0.15 });
            it.fromTo(q("[data-s1-dark]"), { opacity: 1 }, { opacity: 0, duration: 1.6, ease: "power2.inOut" }, 0)
              .fromTo(q("[data-hero-stage]"), { scale: 1.08 }, { scale: 1, duration: 2.6, ease: "power3.out" }, 0)
              .fromTo(q("[data-intro-bag]"), { autoAlpha: 0, y: -120, scale: 0.92 }, { autoAlpha: 1, y: 0, scale: 1, duration: 1.6, ease: "bounce.out" }, 0.7);
            q("[data-h-hero] [data-intro]").forEach((e, i) =>
              it.fromTo(e, { autoAlpha: 0, y: 34 }, { autoAlpha: 1, y: 0, duration: 1.1, ease: "power3.out" }, 1.5 + i * 0.12));
          }
        }

        const tilts = q("[data-tilt]").map((t) => ({
          ry: gsap.quickTo(t, "rotationY", { duration: 0.9, ease: "power3.out" }),
          rx: gsap.quickTo(t, "rotationX", { duration: 0.9, ease: "power3.out" }),
        }));
        const onMove = (e: PointerEvent) => {
          const nx = (e.clientX / W()) * 2 - 1;
          const ny = (e.clientY / H()) * 2 - 1;
          field.setMouse(nx, ny);
          for (const t of tilts) { t.ry(nx * 12); t.rx(-ny * 8); }
        };
        window.addEventListener("pointermove", onMove, { passive: true });

        const trig = tl.scrollTrigger!;
        const yFor = (id: string) => trig.start + (trig.end - trig.start) * (ANCHORS[id] / 100);
        const onClick = (e: MouseEvent) => {
          const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
          if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
          const url = new URL(a.href, location.href);
          const id = url.hash.slice(1);
          if (url.pathname !== "/" || !(id in ANCHORS)) return;
          e.preventDefault();
          e.stopPropagation();
          scrollToY(yFor(id));
        };
        window.addEventListener("click", onClick, true);
        const hash = location.hash.slice(1);
        const jumps = hash in ANCHORS
          ? [60, 400].map((ms) => setTimeout(() => {
              if (Math.abs(window.scrollY - yFor(hash)) > 4) scrollToY(yFor(hash), true);
            }, ms))
          : [];
        const onResize = () => apply();
        window.addEventListener("resize", onResize);
        document.fonts?.ready.then(() => ScrollTrigger.refresh());

        return () => {
          jumps.forEach(clearTimeout);
          clearTimeout(idle);
          field.destroy();
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("click", onClick, true);
          window.removeEventListener("resize", onResize);
        };
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [picks.length, hero?.slug] },
  );

  return (
    <div ref={root} className="relative hidden h-[1500vh] cine:block">
      <div className="sticky top-0 h-screen overflow-hidden bg-espresso">
        {/* the shop */}
        <div data-intro-world className="absolute inset-0">
          <div data-world className="absolute left-0 top-0 h-[900px] origin-top-left" style={{ width: WORLD_W }}>
            <ShopWorld hero={hero} picks={picks} />
          </div>
        </div>

        {/* the hero: a 16:9 stage that covers the screen, pedestal at 62% across */}
        <div data-hero className="absolute inset-0 z-10 overflow-hidden">
          <HeroStage
            style={{
              width: "calc(max(100vw, 177.78vh) * 1.25)",
              left: "calc(62vw - max(100vw, 177.78vh) * 0.625)",
              top: "calc(78vh - max(100vw, 177.78vh) * 0.50625)",
            }}
          />
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(244,234,216,0.75)_0%,rgba(244,234,216,0.35)_34%,rgba(244,234,216,0)_52%)]" />
          {/* a soft dark band so the menu stays readable over the bright scene */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-espresso/75 via-espresso/30 to-transparent" />
        </div>

        {/* close-up: inside the jar */}
        <div data-i-macro data-hidden-start className="pointer-events-none absolute inset-0 z-10 overflow-hidden" aria-hidden>
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_60%_45%,#4a2c18_0%,#22160e_45%,#0d0907_100%)]" />
          {[[18, 30, 180], [76, 22, 240], [64, 78, 200], [30, 82, 140], [88, 52, 120], [46, 18, 90]].map(([x, y, s], i) => (
            <span key={i} className="absolute rounded-full" style={{ left: `${x}%`, top: `${y}%`, width: s, height: s, background: "radial-gradient(circle, rgba(232,176,106,0.3), transparent 65%)" }} />
          ))}
          <div data-i-branch-l className="absolute -left-24 inset-y-0 opacity-80"><Branch /></div>
          <div data-i-branch-r className="absolute -right-24 inset-y-0 opacity-70"><Branch flip /></div>
          {BEANS.map(([x, y, s, b, r], i) => (
            <div key={i} data-i-bean className="absolute" style={{ left: `${x}%`, top: `${y}%`, opacity: b > 4 ? 0.7 : 1 }}>
              <Bean size={s} style={{ transform: `rotate(${r}deg)` }} />
            </div>
          ))}
        </div>

        {/* close-up: inside the wall map */}
        <div data-i-map data-hidden-start className="pointer-events-none absolute inset-0 z-10" aria-hidden>
          <div data-i-mapbg className="absolute inset-0 bg-[radial-gradient(ellipse_at_55%_45%,#2b1d12,#0e0906_75%)]" />
          <div className="absolute inset-0 [perspective:1800px]">
            <div data-i-maptilt className="absolute inset-0 origin-[60%_55%]">
              <div data-i-mapcam className="absolute left-0 top-0 h-[960px] w-[880px] origin-top-left">
                <MapSvg id="m-inset" className="h-[960px] w-[880px]" />
              </div>
            </div>
          </div>
        </div>

        {/* foreground beans */}
        <canvas ref={canvas} className="pointer-events-none absolute inset-0 z-20 h-full w-full" aria-hidden />

        {/* light and legibility */}
        <div data-h-grade className="pointer-events-none absolute inset-0 z-20" />
        <div data-h-vignette className="pointer-events-none absolute inset-0 z-20 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(0,0,0,0.5)_100%)]" />
        <div data-h-shade-left className="pointer-events-none absolute inset-0 z-20 bg-[linear-gradient(90deg,rgba(14,9,6,0.88)_0%,rgba(14,9,6,0.5)_36%,rgba(14,9,6,0)_58%)]" />
        <div data-h-shade-top className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[62%] bg-gradient-to-b from-espresso via-espresso/80 to-transparent opacity-0" />

        {/* words */}
        <div className="pointer-events-none absolute inset-0 z-30 [&_a]:pointer-events-auto [&_button]:pointer-events-auto">
          <HudText hero={hero} picks={picks} />
        </div>

        <div data-s1-dark className="pointer-events-none absolute inset-0 z-40 bg-espresso opacity-0" />

        {/* chapter HUD */}
        <div className="pointer-events-none absolute bottom-8 left-[7vw] z-40 flex items-center gap-4 text-xs uppercase tracking-[0.25em] text-latte" aria-hidden>
          <span data-hud-num className="font-display text-base text-crema">01</span>
          <span className="relative h-px w-24 overflow-hidden bg-cream/15">
            <span data-hud-bar className="absolute inset-0 origin-left bg-crema" />
          </span>
          <span data-hud-label>The cup</span>
        </div>
        <div data-hud-cue className="pointer-events-none absolute bottom-8 left-1/2 z-40 flex -translate-x-1/2 flex-col items-center gap-3 text-[11px] uppercase tracking-[0.3em] text-roast" aria-hidden>
          Scroll to brew
          <span className="cine-cue block h-10 w-px bg-gradient-to-b from-caramel to-transparent" />
        </div>
      </div>
    </div>
  );
}

/* ---------------- the words that sit over the shop ---------------- */

function HudText({ hero, picks }: { hero: Product | null; picks: Product[] }) {
  void hero;
  const left = "absolute inset-y-0 left-[7vw] flex items-center";
  return (
    <>
      <div data-h-hero className={left}>
        <div className="w-[min(40rem,44vw)]">
          <p data-intro className="mb-6 inline-flex items-center gap-2 rounded-full border border-espresso/15 bg-cream/60 px-4 py-1.5 text-xs uppercase tracking-[0.2em] text-roast">
            <MapPin size={13} className="text-caramel" /> Six regions · One country
          </p>
          <h1 className="font-display text-7xl font-medium leading-[1.02] tracking-tight text-espresso">
            <span data-intro className="block">Coffee, straight</span>
            <span data-intro className="block text-[#8a4f22]">from India&apos;s hills.</span>
          </h1>
          <p data-intro className="mt-7 max-w-md text-lg leading-relaxed text-roast/80">
            Single-origin beans from Coorg to Nagaland. Roasted in small batches and shipped fresh to your door.
          </p>
          <div data-intro className="mt-9 flex flex-wrap gap-4">
            <MagneticButton href="/shop">
              Shop coffee <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </MagneticButton>
            <MagneticButton href="/#regions" variant="dark">Explore regions</MagneticButton>
          </div>
        </div>
      </div>

      <div data-h-o1 data-hidden-start className={left}>
        <h2 className="max-w-[44rem] font-display text-7xl leading-tight">Every bean has an origin.</h2>
      </div>
      <div data-h-o2 data-hidden-start className={left}>
        <h2 className="max-w-[44rem] font-display text-7xl leading-tight">
          Six regions. <span className="text-gradient">Six very different cups.</span>
        </h2>
      </div>

      <div className={left}>
        <div className="grid w-[min(30rem,36vw)] *:col-start-1 *:row-start-1">
          {ROUTE.map((id, i) => {
            const r = byId[id];
            return (
              <article key={id} data-h-region data-hidden-start>
                <p className="font-display text-sm text-crema">{String(i + 1).padStart(2, "0")} <span className="text-latte">/ 06</span></p>
                <p className="mt-4 text-xs uppercase tracking-[0.25em] text-latte">{r.state}</p>
                <h3 className="mt-2 font-display text-7xl">{r.name}</h3>
                <p className="mt-4 inline-flex items-center gap-2 text-sm text-crema"><Mountain size={15} /> {r.altitude}</p>
                <p className="mt-4 max-w-md text-lg leading-relaxed text-latte">{r.blurb}</p>
                <Link href={`/shop?region=${r.id}`} className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-crema transition-all hover:gap-3">
                  Shop {r.name} <ArrowRight size={15} />
                </Link>
              </article>
            );
          })}
        </div>
      </div>
      <nav data-h-chips data-hidden-start aria-label="All regions" className="absolute inset-x-0 bottom-[9vh] flex justify-center">
        <ul className="flex flex-wrap justify-center gap-3 px-6">
          {REGIONS.map((r) => (
            <li key={r.id}>
              <Link href={`/shop?region=${r.id}`} className="inline-flex items-center gap-2 rounded-full border border-cream/20 bg-espresso/70 px-4 py-2 text-sm transition-colors hover:border-crema hover:text-crema">
                <span className="h-2 w-2 rounded-full" style={{ background: r.color }} />
                {r.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div data-h-roast className={left}>
        <div className="max-w-md">
          <p data-hidden-start className="text-xs uppercase tracking-[0.25em] text-crema">The roasting room</p>
          <h2 data-hidden-start className="mt-3 font-display text-6xl leading-tight">Roasted in small batches.</h2>
          <p data-hidden-start className="mt-5 text-lg leading-relaxed text-latte">Carefully sourced. Thoughtfully roasted. Delivered fresh.</p>
        </div>
      </div>

      <div data-h-bar className="absolute bottom-[10vh] left-[7vw]">
        <p data-hidden-start className="text-xs uppercase tracking-[0.25em] text-crema">At the bar</p>
        <h2 data-hidden-start className="mt-3 max-w-xl font-display text-6xl leading-tight">Crafted for the perfect cup.</h2>
      </div>

      <div className={left}>
        <div className="w-[min(30rem,36vw)]">
          <p data-h-shelf-label data-hidden-start className="text-xs uppercase tracking-[0.25em] text-crema">The Aurevino collection</p>
          <div className="mt-8 grid *:col-start-1 *:row-start-1">
            {picks.map((p, i) => (
              <article key={p.slug} data-h-info data-hidden-start aria-label={p.name}>
                <p className="font-display text-sm text-crema">{String(i + 1).padStart(2, "0")} <span className="text-latte">/ {String(picks.length).padStart(2, "0")}</span></p>
                <p className="mt-4 text-xs uppercase tracking-[0.2em] text-latte">{getRegion(p.region).name} · {p.type}</p>
                <h3 className="mt-2 font-display text-5xl leading-[1.05]">{p.name}</h3>
                <p className="mt-3 text-sm text-crema">{p.notes.join(" · ")}</p>
                <p className="mt-4 leading-relaxed text-latte">{p.description}</p>
                <p className="mt-6 text-2xl font-semibold"><span className="text-sm font-normal text-latte">from </span>{formatINR(p.basePrice)}</p>
                <div className="mt-6 flex flex-wrap items-center gap-4">
                  <AddToCart product={p} />
                  <Link href={`/product/${p.slug}`} className="inline-flex items-center gap-1.5 rounded-full border border-cream/25 px-6 py-3 text-sm font-semibold transition-colors hover:border-crema hover:text-crema">
                    View product <ArrowRight size={15} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
          <Link data-h-shelf-all data-hidden-start href="/shop" className="mt-10 inline-flex items-center gap-1.5 text-sm text-crema transition-all hover:gap-3">
            See all coffees <ArrowRight size={15} />
          </Link>
        </div>
      </div>
      <div data-h-dots data-hidden-start className="absolute bottom-[6vh] left-[66%] flex -translate-x-1/2 gap-2" aria-hidden>
        {picks.map((p) => <span key={p.slug} data-h-dot className="h-1.5 w-6 rounded-full bg-cream/25" />)}
      </div>

      <div data-h-story className={left}>
        <div className="max-w-xl">
          <p data-h-story-0 data-hidden-start className="text-xs uppercase tracking-[0.25em] text-crema">Our story</p>
          <h2 data-h-story-1 data-hidden-start className="mt-3 font-display text-6xl leading-tight">Indian coffee deserves better than a footnote.</h2>
          <p data-h-story-2 data-hidden-start className="mt-6 text-lg leading-relaxed text-latte">
            India grows some of the world&apos;s only shade-grown, rain-fed coffee, under canopies of pepper, cardamom and
            silver oak. We buy directly from estates and co-operatives, roast in small batches, and ship within 48 hours so
            every bag arrives at its peak.
          </p>
          <div data-h-ps className="mt-10 grid grid-cols-3 gap-5">
            {PRINCIPLES.map((f) => (
              <div key={f.t} data-h-p data-hidden-start>
                <f.i className="text-crema" size={22} />
                <p className="mt-3 font-medium">{f.t}</p>
                <p className="mt-1 text-sm text-latte">{f.d}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="absolute inset-x-0 top-[12vh] flex flex-col items-center px-6 text-center">
        <div data-h-fin-logo data-hidden-start className="flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-caramel text-espresso"><Coffee size={22} /></span>
          <span className="font-display text-3xl font-semibold tracking-tight">Aure<span className="text-crema">vino</span></span>
        </div>
        <h2 data-h-fin-1 data-hidden-start className="mt-8 max-w-3xl font-display text-7xl leading-[1.05]">
          Your next favourite cup <span className="text-gradient">starts here.</span>
        </h2>
        <p data-h-fin-2 data-hidden-start className="mt-5 max-w-md text-lg text-latte">Discover India&apos;s finest coffee, one origin at a time.</p>
        <div data-h-fin-cta data-hidden-start className="mt-8 flex flex-wrap justify-center gap-4">
          <MagneticButton href="/#collection" variant="ghost">Explore our collection</MagneticButton>
          <MagneticButton href="/shop">Shop coffee <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" /></MagneticButton>
        </div>
      </div>
    </>
  );
}

/* ---------------- machines in motion ---------------- */

const DRUM = { x: 820, y: 435 };

/** The roaster's own movement: beans pour in, the drum turns, the bed darkens, smoke rises. */
function roasterMotion(tl: gsap.core.Timeline, q: Q) {
  q("[data-s4-drop]").forEach((el, i) => {
    tl.fromTo(el, { y: 0, autoAlpha: 1 }, { y: 400 + i * 80, duration: 2.4, ease: "power1.in" }, 40.6 + i * 0.1)
      .to(el, { autoAlpha: 0, duration: 0.3 }, 42.7 + i * 0.1);
  });
  const o = `${DRUM.x} ${DRUM.y}`;
  tl.fromTo(q("[data-s4-hopper]"), { scaleY: 0.2, transformOrigin: "50% 100%" }, { scaleY: 1, duration: 2, ease: "power1.out" }, 41.2)
    .to(q("[data-s4-hopper]"), { scaleY: 0.05, duration: 3, ease: "power1.in" }, 43.6)
    .fromTo(q("[data-s4-vanes]"), { rotation: 0, svgOrigin: o }, { rotation: 900, svgOrigin: o, duration: 9.5 }, 41.5)
    .fromTo(q("[data-s4-bed]"), { rotation: 0, svgOrigin: o },
      { keyframes: { rotation: [0, 22, -12, 26, -8, 18, -4, 10, 0] }, svgOrigin: o, duration: 9.5 }, 41.5)
    .fromTo(q("[data-s4-roasted]"), { opacity: 0 }, { opacity: 1, duration: 5 }, 43.5)
    .fromTo(q("[data-s4-flame]"), { opacity: 0.25 }, { opacity: 1, duration: 6 }, 42)
    .fromTo(q("[data-s4-heat]"), { opacity: 0.2 }, { opacity: 1, duration: 6 }, 42)
    .fromTo(q("[data-s4-gauge]"), { scaleY: 0.15, transformOrigin: "50% 100%" }, { scaleY: 1, duration: 7 }, 42);
  q("[data-s4-puff]").forEach((el, i) => {
    tl.fromTo(el, { y: 0, x: 0, opacity: 0, scale: 0.6, transformOrigin: "50% 50%" },
      { y: -260, x: 60 + i * 14, opacity: 0.4, scale: 1.8, duration: 3.2, ease: "sine.out" }, 42.6 + i * 1.1)
      .to(el, { opacity: 0, duration: 1.2 }, 45 + i * 1.1);
  });
  tl.fromTo(q("[data-s4-tray]"), { autoAlpha: 0, y: -14 }, { autoAlpha: 1, y: 0, duration: 1.6, ease: "power2.out" }, 47)
    .fromTo(q("[data-s4-arm]"), { rotation: 0, transformOrigin: "50% 50%" }, { rotation: 400, transformOrigin: "50% 50%", duration: 5 }, 46.8);
}

const GH = 1070;
const GRINDER = 520;

/** The bar's own movement: grind, dose, lock in, extract, fill, steam. */
function brewMotion(tl: gsap.core.Timeline, q: Q) {
  q("[data-s5-bean]").forEach((el, i) => {
    tl.fromTo(el, { y: 0, autoAlpha: 1 }, { y: 330 + i * 70, duration: 1.8, ease: "power1.in" }, 53 + i * 0.12)
      .to(el, { autoAlpha: 0, duration: 0.2 }, 54.6 + i * 0.12);
  });
  tl.fromTo(q("[data-s5-burr]"), { rotation: 0, svgOrigin: `${GRINDER} 420` }, { rotation: 1440, svgOrigin: `${GRINDER} 420`, duration: 3.6, ease: "power1.inOut" }, 54.4)
    .fromTo(q("[data-s5-hopper]"), { scaleY: 1, transformOrigin: "50% 100%" }, { scaleY: 0.35, duration: 3.4 }, 54.6);
  q("[data-s5-ground]").forEach((el, i) => {
    tl.fromTo(el, { y: 0, autoAlpha: 0 }, { y: 30 + (i % 4) * 4, autoAlpha: 1, duration: 0.9, ease: "power1.in" }, 55.2 + (i % 8) * 0.25)
      .to(el, { autoAlpha: 0, duration: 0.3 }, 56.2 + (i % 8) * 0.25);
  });
  tl.fromTo(q("[data-s5-pf]"), { x: GRINDER - GH, y: 112, rotation: 0, svgOrigin: `${GH} 470` },
    { x: 0, y: 20, rotation: -10, svgOrigin: `${GH} 470`, duration: 1.8, ease: "power2.inOut" }, 57.4)
    .to(q("[data-s5-pf]"), { y: 0, rotation: 0, duration: 0.6, ease: "back.out(2)" }, 59.2)
    .fromTo(q("[data-s5-stream]"), { scaleY: 0, transformOrigin: "50% 0%" }, { scaleY: 1, duration: 0.7, ease: "power1.in" }, 59.7)
    .fromTo(q("[data-s5-fill]"), { y: 48 }, { y: 0, duration: 3.2, ease: "sine.out" }, 60.1)
    .to(q("[data-s5-stream]"), { scaleY: 0, transformOrigin: "50% 100%", duration: 0.6, ease: "power1.in" }, 63);
  q("[data-s5-steam] path").forEach((el, i) => {
    tl.fromTo(el, { autoAlpha: 0, y: 14 }, { autoAlpha: 0.75, y: -18, duration: 2.4, ease: "sine.out" }, 62.2 + i * 0.3);
  });
}

export { STATIONS };
