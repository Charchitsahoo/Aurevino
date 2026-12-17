"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useCatalog } from "@/components/CatalogProvider";
import { scrollToY } from "@/components/SmoothScroll";
import { getRegion, type Product } from "@/lib/products";
import { createBeanField } from "./beanField";
import { Bean, CinemaDefs } from "./Defs";
import { SEQUENCES, createSequencePlayer } from "./sequences";
import type { Q, SceneCtx } from "./types";
import { Opening, openingIntro, openingTimeline } from "./scenes/Opening";
import { Origin, heroBeanTimeline, originTimeline } from "./scenes/Origin";
import { Regions, firstRegionOnScreen, regionsTimeline } from "./scenes/Regions";
import { Roastery, roasteryTimeline } from "./scenes/Roastery";
import { Brew, brewTimeline } from "./scenes/Brew";
import { Collection, collectionTimeline } from "./scenes/Collection";
import { Story, storyTimeline } from "./scenes/Story";
import { Finale, finaleTimeline } from "./scenes/Finale";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Full cinematic mode: large screens that allow motion. Keep in step with the `cine` CSS variant. */
export const CINE_QUERY = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";

const CHAPTERS: [number, string][] = [
  [0, "The opening"], [12, "Origin"], [25, "Six regions"], [40, "The roasting room"],
  [52, "At the bar"], [65, "The collection"], [78, "Our story"], [90, "Your cup"],
];

/** Where in the journey (percent) each in-page link lands. */
const ANCHORS: Record<string, number> = { regions: 28.2, collection: 69.6, story: 82.4 };

const FEATURED = ["coorg-estate-arabica", "araku-single-origin", "coorg-filter-kaapi", "chikmagalur-peaberry"];

/**
 * "A Journey Through Indian Coffee". One sticky stage, eight overlapping scenes, and a
 * single GSAP timeline scrubbed by scroll, so scrolling back retraces every move.
 * On small screens and with reduced motion the same scenes render as a calm,
 * normally scrolling page.
 */
export function CinematicJourney() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const { get, products } = useCatalog();
  const hero = get("coorg-estate-arabica") ?? products[0] ?? null;
  const picks = FEATURED.map(get).filter((p): p is Product => !!p);
  const washColor = hero ? getRegion(hero.region).color : "#7a3b1d";

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(CINE_QUERY, () => {
        const el = root.current!;
        const q = gsap.utils.selector(el) as Q;
        const W = () => window.innerWidth;
        const H = () => window.innerHeight;
        const field = createBeanField(canvas.current!);
        const hudNum = q("[data-hud-num]")[0];
        const hudLabel = q("[data-hud-label]")[0];
        let chapter = -1;

        const players = (Object.keys(SEQUENCES) as (keyof typeof SEQUENCES)[]).flatMap((name) => {
          const c = q(`[data-seq="${name}"]`)[0] as HTMLCanvasElement | undefined;
          return c && SEQUENCES[name] ? [createSequencePlayer(c, SEQUENCES[name]!)] : [];
        });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.9,
            invalidateOnRefresh: true,
          },
          onUpdate() {
            const p = tl.progress();
            const t = p * 100;
            field.setProgress(p);
            for (const play of players) play(t);
            let c = 0;
            while (c < CHAPTERS.length - 1 && t >= CHAPTERS[c + 1][0] - 0.5) c++;
            if (c !== chapter) {
              chapter = c;
              hudNum.textContent = String(c + 1).padStart(2, "0");
              hudLabel.textContent = CHAPTERS[c][1];
            }
          },
        });

        const ctx: SceneCtx = { tl, q, W, H };
        openingTimeline(ctx);
        originTimeline(ctx);
        heroBeanTimeline(ctx, () => firstRegionOnScreen(W(), H()));
        regionsTimeline(ctx);
        roasteryTimeline(ctx);
        brewTimeline(ctx);
        collectionTimeline(ctx);
        storyTimeline(ctx);
        finaleTimeline(ctx);
        tl.fromTo(q("[data-hud-bar]"), { scaleX: 0 }, { scaleX: 1, duration: 100, ease: "none" }, 0)
          .fromTo(q("[data-hud-cue]"), { autoAlpha: 1 }, { autoAlpha: 0, duration: 2 }, 0.4)
          .set({}, {}, 100); // the journey is exactly 100 units long: positions read as percent
        tl.eventCallback("onUpdate")?.call(tl);

        // opening reveal, played once in time when the page opens at the top
        const html = document.documentElement;
        if (html.classList.contains("cine-intro")) {
          html.classList.remove("cine-intro");
          if (window.scrollY < 40) openingIntro(q, gsap.timeline({ delay: 0.15 }));
        }

        // mouse: beans drift a little, the package in focus turns toward the pointer
        const tilts = q("[data-tilt]").map((t) => ({
          ry: gsap.quickTo(t, "rotationY", { duration: 0.9, ease: "power3.out" }),
          rx: gsap.quickTo(t, "rotationX", { duration: 0.9, ease: "power3.out" }),
        }));
        const onMove = (e: PointerEvent) => {
          const nx = (e.clientX / W()) * 2 - 1;
          const ny = (e.clientY / H()) * 2 - 1;
          field.setMouse(nx, ny);
          for (const t of tilts) {
            t.ry(nx * 12);
            t.rx(-ny * 8);
          }
        };
        window.addEventListener("pointermove", onMove, { passive: true });

        // in-page links (/#regions, /#collection, /#story) jump to the right moment of the journey
        const st = tl.scrollTrigger!;
        const yFor = (id: string) => st.start + (st.end - st.start) * (ANCHORS[id] / 100);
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

        // arriving with a hash (e.g. "Our story" from another page): the router may also
        // try to scroll to the element, so settle on the right moment once it is done
        const hash = location.hash.slice(1);
        const jumps = hash in ANCHORS
          ? [60, 400].map((ms) => setTimeout(() => {
              if (Math.abs(window.scrollY - yFor(hash)) > 4) scrollToY(yFor(hash), true);
            }, ms))
          : [];
        const refresh = () => ScrollTrigger.refresh();
        document.fonts?.ready.then(refresh);

        return () => {
          jumps.forEach(clearTimeout);
          field.destroy();
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("click", onClick, true);
        };
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [picks.length, hero?.slug] },
  );

  return (
    <div ref={root} className="relative cine:h-[1500vh]">
      <CinemaDefs />
      <div className="relative cine:sticky cine:top-0 cine:h-screen cine:overflow-hidden">
        <Opening hero={hero} />
        <Origin washColor={washColor} />
        <Regions />
        <Roastery />
        <Brew />
        <Collection picks={picks} />
        <Story />
        <Finale />

        {(Object.keys(SEQUENCES) as string[]).map((name) => (
          <canvas key={name} data-seq={name} className="pointer-events-none absolute inset-0 hidden h-full w-full cine:block" aria-hidden />
        ))}

        {/* persistent foreground: bean field and the bean the camera follows */}
        <canvas ref={canvas} className="pointer-events-none absolute inset-0 z-20 hidden h-full w-full cine:block" aria-hidden />
        <div data-hero-bean className="pointer-events-none invisible absolute left-1/2 top-1/2 z-20 -ml-[40px] -mt-[55px] hidden cine:block" aria-hidden>
          <Bean size={80} />
        </div>

        {/* cinematic vignette */}
        <div className="pointer-events-none absolute inset-0 z-10 hidden bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(0,0,0,0.55)_100%)] cine:block" />

        {/* chapter HUD */}
        <div className="pointer-events-none absolute bottom-8 left-[7vw] z-30 hidden items-center gap-4 text-xs uppercase tracking-[0.25em] text-latte cine:flex" aria-hidden>
          <span data-hud-num className="font-display text-base text-crema">01</span>
          <span className="relative h-px w-24 overflow-hidden bg-cream/15">
            <span data-hud-bar className="absolute inset-0 origin-left bg-crema" />
          </span>
          <span data-hud-label>The opening</span>
        </div>
        <div data-hud-cue className="pointer-events-none absolute bottom-8 left-1/2 z-30 hidden -translate-x-1/2 flex-col items-center gap-3 text-[11px] uppercase tracking-[0.3em] text-latte cine:flex" aria-hidden>
          Scroll to begin the journey
          <span className="cine-cue block h-10 w-px bg-gradient-to-b from-crema to-transparent" />
        </div>
      </div>
    </div>
  );
}
