"use client";

import type { Q } from "../types";

/**
 * The hero: a latte on a cream pedestal. As you scroll, milk swirls around the cup,
 * beans float in, a caramel ribbon sweeps behind it, ice drops and steam rises.
 * Then the camera dives into the coffee and the journey continues into the shop.
 *
 * Every layer is positioned in percent of one 16:9 "stage" that matches the
 * background photo, so the pieces stay glued to the pedestal at any screen size.
 */

const SRC = "/hero/";

/** Bean pieces: [file, x%, y%, width%, in front of the cup?] (stage percent) */
const BEANS: [string, number, number, number, boolean][] = [
  ["bean1.webp", 60.6, 26.3, 4.6, false],
  ["bean2.webp", 26.5, 23.6, 5.2, true],
  ["bean3.webp", 72.4, 35.0, 3.6, false],
  ["bean4.webp", 37.0, 33.6, 3.6, false],
  ["bean5.webp", 68.0, 54.0, 5.0, true],
  ["bean6.webp", 20.0, 84.0, 5.4, true],
  ["bean7.webp", 77.5, 70.0, 3.8, false],
  ["bean8.webp", 33.4, 80.5, 5.8, true],
  ["bean9.webp", 66.0, 86.0, 6.2, true],
];

/** Ice pieces: [file, x%, y%, width%] */
const ICE: [string, number, number, number][] = [
  ["ice1.webp", 58.2, 46.5, 4.6],
  ["ice2.webp", 39.0, 52.5, 4.4],
  ["ice3.webp", 64.6, 62.5, 4.4],
  ["ice4.webp", 34.6, 70.5, 4.2],
  ["ice5.webp", 60.6, 80.5, 4.0],
  ["ice6.webp", 41.0, 86.5, 4.2],
];

function Img({ src, className, style, eager }: { src: string; className?: string; style?: React.CSSProperties; eager?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={SRC + src} alt="" draggable={false} decoding="async" loading={eager ? "eager" : "lazy"} className={`pointer-events-none select-none ${className ?? ""}`} style={style} />;
}

const pos = (x: number, y: number, w: number): React.CSSProperties => ({
  left: `${x}%`, top: `${y}%`, width: `${w}%`, transform: "translate(-50%,-50%)",
});

/** The layered still life. `className` places and sizes the 16:9 stage. */
export function HeroStage({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <div data-hero-stage className={`absolute aspect-[16/9] ${className ?? ""}`} style={style} aria-hidden>
      <Img src="bg.webp" eager className="absolute inset-0 h-full w-full" />
      <div
        data-hero-ribbon
        className="absolute"
        style={{
          left: "17%", top: "10%", width: "66%",
          maskImage: "linear-gradient(90deg, transparent 0%, #000 14%, #000 86%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(90deg, transparent 0%, #000 14%, #000 86%, transparent 100%)",
        }}
      >
        <Img src="ribbon.webp" eager className="w-full" />
      </div>
      {BEANS.map(([f, x, y, w, front], i) =>
        front ? null : (
          <div key={f} data-hero-bean={i} className="absolute" style={pos(x, y, w)}>
            <Img src={f} eager className="w-full" />
          </div>
        ),
      )}
      <div data-hero-milk className="absolute" style={{ left: "30%", top: "24.5%", width: "40%" }}>
        <Img src="milk.webp" eager className="w-full" />
      </div>
      <div data-hero-steam className="absolute" style={{ left: "43.5%", top: "16.5%", width: "13%" }}>
        <Img src="steam.webp" eager className="w-full" />
      </div>
      <div data-hero-cup className="absolute" style={{ left: "39%", bottom: "21%", width: "22%" }}>
        <div data-intro-bag>
          <Img src="cup.webp" eager className="w-full drop-shadow-[0_24px_30px_rgba(60,34,14,0.35)]" />
        </div>
      </div>
      {/* the front half of the milk ring passes in front of the cup */}
      <div data-hero-milk className="absolute" style={{ left: "30%", top: "24.5%", width: "40%", clipPath: "inset(56% 0 0 0)" }}>
        <Img src="milk.webp" eager className="w-full" />
      </div>
      {ICE.map(([f, x, y, w], i) => (
        <div key={f} data-hero-ice={i} className="absolute" style={pos(x, y, w)}>
          <Img src={f} eager className="w-full" />
        </div>
      ))}
      {BEANS.map(([f, x, y, w, front], i) =>
        front ? (
          <div key={f} data-hero-bean={i} className="absolute" style={pos(x, y, w)}>
            <Img src={f} eager className="w-full" />
          </div>
        ) : null,
      )}
      <div data-hero-dive className="absolute inset-0 opacity-0" style={{ background: "radial-gradient(circle at 50% 47.5%, #c48a52 0%, #7a4420 40%, #2a160b 80%)" }} />
    </div>
  );
}

/** Scroll choreography for the hero, 0–14 % of the journey. */
export function heroTimeline(tl: gsap.core.Timeline, q: Q, W: () => number, H: () => number) {
  const beans = q("[data-hero-bean]");
  const ice = q("[data-hero-ice]");
  const milk = q("[data-hero-milk]");

  // beans drift in from beyond the frame, each from its own side
  beans.forEach((b, n) => {
    const i = Number(b.dataset.heroBean);
    const [, x, y] = BEANS[i];
    const dx = (x - 50) * 0.04 * W();
    const dy = (y - 50) * 0.03 * H();
    tl.fromTo(b, { x: dx, y: dy, rotation: -60 + i * 17, scale: 1.4, autoAlpha: 0 },
      { x: 0, y: 0, rotation: 0, scale: 1, autoAlpha: 1, duration: 4, ease: "power3.out" }, 0.6 + n * 0.25)
      .to(b, { y: -H() * 0.03 * (1 + (i % 3)), rotation: (i % 2 ? 1 : -1) * 18, duration: 3.4, ease: "sine.inOut" }, 7);
  });

  // milk swirls up around the cup
  tl.fromTo(milk, { scale: 0.35, rotation: -70, autoAlpha: 0, transformOrigin: "50% 55%" },
    { scale: 1, rotation: 0, autoAlpha: 1, duration: 4, ease: "power2.out" }, 1.2)
    .to(milk, { rotation: 12, duration: 5, ease: "sine.inOut" }, 5.2);

  // the caramel ribbon is drawn in behind it
  tl.fromTo(q("[data-hero-ribbon]"), { clipPath: "inset(0% 100% 0% 0%)", x: -40 },
    { clipPath: "inset(0% 0% 0% 0%)", x: 0, duration: 3.6, ease: "power2.inOut" }, 3.2);

  // ice drops in and settles around the saucer
  ice.forEach((c, i) => {
    tl.fromTo(c, { y: -H() * (0.75 + (i % 3) * 0.1), rotation: -120 + i * 40, autoAlpha: 0 },
      { y: 0, rotation: (i % 2 ? 1 : -1) * 12, autoAlpha: 1, duration: 2.6, ease: "back.out(1.6)" }, 5.4 + i * 0.3);
  });

  // steam keeps rising as long as you scroll
  tl.fromTo(q("[data-hero-steam]"), { y: 40, scaleY: 0.7, autoAlpha: 0, transformOrigin: "50% 100%" },
    { y: -30, scaleY: 1.15, autoAlpha: 0.85, duration: 6, ease: "sine.out" }, 2.4)
    .to(q("[data-hero-steam]"), { y: -70, autoAlpha: 0.5, duration: 4, ease: "none" }, 8.4);

  // copy leaves
  tl.to(q("[data-h-hero]"), { autoAlpha: 0, y: -90, duration: 2.6, ease: "power2.in" }, 7.6);

  // the dive: push into the latte; everything else flies past the lens
  const stage = q("[data-hero-stage]");
  tl.to(stage, { scale: 5, transformOrigin: "50% 47.5%", duration: 3.6, ease: "power3.in" }, 10)
    .to(beans, { scale: 2.6, autoAlpha: 0, duration: 2.6, ease: "power2.in" }, 10.2)
    .to(ice, { scale: 2.4, autoAlpha: 0, duration: 2.4, ease: "power2.in" }, 10.2)
    .to([...milk, ...q("[data-hero-ribbon]"), ...q("[data-hero-steam]")], { autoAlpha: 0, duration: 1.8 }, 10.6)
    .fromTo(q("[data-hero-dive]"), { opacity: 0 }, { opacity: 1, duration: 1.6, ease: "power1.in" }, 12)
    .to(q("[data-hero]"), { autoAlpha: 0, duration: 1, ease: "none" }, 13.4);
}
