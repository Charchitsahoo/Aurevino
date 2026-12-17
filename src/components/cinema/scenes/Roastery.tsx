"use client";

import type { SceneCtx } from "../types";
import { vbPoint } from "../types";

const DRUM = { x: 820, y: 435 };

/** Tumbling bean bed inside the drum window (relative to drum centre). */
const BED: [number, number, number][] = [
  [-60, 40, 20], [-38, 52, -30], [-14, 58, 60], [10, 56, -10], [34, 50, 40], [56, 38, -50],
  [-48, 22, 80], [-24, 34, -60], [0, 38, 15], [24, 32, -25], [46, 20, 70], [-30, 12, 10],
  [-6, 18, -45], [18, 14, 35], [-70, 10, -15], [66, 4, 25], [-40, 60, 45], [40, 62, -35],
];
const DROP: [number, number, number][] = [
  [800, -60, 20], [836, -140, -40], [812, -220, 60], [846, -300, 10], [790, -380, -20],
  [826, -460, 45], [804, -540, -60], [842, -620, 30], [818, -700, -10], [796, -780, 50],
];
const TRAY: [number, number, number][] = [
  [440, 700, 20], [470, 712, -40], [505, 698, 70], [540, 716, -10], [575, 702, 35], [610, 714, -60],
  [455, 724, 50], [490, 728, -20], [530, 730, 80], [565, 726, -35], [600, 724, 15], [420, 712, -50],
  [630, 702, 40], [520, 688, -70], [480, 690, 25],
];

function BeanUse({ x, y, r, tone = "r", s = 18 }: { x: number; y: number; r: number; tone?: "r" | "g"; s?: number }) {
  return <use href={`#bean-${tone}`} x={x - s / 2} y={y - s * 0.69} width={s} height={s * 1.375} transform={`rotate(${r} ${x} ${y})`} />;
}

/** SCENE 04 · 40–52%: a small-batch drum roaster in a warm, dark roasting room. */
export function Roastery() {
  return (
    <section
      data-scene="4"
      aria-label="Roasted in small batches"
      className="relative flex min-h-[90svh] items-end overflow-hidden bg-espresso cine:absolute cine:inset-0 cine:min-h-0"
    >
      <div data-s4-cam className="absolute inset-0">
        {/* the room */}
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
          <defs>
            <linearGradient id="rr-wall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#120c08" />
              <stop offset="0.75" stopColor="#24170e" />
              <stop offset="1" stopColor="#0b0705" />
            </linearGradient>
            <linearGradient id="rr-floor" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#2a1c12" />
              <stop offset="1" stopColor="#080504" />
            </linearGradient>
            <radialGradient id="rr-window" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#f0b06a" stopOpacity="0.55" />
              <stop offset="1" stopColor="#f0b06a" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="rr-sack" x1="0" x2="1">
              <stop offset="0" stopColor="#7a6040" />
              <stop offset="1" stopColor="#3b2c1b" />
            </linearGradient>
          </defs>
          <rect width="1600" height="900" fill="url(#rr-wall)" />
          {Array.from({ length: 21 }, (_, i) => (
            <line key={i} x1={i * 80} y1="0" x2={i * 80} y2="720" stroke="#000" strokeOpacity="0.35" strokeWidth="2" />
          ))}
          {/* high window with warm daylight */}
          <rect x="1180" y="80" width="260" height="300" fill="#2a1d12" />
          <ellipse cx="1310" cy="230" rx="420" ry="360" fill="url(#rr-window)" />
          <path d="M1180 80 h260 v300 h-260 Z M1310 80 v300 M1180 230 h260" stroke="#0a0604" strokeWidth="10" fill="none" />
          {/* jute sacks of green coffee, stacked */}
          {[[120, 600], [250, 610], [180, 520], [70, 690], [200, 700], [330, 690]].map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y})`} opacity="0.85">
              <path d="M-70 40 Q-80 -30 -50 -50 Q0 -64 50 -50 Q80 -30 70 40 Q0 56 -70 40 Z" fill="url(#rr-sack)" />
              <path d="M-50 -50 Q0 -36 50 -50" stroke="#2a1d10" strokeWidth="3" fill="none" />
              <path d="M-40 -10 h80 M-44 12 h88" stroke="#3a2a18" strokeWidth="1.5" strokeDasharray="4 5" />
            </g>
          ))}
          <rect y="720" width="1600" height="180" fill="url(#rr-floor)" />
          <line x1="0" y1="720" x2="1600" y2="720" stroke="#c9954f" strokeOpacity="0.15" />
        </svg>

        {/* the roaster */}
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
          <defs>
            <linearGradient id="ro-enamel" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#5a2216" />
              <stop offset="0.45" stopColor="#3a140c" />
              <stop offset="1" stopColor="#140604" />
            </linearGradient>
            <linearGradient id="ro-steel" x1="0" x2="1">
              <stop offset="0" stopColor="#1a1714" />
              <stop offset="0.3" stopColor="#4a4540" />
              <stop offset="0.55" stopColor="#24201c" />
              <stop offset="1" stopColor="#0e0c0a" />
            </linearGradient>
            <linearGradient id="ro-brass" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#f0c27a" />
              <stop offset="0.5" stopColor="#a8722e" />
              <stop offset="1" stopColor="#5a3a14" />
            </linearGradient>
            <radialGradient id="ro-fire" cx="0.5" cy="0.75" r="0.7">
              <stop offset="0" stopColor="#ffb25a" stopOpacity="0.9" />
              <stop offset="0.5" stopColor="#c4501c" stopOpacity="0.5" />
              <stop offset="1" stopColor="#2a0a04" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="ro-heat" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#ff9a40" stopOpacity="0.55" />
              <stop offset="1" stopColor="#ff9a40" stopOpacity="0" />
            </radialGradient>
            <clipPath id="ro-window">
              <circle cx={DRUM.x} cy={DRUM.y} r="88" />
            </clipPath>
            <filter id="ro-smoke" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="14" />
            </filter>
          </defs>

          {/* heat glow on the floor */}
          <ellipse data-s4-heat cx="820" cy="740" rx="420" ry="70" fill="url(#ro-heat)" />

          {/* chimney */}
          <rect x="986" y="20" width="48" height="330" fill="url(#ro-steel)" />
          <rect x="980" y="120" width="60" height="10" fill="url(#ro-brass)" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <circle key={i} data-s4-puff cx="1010" cy="40" r={34 + i * 6} fill="#8a7a6a" opacity="0" filter="url(#ro-smoke)" />
          ))}

          {/* hopper with green beans */}
          <path d="M730 150 L910 150 L862 300 L778 300 Z" fill="#c9c2b0" fillOpacity="0.12" stroke="url(#ro-brass)" strokeWidth="5" />
          <rect x="722" y="140" width="196" height="14" rx="4" fill="url(#ro-brass)" />
          <path data-s4-hopper d="M760 240 L880 240 L862 296 L778 296 Z" fill="#7d8456" opacity="0.85" />
          <rect x="796" y="300" width="48" height="34" fill="url(#ro-steel)" />

          {/* housing and cabinet */}
          <rect x="600" y="520" width="440" height="200" rx="14" fill="url(#ro-steel)" />
          {[630, 1010].map((x) => <rect key={x} x={x - 12} y="715" width="24" height="26" fill="#0a0806" />)}
          <rect x="620" y="330" width="400" height="210" rx="34" fill="url(#ro-enamel)" />
          <path d="M640 352 H1000" stroke="#f0c27a" strokeOpacity="0.35" strokeWidth="2" />
          <path d="M640 520 H1000" stroke="#000" strokeOpacity="0.4" strokeWidth="3" />

          {/* control panel */}
          <rect x="1050" y="380" width="120" height="200" rx="10" fill="url(#ro-steel)" />
          {[420, 470].map((y) => (
            <g key={y}>
              <circle cx="1110" cy={y} r="17" fill="#0d0b09" stroke="url(#ro-brass)" strokeWidth="3" />
              <line x1="1110" y1={y} x2="1120" y2={y - 10} stroke="#f0c27a" strokeWidth="2" />
            </g>
          ))}
          <rect x="1096" y="505" width="28" height="56" rx="4" fill="#0d0b09" />
          <rect data-s4-gauge x="1102" y="511" width="16" height="44" rx="3" fill="#ff8a3a" opacity="0.85" />

          {/* drum window */}
          <circle cx={DRUM.x} cy={DRUM.y} r="104" fill="none" stroke="url(#ro-brass)" strokeWidth="14" />
          <circle cx={DRUM.x} cy={DRUM.y} r="90" fill="#0d0705" />
          <circle data-s4-flame cx={DRUM.x} cy={DRUM.y} r="90" fill="url(#ro-fire)" opacity="0.35" />
          <g clipPath="url(#ro-window)">
            <g data-s4-vanes>
              {[0, 120, 240].map((a) => (
                <path key={a} d={`M${DRUM.x} ${DRUM.y} q 30 -40 0 -92`} stroke="#3a2a1e" strokeWidth="6" fill="none" transform={`rotate(${a} ${DRUM.x} ${DRUM.y})`} />
              ))}
            </g>
            <g data-s4-bed>
              <g data-s4-green>
                {BED.map(([x, y, r], i) => <BeanUse key={i} x={DRUM.x + x} y={DRUM.y + y} r={r} tone="g" s={20} />)}
              </g>
              <g data-s4-roasted>
                {BED.map(([x, y, r], i) => <BeanUse key={i} x={DRUM.x + x} y={DRUM.y + y} r={r} s={20} />)}
              </g>
            </g>
          </g>
          <ellipse cx={DRUM.x - 30} cy={DRUM.y - 40} rx="40" ry="22" fill="#fff" opacity="0.07" />
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <circle key={a} cx={DRUM.x + 104 * Math.cos((a * Math.PI) / 180)} cy={DRUM.y + 104 * Math.sin((a * Math.PI) / 180)} r="4" fill="#3a240e" />
          ))}

          {/* chute to the cooling tray */}
          <path d="M770 540 L560 650 L600 668 L800 556 Z" fill="url(#ro-steel)" />

          {/* cooling tray, drawn as a circle squashed into perspective */}
          <ellipse cx="520" cy="742" rx="240" ry="34" fill="#050403" opacity="0.6" />
          <path d="M280 700 v30 a240 48 0 0 0 480 0 v-30" fill="url(#ro-steel)" />
          <g transform="translate(520 700) scale(1 0.2)">
            <circle r="240" fill="#1a130e" stroke="url(#ro-brass)" strokeWidth="18" />
            <g data-s4-arm>
              <rect x="-230" y="-8" width="460" height="16" rx="6" fill="#4a4540" />
              <rect x="-8" y="-230" width="16" height="460" rx="6" fill="#3a3530" />
            </g>
            <circle r="18" fill="url(#ro-brass)" />
          </g>
          <g data-s4-tray>
            {TRAY.map(([x, y, r], i) => <BeanUse key={i} x={x} y={y} r={r} s={16} />)}
          </g>

          {/* green beans falling into the hopper */}
          <g data-s4-drops>
            {DROP.map(([x, y, r], i) => (
              <g key={i} data-s4-drop>
                <BeanUse x={x} y={y} r={r} tone="g" s={26} />
              </g>
            ))}
          </g>
        </svg>
      </div>

      <div data-s4-warm className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_52%_55%,rgba(255,150,60,0.22),transparent_60%)] opacity-60 mix-blend-screen" />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(13,9,7,0.85)_0%,rgba(13,9,7,0.35)_34%,transparent_55%)]" />

      <div className="relative w-full px-6 pb-16 cine:absolute cine:inset-y-0 cine:left-[7vw] cine:flex cine:w-auto cine:items-center cine:p-0">
        <div className="max-w-md">
          <p data-s4-t0 className="text-xs uppercase tracking-[0.25em] text-crema">The roasting room</p>
          <h2 data-s4-t1 className="mt-3 font-display text-4xl leading-tight sm:text-5xl cine:text-6xl">
            Roasted in small batches.
          </h2>
          <p data-s4-t2 className="mt-5 text-lg leading-relaxed text-latte">
            Carefully sourced. Thoughtfully roasted. Delivered fresh.
          </p>
        </div>
      </div>
    </section>
  );
}

export function roasteryTimeline({ tl, q, W, H }: SceneCtx) {
  const scene = q('[data-scene="4"]');
  const cam = q("[data-s4-cam]");
  const drum = () => vbPoint(DRUM.x, DRUM.y, W(), H());

  tl.fromTo(scene, { autoAlpha: 0 }, { autoAlpha: 1, duration: 2, ease: "none" }, 40)
    // the camera walks in, then leans towards the drum
    .fromTo(cam, { scale: 1.3, yPercent: 4, transformOrigin: () => `${drum().x}px ${drum().y}px` },
      { scale: 1, yPercent: 0, duration: 4, ease: "power2.out" }, 40)
    .to(cam, { scale: 1.42, duration: 7, ease: "sine.inOut" }, 44.2)
    .fromTo(q("[data-s4-warm]"), { opacity: 0.2 }, { opacity: 1, duration: 9, ease: "none" }, 42);

  // green beans pour into the hopper
  q("[data-s4-drop]").forEach((el, i) => {
    tl.fromTo(el, { y: 0, autoAlpha: 1 }, { y: 400 + i * 80, duration: 2.4, ease: "power1.in" }, 41.4 + i * 0.1)
      .to(el, { autoAlpha: 0, duration: 0.3 }, 43.5 + i * 0.1);
  });
  tl.fromTo(q("[data-s4-hopper]"), { scaleY: 0.2, transformOrigin: "50% 100%" }, { scaleY: 1, duration: 2, ease: "power1.out" }, 42)
    .to(q("[data-s4-hopper]"), { scaleY: 0.05, duration: 3, ease: "power1.in" }, 44.4);

  // the drum turns; the bed tumbles and darkens from green to roasted
  const svgO = `${DRUM.x} ${DRUM.y}`;
  tl.fromTo(q("[data-s4-vanes]"), { rotation: 0, svgOrigin: svgO }, { rotation: 900, svgOrigin: svgO, duration: 9.5, ease: "none" }, 42)
    .fromTo(q("[data-s4-bed]"), { rotation: 0, svgOrigin: svgO },
      { keyframes: { rotation: [0, 22, -12, 26, -8, 18, -4, 10, 0] }, svgOrigin: svgO, duration: 9.5, ease: "none" }, 42)
    .fromTo(q("[data-s4-roasted]"), { opacity: 0 }, { opacity: 1, duration: 5, ease: "none" }, 44)
    .fromTo(q("[data-s4-flame]"), { opacity: 0.25 }, { opacity: 1, duration: 6, ease: "none" }, 42.5)
    .fromTo(q("[data-s4-heat]"), { opacity: 0.2 }, { opacity: 1, duration: 6, ease: "none" }, 42.5)
    .fromTo(q("[data-s4-gauge]"), { scaleY: 0.15, transformOrigin: "50% 100%" }, { scaleY: 1, duration: 7, ease: "none" }, 42.5);

  // smoke curls out of the chimney
  q("[data-s4-puff]").forEach((el, i) => {
    tl.fromTo(el, { y: 0, x: 0, opacity: 0, scale: 0.6, transformOrigin: "50% 50%" },
      { y: -260, x: 60 + i * 14, opacity: 0.4, scale: 1.8, duration: 3.2, ease: "sine.out" }, 43 + i * 1.1)
      .to(el, { opacity: 0, duration: 1.2 }, 45.4 + i * 1.1);
  });

  // roasted beans spill into the cooling tray and the arm sweeps
  tl.fromTo(q("[data-s4-tray]"), { autoAlpha: 0, y: -14 }, { autoAlpha: 1, y: 0, duration: 1.6, ease: "power2.out" }, 47.2)
    .fromTo(q("[data-s4-arm]"), { rotation: 0, svgOrigin: "0 0" }, { rotation: 400, svgOrigin: "0 0", duration: 5, ease: "none" }, 47);

  // copy
  tl.fromTo(q("[data-s4-t0]"), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 1, ease: "power3.out" }, 42.4)
    .fromTo(q("[data-s4-t1]"), { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 1.4, ease: "power3.out" }, 42.8)
    .fromTo(q("[data-s4-t2]"), { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 1.4, ease: "power3.out" }, 44.6)
    .to(q("[data-s4-t0], [data-s4-t1], [data-s4-t2]"), { autoAlpha: 0, y: -40, duration: 1.2, stagger: 0.12, ease: "power2.in" }, 49.6)
    .to(scene, { autoAlpha: 0, duration: 1.8, ease: "none" }, 51.6);
}
