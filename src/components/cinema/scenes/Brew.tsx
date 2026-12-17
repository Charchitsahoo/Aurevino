"use client";

import type { SceneCtx } from "../types";
import { vbPoint } from "../types";

const GH = 1070; // group-head / cup centre x
const GRINDER = 520;
const CUP_Y = 612;

const FALL: [number, number, number][] = [
  [508, -40, 20], [532, -110, -30], [516, -180, 60], [540, -250, 10], [504, -320, -40], [528, -390, 35],
];
const GROUNDS = Array.from({ length: 16 }, (_, i) => [GRINDER - 7 + ((i * 37) % 15), 548 + ((i * 13) % 10), 1.6 + (i % 3) * 0.6]);

/** SCENE 05 · 52–65%: at the bar. Grinder, portafilter, extraction, the cup fills. */
export function Brew() {
  return (
    <section
      data-scene="5"
      aria-label="Crafted for the perfect cup"
      className="relative flex min-h-[90svh] items-end overflow-hidden bg-espresso cine:absolute cine:inset-0 cine:min-h-0"
    >
      <div data-s5-cam className="absolute inset-0">
        {/* café back bar */}
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
          <defs>
            <linearGradient id="br-wall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#140d09" />
              <stop offset="1" stopColor="#2a1c12" />
            </linearGradient>
            <radialGradient id="br-lamp" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#ffcf8a" stopOpacity="0.55" />
              <stop offset="1" stopColor="#ffcf8a" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="br-cone" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffd9a0" stopOpacity="0.22" />
              <stop offset="1" stopColor="#ffd9a0" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="br-wood" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#8a5a34" />
              <stop offset="0.3" stopColor="#5a371e" />
              <stop offset="1" stopColor="#2a180c" />
            </linearGradient>
            <filter id="br-soft"><feGaussianBlur stdDeviation="3.5" /></filter>
            <filter id="br-softer"><feGaussianBlur stdDeviation="10" /></filter>
          </defs>
          <rect width="1600" height="900" fill="url(#br-wall)" />
          {/* shelves of jars and cups, out of focus */}
          <g filter="url(#br-soft)" opacity="0.8">
            {[200, 330].map((y) => (
              <g key={y}>
                <rect x="120" y={y} width="1360" height="10" fill="#4a3020" />
                {Array.from({ length: 16 }, (_, i) => {
                  const x = 150 + i * 84;
                  const jar = i % 3 !== 1;
                  return jar ? (
                    <rect key={i} x={x} y={y - 64} width="44" height="64" rx="8" fill={i % 2 ? "#6b4a2c" : "#3d2a1a"} opacity="0.9" />
                  ) : (
                    <path key={i} d={`M${x} ${y - 34} h40 l-4 34 h-32 z`} fill="#d9cbb3" opacity="0.7" />
                  );
                })}
              </g>
            ))}
          </g>
          {/* barista at work, behind the bar */}
          <g filter="url(#br-softer)" opacity="0.55">
            <circle cx="1420" cy="410" r="38" fill="#2a1c14" />
            <path d="M1340 640 Q1345 480 1420 462 Q1500 480 1510 640 Z" fill="#33231a" />
            <path d="M1380 500 Q1420 520 1460 500 L1470 640 L1372 640 Z" fill="#6b4a30" opacity="0.6" />
            <path d="M1352 540 Q1330 590 1300 600" stroke="#2a1c14" strokeWidth="26" strokeLinecap="round" fill="none" />
          </g>
          {/* pendant lights */}
          {[280, 800, 1320].map((x, i) => (
            <g key={x} data-s5-lamp>
              <line x1={x} y1="0" x2={x} y2={70 + i * 6} stroke="#0a0705" strokeWidth="3" />
              <path d={`M${x} ${100 + i * 6} L${x - 460} 900 L${x + 460} 900 Z`} fill="url(#br-cone)" />
              <ellipse cx={x} cy={110 + i * 6} rx="200" ry="160" fill="url(#br-lamp)" />
              <path d={`M${x - 44} ${108 + i * 6} L${x - 16} ${70 + i * 6} L${x + 16} ${70 + i * 6} L${x + 44} ${108 + i * 6} Z`} fill="#1a120c" />
              <ellipse cx={x} cy={110 + i * 6} rx="16" ry="6" fill="#fff1d6" />
            </g>
          ))}
          {/* counter */}
          <rect y="640" width="1600" height="28" fill="url(#br-wood)" />
          <rect y="668" width="1600" height="232" fill="#1a100a" />
          {Array.from({ length: 33 }, (_, i) => (
            <line key={i} x1={i * 50} y1="668" x2={i * 50} y2="900" stroke="#000" strokeOpacity="0.4" strokeWidth="2" />
          ))}
          <rect y="668" width="1600" height="6" fill="#000" opacity="0.5" />
        </svg>

        {/* equipment */}
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
          <defs>
            <linearGradient id="eq-steel" x1="0" x2="1">
              <stop offset="0" stopColor="#3a3632" />
              <stop offset="0.25" stopColor="#c9c2b6" />
              <stop offset="0.45" stopColor="#6e6860" />
              <stop offset="0.8" stopColor="#2a2622" />
              <stop offset="1" stopColor="#14110e" />
            </linearGradient>
            <linearGradient id="eq-dark" x1="0" x2="1">
              <stop offset="0" stopColor="#14110e" />
              <stop offset="0.4" stopColor="#3a3430" />
              <stop offset="1" stopColor="#0e0c0a" />
            </linearGradient>
            <linearGradient id="eq-brass" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#f0c27a" />
              <stop offset="0.5" stopColor="#a8722e" />
              <stop offset="1" stopColor="#5a3a14" />
            </linearGradient>
            <linearGradient id="eq-cup" x1="0" x2="1">
              <stop offset="0" stopColor="#fbf4e6" />
              <stop offset="0.6" stopColor="#e6dac4" />
              <stop offset="1" stopColor="#a99a80" />
            </linearGradient>
            <linearGradient id="eq-shot" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#c27a3a" />
              <stop offset="1" stopColor="#3a1c0c" />
            </linearGradient>
            <clipPath id="eq-cupclip">
              <path d={`M${GH - 46} 566 Q${GH - 44} ${CUP_Y + 2} ${GH} ${CUP_Y + 4} Q${GH + 44} ${CUP_Y + 2} ${GH + 46} 566 Z`} />
            </clipPath>
          </defs>

          {/* grinder */}
          <path d={`M${GRINDER - 62} 230 L${GRINDER + 62} 230 L${GRINDER + 26} 360 L${GRINDER - 26} 360 Z`} fill="#e8e0d0" fillOpacity="0.1" stroke="#cfc6b6" strokeOpacity="0.5" strokeWidth="3" />
          <path data-s5-hopper d={`M${GRINDER - 48} 282 L${GRINDER + 48} 282 L${GRINDER + 26} 358 L${GRINDER - 26} 358 Z`} fill="#4a2a16" />
          <rect x={GRINDER - 45} y="360" width="90" height="190" rx="16" fill="url(#eq-dark)" />
          <circle cx={GRINDER} cy="420" r="30" fill="#0a0806" stroke="url(#eq-brass)" strokeWidth="4" />
          <g data-s5-burr>
            {Array.from({ length: 12 }, (_, i) => (
              <path key={i} d={`M${GRINDER} 420 L${GRINDER + 6} 396 L${GRINDER - 6} 396 Z`} fill="#8a8278" transform={`rotate(${i * 30} ${GRINDER} 420)`} />
            ))}
            <circle cx={GRINDER} cy="420" r="7" fill="url(#eq-brass)" />
          </g>
          <rect x={GRINDER - 12} y="530" width="24" height="24" rx="4" fill="#0a0806" />
          <rect x={GRINDER - 70} y="604" width="140" height="38" rx="10" fill="url(#eq-dark)" />
          <g data-s5-grounds>
            {GROUNDS.map(([x, y, r], i) => <circle key={i} data-s5-ground cx={x} cy={y} r={r} fill="#3a2214" />)}
          </g>
          <g data-s5-fall>
            {FALL.map(([x, y, r], i) => (
              <use key={i} data-s5-bean href="#bean-r" x={x - 10} y={y - 14} width="20" height="28" transform={`rotate(${r} ${x} ${y})`} />
            ))}
          </g>

          {/* espresso machine */}
          <rect x="860" y="230" width="420" height="380" rx="26" fill="url(#eq-steel)" />
          <rect x="860" y="216" width="420" height="22" rx="8" fill="url(#eq-dark)" />
          {[890, 940, 990, 1040].map((x) => (
            <path key={x} d={`M${x} 212 h34 l-3 -26 h-28 z`} fill="#e6dac4" opacity="0.8" />
          ))}
          <rect x="900" y="270" width="340" height="80" rx="10" fill="#141110" opacity="0.85" />
          <text x={GH} y="318" textAnchor="middle" fontFamily="Georgia, serif" fontSize="22" letterSpacing="8" fill="#e8b06a">AUREVINO</text>
          <circle cx="1200" cy="400" r="26" fill="#f4ead8" stroke="url(#eq-brass)" strokeWidth="5" />
          <line x1="1200" y1="400" x2="1212" y2="388" stroke="#7a3b1d" strokeWidth="3" />
          <path d="M1250 380 q40 10 34 120 q-2 30 -20 36" stroke="url(#eq-steel)" strokeWidth="10" fill="none" strokeLinecap="round" />
          <rect x={GH - 40} y="408" width="80" height="40" rx="8" fill="url(#eq-brass)" />
          <rect x={GH - 30} y="446" width="60" height="10" fill="#1a1714" />
          <rect x="900" y="598" width="340" height="24" rx="6" fill="url(#eq-dark)" />
          {Array.from({ length: 16 }, (_, i) => <rect key={i} x={910 + i * 20} y="603" width="10" height="4" fill="#000" opacity="0.6" />)}

          {/* cup on the drip tray */}
          <g data-s5-cup>
            <path d={`M${GH + 44} 576 q30 -4 30 16 q-2 18 -32 16`} fill="none" stroke="url(#eq-cup)" strokeWidth="8" />
            <path d={`M${GH - 50} 562 Q${GH - 48} ${CUP_Y + 6} ${GH} ${CUP_Y + 8} Q${GH + 48} ${CUP_Y + 6} ${GH + 50} 562 Z`} fill="url(#eq-cup)" />
            <g clipPath="url(#eq-cupclip)">
              <g data-s5-fill>
                <rect x={GH - 50} y="566" width="100" height="60" fill="#2a1208" />
                <ellipse cx={GH} cy="566" rx="46" ry="7" fill="#b8763a" />
                <ellipse cx={GH - 8} cy="565" rx="18" ry="3" fill="#e0a868" opacity="0.6" />
              </g>
            </g>
            <ellipse cx={GH} cy="562" rx="50" ry="8" fill="none" stroke="#fbf4e6" strokeWidth="3" />
          </g>

          {/* extraction */}
          {[-7, 7].map((dx) => (
            <rect key={dx} data-s5-stream x={GH + dx - 1.6} y="484" width="3.2" height="96" rx="1.6" fill="url(#eq-shot)" />
          ))}

          {/* portafilter, drawn locked into the group head */}
          <g data-s5-pf>
            <path d={`M${GH - 38} 456 h76 v14 q0 14 -14 14 h-48 q-14 0 -14 -14 z`} fill="url(#eq-steel)" />
            <rect x={GH - 10} y="482" width="20" height="8" fill="#1a1714" />
            <path d={`M${GH - 36} 466 L${GH - 190} 500`} stroke="#120d0a" strokeWidth="16" strokeLinecap="round" />
            <path d={`M${GH - 36} 466 L${GH - 80} 476`} stroke="url(#eq-steel)" strokeWidth="12" strokeLinecap="round" />
          </g>

          {/* steam */}
          <g data-s5-steam fill="none" stroke="#f4ead8" strokeWidth="5" strokeLinecap="round" opacity="0.6">
            <path d={`M${GH - 16} 548 c-14 -26 14 -46 0 -76`} />
            <path d={`M${GH + 4} 544 c14 -28 -12 -50 4 -84`} />
            <path d={`M${GH + 22} 548 c-10 -22 10 -40 -2 -66`} />
          </g>
        </svg>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-espresso/90 to-transparent" />
      <div className="relative w-full px-6 pb-16 cine:absolute cine:bottom-[9vh] cine:left-[7vw] cine:w-auto cine:p-0">
        <p data-s5-t0 className="text-xs uppercase tracking-[0.25em] text-crema">At the bar</p>
        <h2 data-s5-t1 className="mt-3 max-w-xl font-display text-4xl leading-tight sm:text-5xl cine:text-6xl">
          Crafted for the perfect cup.
        </h2>
      </div>
    </section>
  );
}

export function brewTimeline({ tl, q, W, H }: SceneCtx) {
  const scene = q('[data-scene="5"]');
  const cam = q("[data-s5-cam]");
  const cup = () => vbPoint(GH, 586, W(), H());

  tl.fromTo(scene, { autoAlpha: 0 }, { autoAlpha: 1, duration: 2.2, ease: "none" }, 51.6)
    .fromTo(cam, { scale: 1.25, xPercent: -6, transformOrigin: () => `${cup().x}px ${cup().y}px` },
      { scale: 1, xPercent: 0, duration: 3.4, ease: "power2.out" }, 51.6)
    .fromTo(q("[data-s5-lamp]"), { opacity: 0.5 }, { opacity: 1, duration: 3, stagger: 0.3, ease: "none" }, 52);

  // 1. roasted beans tumble into the grinder
  q("[data-s5-bean]").forEach((el, i) => {
    tl.fromTo(el, { y: 0, autoAlpha: 1 }, { y: 330 + i * 70, duration: 1.8, ease: "power1.in" }, 53 + i * 0.12)
      .to(el, { autoAlpha: 0, duration: 0.2 }, 54.6 + i * 0.12);
  });
  // 2. the burrs spin  3. grounds fall into the portafilter
  tl.fromTo(q("[data-s5-burr]"), { rotation: 0, svgOrigin: `${GRINDER} 420` },
    { rotation: 1440, svgOrigin: `${GRINDER} 420`, duration: 3.6, ease: "power1.inOut" }, 54.4)
    .fromTo(q("[data-s5-hopper]"), { scaleY: 1, transformOrigin: "50% 100%" }, { scaleY: 0.35, duration: 3.4, ease: "none" }, 54.6);
  q("[data-s5-ground]").forEach((el, i) => {
    tl.fromTo(el, { y: 0, autoAlpha: 0 }, { y: 30 + (i % 4) * 4, autoAlpha: 1, duration: 0.9, ease: "power1.in" }, 55.2 + (i % 8) * 0.25)
      .to(el, { autoAlpha: 0, duration: 0.3 }, 56.2 + (i % 8) * 0.25);
  });

  // 4. the portafilter travels from the grinder and locks into the group head
  tl.fromTo(q("[data-s5-pf]"), { x: GRINDER - GH, y: 112, rotation: 0, svgOrigin: `${GH} 470` },
    { x: 0, y: 20, rotation: -10, svgOrigin: `${GH} 470`, duration: 1.8, ease: "power2.inOut" }, 57.4)
    .to(q("[data-s5-pf]"), { y: 0, rotation: 0, duration: 0.6, ease: "back.out(2)" }, 59.2);

  // 5–7. extraction, synced to scroll; the cup fills and crema rises
  tl.fromTo(q("[data-s5-stream]"), { scaleY: 0, transformOrigin: "50% 0%" }, { scaleY: 1, duration: 0.7, ease: "power1.in" }, 59.7)
    .fromTo(q("[data-s5-fill]"), { y: 48 }, { y: 0, duration: 3.2, ease: "sine.out" }, 60.1)
    .to(q("[data-s5-stream]"), { scaleY: 0, transformOrigin: "50% 100%", duration: 0.6, ease: "power1.in" }, 63);

  // 8. steam  9. the camera leans in towards the cup
  q("[data-s5-steam] path").forEach((el, i) => {
    tl.fromTo(el, { autoAlpha: 0, y: 14 }, { autoAlpha: 0.75, y: -18, duration: 2.4, ease: "sine.out" }, 62.2 + i * 0.3);
  });
  tl.to(cam, { scale: 2.3, duration: 5, ease: "power2.in" }, 60.4);

  tl.fromTo(q("[data-s5-t0]"), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 1, ease: "power3.out" }, 54.4)
    .fromTo(q("[data-s5-t1]"), { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 1.5, ease: "power3.out" }, 54.8)
    .to(q("[data-s5-t0], [data-s5-t1]"), { autoAlpha: 0, y: -30, duration: 1.2, ease: "power2.in" }, 62.6)
    .to(scene, { autoAlpha: 0, duration: 1.6, ease: "none" }, 64.6);
}
