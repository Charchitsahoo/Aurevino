"use client";

import { CoffeeBag } from "@/components/CoffeeBag";
import type { Product } from "@/lib/products";
import { Bean } from "../Defs";
import { CeramicCup } from "../CeramicCup";
import { LANDSCAPES, Landscape } from "../Landscape";
import { BarBackdrop, BarEquipment } from "../scenes/Brew";
import { RoasterMachine } from "../scenes/Roastery";
import { MapSvg } from "../scenes/Regions";

/**
 * The whole journey happens inside one coffee shop. The shop is a single long
 * interior, laid out left to right in "stations" of 1600 × 900 world units:
 *
 *   0 window onto the hills · 1 bean jars · 2 wall map · 3 roaster
 *   4 espresso bar · 5 retail shelf · 6 window seats and the final table
 *
 * One camera moves through it. All coordinates below are world units.
 */
export const STATION_W = 1600;
export const STATIONS = 7;
export const WORLD_W = STATION_W * STATIONS;
export const st = (i: number, x: number) => i * STATION_W + x;

/** Points the camera aims at. */
export const SPOTS = {
  heroBag: { x: st(0, 1060), y: 500 },
  heroJar: { x: st(1, 800), y: 430 },
  map: { x: st(2, 536), y: 52, w: 528, h: 576 }, // inner picture of the framed wall map
  drum: { x: st(3, 820), y: 435 },
  cup: { x: st(4, 1070), y: 588 },
  bags: [320, 620, 920, 1220].map((x) => ({ x: st(5, x), y: 470 })),
  tableCup: { x: st(6, 1250), y: 640 },
};

/** Shared paints for every station, so the room reads as one continuous space. */
export function ShopDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden focusable="false">
      <defs>
        <linearGradient id="sh-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#120c08" />
          <stop offset="0.55" stopColor="#24180f" />
          <stop offset="0.7" stopColor="#2a1c12" />
        </linearGradient>
        <linearGradient id="sh-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3d2716" />
          <stop offset="1" stopColor="#0c0704" />
        </linearGradient>
        <linearGradient id="sh-wood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8a5a34" />
          <stop offset="0.35" stopColor="#5a371e" />
          <stop offset="1" stopColor="#2a180c" />
        </linearGradient>
        <linearGradient id="sh-woodv" x1="0" x2="1">
          <stop offset="0" stopColor="#3a2414" />
          <stop offset="0.5" stopColor="#6b4428" />
          <stop offset="1" stopColor="#2a180c" />
        </linearGradient>
        <linearGradient id="sh-brass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f0c27a" />
          <stop offset="0.5" stopColor="#a8722e" />
          <stop offset="1" stopColor="#5a3a14" />
        </linearGradient>
        <radialGradient id="sh-lamp" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffcf8a" stopOpacity="0.5" />
          <stop offset="1" stopColor="#ffcf8a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sh-cone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd9a0" stopOpacity="0.18" />
          <stop offset="1" stopColor="#ffd9a0" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="sh-shaft" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe2b0" stopOpacity="0.32" />
          <stop offset="1" stopColor="#ffe2b0" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="sh-glass" x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.16" />
          <stop offset="0.2" stopColor="#fff" stopOpacity="0.04" />
          <stop offset="0.8" stopColor="#fff" stopOpacity="0.02" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.12" />
        </linearGradient>
        <linearGradient id="sh-daylight" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff3d6" />
          <stop offset="0.6" stopColor="#f0c584" />
          <stop offset="1" stopColor="#c48a48" />
        </linearGradient>
        <pattern id="sh-beans-r" width="46" height="40" patternUnits="userSpaceOnUse">
          <rect width="46" height="40" fill="#24140b" />
          <use href="#bean-r" x="0" y="0" width="22" height="30" transform="rotate(25 11 15)" />
          <use href="#bean-r" x="22" y="6" width="22" height="30" transform="rotate(-40 33 21)" />
          <use href="#bean-r" x="10" y="18" width="22" height="30" transform="rotate(80 21 33)" />
        </pattern>
        <pattern id="sh-beans-g" width="46" height="40" patternUnits="userSpaceOnUse">
          <rect width="46" height="40" fill="#3a3d24" />
          <use href="#bean-g" x="0" y="0" width="22" height="30" transform="rotate(25 11 15)" />
          <use href="#bean-g" x="22" y="6" width="22" height="30" transform="rotate(-40 33 21)" />
          <use href="#bean-g" x="10" y="18" width="22" height="30" transform="rotate(80 21 33)" />
        </pattern>
      </defs>
    </svg>
  );
}

/** Wall, panelling, ceiling beam, floor and two pendant lamps: the same in every station. */
function Shell({ lamps = [400, 1200] }: { lamps?: number[] }) {
  return (
    <svg viewBox="0 -220 1600 1340" className="absolute left-0 top-[-220px] h-[1340px] w-[1600px]" aria-hidden>
      <rect x="-2" y="-220" width="1604" height="960" fill="url(#sh-wall)" />
      <rect x="-2" y="-220" width="1604" height="200" fill="#0d0805" />
      <rect x="-2" y="-30" width="1604" height="26" fill="#1c120b" />
      <rect x="-2" y="560" width="1604" height="160" fill="#20150d" />
      {Array.from({ length: 21 }, (_, i) => (
        <line key={i} x1={i * 80} y1="566" x2={i * 80} y2="720" stroke="#000" strokeOpacity="0.35" strokeWidth="2" />
      ))}
      <rect x="-2" y="556" width="1604" height="8" fill="url(#sh-brass)" opacity="0.5" />
      <rect x="-2" y="720" width="1604" height="400" fill="url(#sh-floor)" />
      {[742, 772, 812, 864, 930, 1010].map((y) => (
        <line key={y} x1="-2" y1={y} x2="1602" y2={y} stroke="#000" strokeOpacity="0.22" strokeWidth="2" />
      ))}
      {lamps.map((x) => (
        <g key={x}>
          <line x1={x} y1="-20" x2={x} y2="60" stroke="#0a0705" strokeWidth="3" />
          <path d={`M${x} 90 L${x - 360} 1000 L${x + 360} 1000 Z`} fill="url(#sh-cone)" />
          <ellipse cx={x} cy="98" rx="210" ry="170" fill="url(#sh-lamp)" />
          <path d={`M${x - 46} 96 L${x - 16} 58 L${x + 16} 58 L${x + 46} 96 Z`} fill="#1a120c" />
          <ellipse cx={x} cy="98" rx="16" ry="6" fill="#fff1d6" />
        </g>
      ))}
    </svg>
  );
}

function Station({ i, children, lamps }: { i: number; children?: React.ReactNode; lamps?: number[] }) {
  return (
    <div data-station={i} className="absolute top-0 h-[900px] w-[1600px]" style={{ left: i * STATION_W }}>
      <Shell lamps={lamps} />
      {children}
    </div>
  );
}

function Plant({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-46 0 h92 l-12 90 h-68 z" fill="#5a3820" />
      <rect x="-50" y="-6" width="100" height="12" rx="4" fill="#6b4428" />
      {[-62, -36, -12, 12, 36, 62, -48, 48, 0].map((a, k) => (
        <ellipse key={k} rx="18" ry={74 + (k % 3) * 14} fill={k % 2 ? "#2f5a28" : "#1f3a1c"} transform={`rotate(${a}) translate(0 -${60 + (k % 3) * 12})`} />
      ))}
    </g>
  );
}

function Sack({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-70 40 Q-80 -30 -50 -50 Q0 -64 50 -50 Q80 -30 70 40 Q0 56 -70 40 Z" fill="#6b5536" />
      <path d="M-50 -50 Q0 -36 50 -50" stroke="#2a1d10" strokeWidth="3" fill="none" />
      <path d="M-40 -10 h80 M-44 12 h88" stroke="#3a2a18" strokeWidth="1.5" strokeDasharray="4 5" />
      <text y="6" textAnchor="middle" fontFamily="Georgia, serif" fontSize="13" letterSpacing="3" fill="#3a2a18">INDIA</text>
    </g>
  );
}

function Jar({ x, y, w, h, tone = "r" }: { x: number; y: number; w: number; h: number; tone?: "r" | "g" }) {
  const fillTop = y + h * 0.22;
  return (
    <g>
      <rect x={x} y={fillTop} width={w} height={h - h * 0.22} rx={w * 0.14} fill={`url(#sh-beans-${tone})`} />
      <rect x={x} y={y} width={w} height={h} rx={w * 0.14} fill="url(#sh-glass)" stroke="#e8dcc6" strokeOpacity="0.35" strokeWidth="2" />
      <rect x={x + w * 0.08} y={y - h * 0.07} width={w * 0.84} height={h * 0.09} rx="4" fill="url(#sh-brass)" />
      <rect x={x + w * 0.12} y={y + h * 0.08} width={w * 0.08} height={h * 0.7} rx="3" fill="#fff" opacity="0.12" />
    </g>
  );
}

/* ---------------- stations ---------------- */

/** 0 · the big window onto the hills, with the hero bag on a plinth. */
function WindowStation({ hero }: { hero: Product | null }) {
  return (
    <Station i={0} lamps={[]}>
      {/* the view outside */}
      <div className="absolute left-[260px] top-[40px] h-[520px] w-[1080px] overflow-hidden" style={{ borderRadius: "540px 540px 0 0 / 190px 190px 0 0" }}>
        <Landscape id="win" preset={LANDSCAPES.estate} />
      </div>
      <svg viewBox="0 0 1600 900" className="absolute inset-0 h-[900px] w-[1600px] overflow-visible" aria-hidden>
        <path d="M260 560 V230 A540 190 0 0 1 1340 230 V560" fill="none" stroke="url(#sh-woodv)" strokeWidth="26" />
        <path d="M620 560 V60 M980 560 V60 M260 300 H1340" stroke="#2a1a10" strokeWidth="12" />
        <rect x="226" y="552" width="1148" height="22" rx="4" fill="url(#sh-wood)" />
        {/* daylight falling into the room */}
        <path d="M300 574 L1300 574 L1520 1000 L80 1000 Z" fill="url(#sh-shaft)" />
        <Plant x={130} y={640} s={1.1} />
        {/* display plinth for the hero bag */}
        <rect x="950" y="640" width="220" height="140" fill="url(#sh-woodv)" />
        <rect x="940" y="630" width="240" height="16" rx="3" fill="url(#sh-wood)" />
        <ellipse cx="1060" cy="636" rx="110" ry="10" fill="#000" opacity="0.45" />
      </svg>
      <div data-w-herobag className="absolute left-[950px] top-[345px] w-[220px] [perspective:1200px]">
        <div data-intro-bag data-tilt className="[transform-style:preserve-3d]">
          {hero && <CoffeeBag product={hero} className="w-full drop-shadow-[0_30px_30px_rgba(0,0,0,0.6)]" />}
        </div>
      </div>
    </Station>
  );
}

/** 1 · shelves of bean jars, the big jar on the counter, a coffee branch. */
function JarStation() {
  return (
    <Station i={1}>
      <svg viewBox="0 0 1600 900" className="absolute inset-0 h-[900px] w-[1600px] overflow-visible" aria-hidden>
        {[200, 360].map((y, r) => (
          <g key={y}>
            {Array.from({ length: 8 }, (_, k) => (
              <Jar key={k} x={200 + k * 150} y={y - 110} w={84} h={108} tone={(k + r) % 3 === 0 ? "g" : "r"} />
            ))}
            <rect x="170" y={y} width="1260" height="14" fill="url(#sh-wood)" />
            {[230, 800, 1370].map((bx) => <path key={bx} d={`M${bx} ${y + 14} v26 h-18`} stroke="#120c08" strokeWidth="6" fill="none" />)}
          </g>
        ))}
        {/* counter */}
        <rect x="260" y="600" width="1080" height="18" fill="url(#sh-wood)" />
        <rect x="280" y="618" width="1040" height="160" fill="#1a100a" />
        {Array.from({ length: 14 }, (_, k) => <line key={k} x1={300 + k * 76} y1="618" x2={300 + k * 76} y2="778" stroke="#000" strokeOpacity="0.4" strokeWidth="2" />)}
        {/* the big jar */}
        <ellipse cx="800" cy="602" rx="170" ry="14" fill="#000" opacity="0.5" />
        <Jar x={650} y={230} w={300} h={372} />
        {/* spilled beans and a sack */}
        <Sack x={430} y={556} s={0.9} />
        {[[520, 592, 20], [548, 596, -40], [575, 590, 70], [600, 597, 10]].map(([x, y, r], k) => (
          <use key={k} href="#bean-r" x={x - 9} y={y - 12} width="18" height="25" transform={`rotate(${r} ${x} ${y})`} />
        ))}
        {/* coffee branch in a vase */}
        <path d="M1120 600 q-40 0 -36 -60 q4 -40 36 -48 q32 8 36 48 q4 60 -36 60 Z" fill="#d9cbb3" />
        <path d="M1120 500 C 1100 400, 1160 330, 1130 220" stroke="#2a1a10" strokeWidth="6" fill="none" />
        {[[1110, 420, -30], [1150, 360, 30], [1120, 290, -40], [1160, 250, 20]].map(([x, y, r], k) => (
          <use key={k} href="#leaf" x={x - 50} y={y - 18} width="100" height="36" transform={`rotate(${r} ${x} ${y})`} />
        ))}
        {[[1132, 395], [1144, 404], [1126, 330], [1138, 338]].map(([x, y], k) => (
          <use key={k} href="#cherry" x={x - 9} y={y - 9} width="18" height="18" />
        ))}
      </svg>
    </Station>
  );
}

/** 2 · the framed map of India on the wall. */
function MapStation() {
  return (
    <Station i={2} lamps={[220, 1380]}>
      <svg viewBox="0 0 1600 900" className="absolute inset-0 h-[900px] w-[1600px] overflow-visible" aria-hidden>
        {/* picture lights */}
        <ellipse cx="800" cy="300" rx="520" ry="420" fill="url(#sh-lamp)" opacity="0.6" />
        <rect x="490" y="6" width="620" height="668" rx="6" fill="#000" opacity="0.45" transform="translate(10 14)" />
        <rect x="498" y="12" width="604" height="656" rx="6" fill="url(#sh-woodv)" />
        <rect x="528" y="44" width="544" height="592" fill="#0b0705" />
        {[[498, 12], [1086, 12], [498, 652], [1086, 652]].map(([x, y], k) => (
          <rect key={k} x={x} y={y} width="16" height="16" fill="url(#sh-brass)" />
        ))}
        <rect x="700" y="-8" width="200" height="10" rx="3" fill="url(#sh-brass)" />
        <rect x="660" y="692" width="280" height="34" rx="4" fill="url(#sh-brass)" />
        <text x="800" y="714" textAnchor="middle" fontFamily="Georgia, serif" fontSize="12" letterSpacing="3" fill="#2a1a0a">SIX REGIONS · ONE COUNTRY</text>
        <Plant x={300} y={650} />
        <Sack x={1300} y={690} s={0.9} />
        <Sack x={1390} y={700} s={0.8} />
      </svg>
      <div className="absolute left-[536px] top-[52px] h-[576px] w-[528px] bg-[radial-gradient(ellipse_at_50%_40%,#2b1d12,#140d08)]">
        <MapSvg id="m-wall" route={false} className="h-full w-full" />
        <div data-w-mapsegs className="absolute inset-0 opacity-0">
          <MapSvg id="m-wall2" className="h-full w-full" />
        </div>
      </div>
    </Station>
  );
}

/** 3 · the in-house drum roaster. */
function RoasterStation() {
  return (
    <Station i={3} lamps={[300]}>
      <svg viewBox="0 0 1600 900" className="absolute inset-0 h-[900px] w-[1600px] overflow-visible" aria-hidden>
        <Sack x={160} y={690} />
        <Sack x={300} y={700} />
        <Sack x={230} y={620} />
        <Sack x={1420} y={700} s={0.9} />
      </svg>
      <div data-anim-layer className="absolute inset-0 h-[900px] w-[1600px]">
        <RoasterMachine className="absolute inset-0 h-[900px] w-[1600px]" />
      </div>
    </Station>
  );
}

/** 4 · the espresso bar. */
function BarStation() {
  return (
    <Station i={4} lamps={[]}>
      <BarBackdrop className="absolute inset-0 h-[900px] w-[1600px]" />
      <svg viewBox="0 0 1600 900" className="absolute inset-0 h-[900px] w-[1600px] overflow-visible" aria-hidden>
        <rect x="0" y="900" width="1600" height="220" fill="url(#sh-floor)" />
      </svg>
      {/* timber pillars frame the bar so it reads as a nook of the same room */}
      <svg viewBox="0 0 1600 900" className="absolute inset-0 h-[900px] w-[1600px] overflow-visible" aria-hidden>
        {[-26, 1574].map((x) => (
          <g key={x}>
            <rect x={x} y="-220" width="52" height="1340" fill="url(#sh-woodv)" />
            <rect x={x - 6} y="-30" width="64" height="22" fill="#1c120b" />
          </g>
        ))}
      </svg>
      <div data-anim-layer className="absolute inset-0 h-[900px] w-[1600px]">
        <BarEquipment className="absolute inset-0 h-[900px] w-[1600px]" />
      </div>
    </Station>
  );
}

/** 5 · the retail shelf with the featured bags. */
function ShelfStation({ picks }: { picks: Product[] }) {
  return (
    <Station i={5} lamps={[]}>
      <svg viewBox="0 0 1600 900" className="absolute inset-0 h-[900px] w-[1600px] overflow-visible" aria-hidden>
        <text x="800" y="70" textAnchor="middle" fontFamily="Georgia, serif" fontSize="34" letterSpacing="14" fill="#e8b06a" opacity="0.75">AUREVINO · ROASTERS</text>
        <rect x="120" y="110" width="1360" height="610" fill="#1a110b" />
        {Array.from({ length: 18 }, (_, k) => <line key={k} x1={120 + k * 80} y1="110" x2={120 + k * 80} y2="720" stroke="#000" strokeOpacity="0.35" strokeWidth="2" />)}
        {/* upper shelf: cups and filter sets */}
        <rect x="120" y="320" width="1360" height="14" fill="url(#sh-wood)" />
        {Array.from({ length: 12 }, (_, k) => {
          const x = 170 + k * 108;
          return k % 3 === 1 ? (
            <g key={k}>
              <path d={`M${x} 270 h44 l-6 50 h-32 z`} fill="#c9b79a" />
              <path d={`M${x - 8} 314 h60 v6 h-60 z`} fill="#b9a68a" />
            </g>
          ) : (
            <path key={k} d={`M${x} 286 h46 l-5 34 h-36 z`} fill="#eadfca" opacity="0.85" />
          );
        })}
        {/* track spots over each bag */}
        {[320, 620, 920, 1220].map((x) => (
          <g key={x}>
            <rect x={x - 14} y="96" width="28" height="18" rx="4" fill="#0a0705" />
            <path d={`M${x - 10} 114 L${x - 150} 600 L${x + 150} 600 L${x + 10} 114 Z`} fill="url(#sh-cone)" />
            <ellipse cx={x} cy="600" rx="130" ry="12" fill="#ffd9a0" opacity="0.12" />
          </g>
        ))}
        <rect x="100" y="600" width="1400" height="20" fill="url(#sh-wood)" />
        <rect x="120" y="620" width="1360" height="100" fill="#160e08" />
      </svg>
      {picks.map((p, k) => (
        <div key={p.slug} data-w-bag className="absolute w-[190px] [perspective:1000px]" style={{ left: 320 + k * 300 - 95, top: 600 - 253 }}>
          <div data-tilt className="[transform-style:preserve-3d]">
            <CoffeeBag product={p} className="w-full drop-shadow-[0_24px_24px_rgba(0,0,0,0.65)]" />
          </div>
        </div>
      ))}
    </Station>
  );
}

/** 6 · window seats, a customer, and the table where the journey ends. */
function SeatingStation() {
  return (
    <Station i={6} lamps={[]}>
      <svg viewBox="0 0 1600 900" className="absolute inset-0 h-[900px] w-[1600px] overflow-visible" aria-hidden>
        {[180, 640].map((x) => (
          <g key={x}>
            <rect x={x} y="70" width="360" height="470" rx="6" fill="url(#sh-daylight)" />
            <path d={`M${x} 70 h360 v470 h-360 Z M${x + 180} 70 v470 M${x} 300 h360`} stroke="#2a1a10" strokeWidth="14" fill="none" />
            <path d={`M${x + 20} 540 L${x + 360} 540 L${x + 700} 1000 L${x + 200} 1000 Z`} fill="url(#sh-shaft)" />
          </g>
        ))}
        {/* shelves on the right */}
        {[230, 360, 490].map((y) => (
          <g key={y}>
            <rect x="1180" y={y} width="320" height="12" fill="#6b4428" />
            {[0, 1, 2, 3, 4].map((k) =>
              k % 2 ? (
                <path key={k} d={`M${1200 + k * 58} ${y - 30} h40 l-5 30 h-30 z`} fill="#eadfca" />
              ) : (
                <rect key={k} x={1196 + k * 58} y={y - 56} width="40" height="56" rx="7" fill={k === 2 ? "#8a5a34" : "#4a3020"} />
              ),
            )}
          </g>
        ))}
        {/* a customer at a window table */}
        <circle cx="460" cy="452" r="30" fill="#2a1a10" />
        <path d="M400 640 Q405 510 460 494 Q520 510 526 640 Z" fill="#3a2418" />
        <path d="M510 560 Q550 570 580 590" stroke="#3a2418" strokeWidth="20" strokeLinecap="round" />
        <rect x="330" y="600" width="380" height="16" rx="4" fill="#6b4428" />
        <path d="M500 616 v120 M380 616 l-20 130 M660 616 l20 130" stroke="#3a2418" strokeWidth="10" />
        <path d="M580 584 h30 l-4 16 h-22 z" fill="#eadfca" />
        <path d="M820 520 v220 M820 600 h90 v140 M910 520 v80" stroke="#2a1a10" strokeWidth="12" fill="none" />
        {/* the final table */}
        <ellipse cx="1250" cy="760" rx="300" ry="40" fill="#000" opacity="0.45" />
        <path d="M1225 740 h50 v260 h-50 z" fill="#2a180c" />
        <ellipse cx="1250" cy="712" rx="300" ry="58" fill="#3a2414" />
        <ellipse cx="1250" cy="704" rx="300" ry="58" fill="url(#sh-wood)" />
      </svg>
      <div className="absolute left-[1120px] top-[506px] w-[260px]">
        <CeramicCup id="w-cup" className="w-full" />
        <div data-w-bean className="absolute bottom-[8%] right-[-18%]">
          <Bean size={30} style={{ transform: "rotate(-30deg)" }} />
        </div>
      </div>
    </Station>
  );
}

export function ShopWorld({ hero, picks }: { hero: Product | null; picks: Product[] }) {
  return (
    <>
      <ShopDefs />
      <WindowStation hero={hero} />
      <JarStation />
      <MapStation />
      <RoasterStation />
      <BarStation />
      <ShelfStation picks={picks} />
      <SeatingStation />
    </>
  );
}
