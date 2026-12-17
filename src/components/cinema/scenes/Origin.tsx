"use client";

import { Bean } from "../Defs";
import type { SceneCtx } from "../types";

/** Depth-of-field bean cluster: [left %, top %, size px, blur px, rotation, drift x, drift y] */
export const BEANS: [number, number, number, number, number, number, number][] = [
  [12, 22, 120, 6, -20, -60, 140],
  [80, 16, 90, 3, 40, 120, 60],
  [70, 70, 150, 8, 10, 160, 160],
  [24, 74, 70, 1, 70, -80, 40],
  [52, 12, 46, 2, -40, 20, -60],
  [90, 58, 60, 2, -60, 60, -20],
  [38, 44, 34, 3, 25, -10, -40],
  [62, 36, 28, 4, -15, 20, -30],
];

export function Branch({ flip = false }: { flip?: boolean }) {
  return (
    <svg viewBox="0 0 420 900" className="h-full w-auto" style={flip ? { transform: "scaleX(-1)" } : undefined} aria-hidden>
      <path d="M380 -20 C 300 160, 260 380, 300 560 S 340 820, 260 940" stroke="#1a120c" strokeWidth="10" fill="none" />
      {[[300, 120, -30], [250, 260, 20], [330, 330, -50], [240, 470, 30], [320, 560, -20], [270, 700, 40], [320, 820, -40]].map(
        ([x, y, r], i) => (
          <use key={i} href="#leaf" x={x - 80} y={y - 28} width="160" height="56" transform={`rotate(${r} ${x} ${y})`} />
        ),
      )}
      {[[290, 200], [302, 214], [284, 224], [296, 410], [282, 426], [300, 432], [300, 640], [286, 652]].map(([x, y], i) => (
        <use key={i} href="#cherry" x={x - 11} y={y - 11} width="22" height="22" />
      ))}
    </svg>
  );
}

/** SCENE 02 · 12–25%: macro beans, leaves and cherries. Every bean has an origin. */
export function Origin({ washColor }: { washColor: string }) {
  return (
    <section
      data-scene="2"
      aria-label="Every bean has an origin"
      className="relative flex min-h-[80svh] items-center overflow-hidden bg-espresso cine:absolute cine:inset-0 cine:min-h-0"
    >
      <div data-s2-bg className="absolute inset-0 bg-[radial-gradient(ellipse_at_60%_45%,#4a2c18_0%,#22160e_45%,#0d0907_100%)]" />
      {/* bokeh */}
      <div data-s2-bokeh className="absolute inset-0 opacity-70">
        {[[18, 30, 180], [76, 22, 240], [64, 78, 200], [30, 82, 140], [88, 52, 120], [46, 18, 90]].map(([x, y, s], i) => (
          <span
            key={i}
            className="absolute rounded-full"
            style={{
              left: `${x}%`, top: `${y}%`, width: s, height: s,
              background: "radial-gradient(circle, rgba(232,176,106,0.35), transparent 65%)",
              filter: "blur(6px)",
            }}
          />
        ))}
      </div>
      <div data-s2-branch-l className="absolute -left-24 inset-y-0 hidden opacity-80 sm:block">
        <Branch />
      </div>
      <div data-s2-branch-r className="absolute -right-24 inset-y-0 hidden opacity-70 sm:block">
        <Branch flip />
      </div>
      <div data-s2-beans className="absolute inset-0">
        {BEANS.map(([x, y, s, b, r], i) => (
          <div
            key={i}
            data-s2-bean
            className="absolute"
            style={{ left: `${x}%`, top: `${y}%`, filter: b ? `blur(${b}px)` : undefined }}
          >
            <Bean size={s} style={{ transform: `rotate(${r}deg)` }} />
          </div>
        ))}
      </div>

      <div className="relative mx-auto w-full max-w-7xl px-6 py-24 cine:absolute cine:inset-0 cine:flex cine:max-w-none cine:items-center cine:px-[7vw] cine:py-0">
        <div className="grid max-w-2xl gap-6 cine:block">
          <p className="text-xs uppercase tracking-[0.25em] text-crema cine:hidden">Shop by origin</p>
          <h2 data-s2-t1 className="font-display text-4xl leading-tight sm:text-6xl cine:absolute cine:top-1/2 cine:max-w-[44rem] cine:-translate-y-1/2 cine:text-7xl">
            Every bean has an origin.
          </h2>
          <h2 data-s2-t2 className="font-display text-4xl leading-tight text-latte sm:text-5xl cine:absolute cine:top-1/2 cine:max-w-[44rem] cine:-translate-y-1/2 cine:text-7xl cine:text-cream">
            Six regions. <span className="text-gradient">Six very different cups.</span>
          </h2>
        </div>
      </div>

      {/* the package surface that fills the screen at the end of scene 01 */}
      <div data-s2-wash className="pointer-events-none absolute inset-0 hidden cine:block" style={{ background: washColor }} />
    </section>
  );
}

export function originTimeline({ tl, q }: SceneCtx) {
  tl.fromTo(q('[data-scene="2"]'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.4, ease: "none" }, 12.2)
    .fromTo(q("[data-s2-wash]"), { opacity: 1 }, { opacity: 0, duration: 2.6, ease: "power1.out" }, 13.2);

  // depth-of-field beans drift past at different speeds (parallax)
  q("[data-s2-bean]").forEach((el, i) => {
    const [, , , , r, dx, dy] = BEANS[i];
    tl.fromTo(
      el,
      { x: -dx * 0.6, y: -dy * 0.6, scale: 0.85, rotation: 0 },
      { x: dx, y: dy, scale: 1.25, rotation: r * 0.8, duration: 14, ease: "none" },
      12,
    );
  });
  tl.fromTo(q("[data-s2-branch-l]"), { x: -120 }, { x: 40, duration: 14, ease: "none" }, 12)
    .fromTo(q("[data-s2-branch-r]"), { x: 120 }, { x: -40, duration: 14, ease: "none" }, 12)
    .fromTo(q("[data-s2-bokeh]"), { scale: 1 }, { scale: 1.3, duration: 14, ease: "none" }, 12);

  const t1 = q("[data-s2-t1]"), t2 = q("[data-s2-t2]");
  tl.fromTo(t1, { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 1.8, ease: "power3.out" }, 14.6)
    .to(t1, { autoAlpha: 0, y: -60, duration: 1.4, ease: "power2.in" }, 18.4)
    .fromTo(t2, { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 1.8, ease: "power3.out" }, 19.6)
    .to(t2, { autoAlpha: 0, y: -50, duration: 1.4, ease: "power2.in" }, 23.8)
    .to(q('[data-scene="2"]'), { autoAlpha: 0, duration: 2, ease: "none" }, 25);
}

/**
 * The hero bean lives above every scene: the camera follows it from the foreground
 * into the distance (scene 02) until it lands on the map as the first region (scene 03).
 */
export function heroBeanTimeline({ tl, q, W, H }: SceneCtx, landing: () => { x: number; y: number }) {
  const bean = q("[data-hero-bean]");
  tl.fromTo(bean, { autoAlpha: 0, scale: 5, x: () => W() * 0.18, y: () => H() * 0.25, rotation: -30 },
    { autoAlpha: 1, scale: 2.4, x: () => W() * 0.2, y: 0, rotation: 10, duration: 3, ease: "power2.out" }, 13.2)
    .to(bean, { scale: 1.1, x: () => W() * 0.22, y: () => -H() * 0.04, rotation: 140, duration: 6, ease: "sine.inOut" }, 16.2)
    .to(bean, { scale: 0.55, x: () => W() * 0.12, y: () => H() * 0.06, rotation: 260, duration: 4, ease: "sine.inOut" }, 22.2)
    .to(bean, {
      scale: 0.12,
      x: () => landing().x - W() / 2,
      y: () => landing().y - H() / 2,
      rotation: 360,
      duration: 2.6,
      ease: "power2.inOut",
    }, 26)
    .to(bean, { autoAlpha: 0, duration: 0.8, ease: "none" }, 28.2);
}
