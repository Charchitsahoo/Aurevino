import { ridgePath, shadeTrees, shrubRows, terraces } from "./art";

export interface RidgeLayer {
  base: number;
  amp: number;
  seed: number;
  /** [top, bottom] fill colours */
  fill: [string, string];
  blur?: number;
  rows?: { count: number; size: number; color: string; light: string };
  trees?: { count: number; height: number; color: string };
  terraces?: { rows: number; gap: number; color: string };
}

export interface LandscapePreset {
  sky: string; // CSS background for the sky
  sun?: { x: string; y: string; color: string; size: string };
  layers: RidgeLayer[];
  mist?: { color: string; bands: { y: string; h: string; o: number; d: string }[] };
  shafts?: string; // colour of god-rays, if any
}

const B = (top: string, bottom: string): [string, string] => [top, bottom];

export const LANDSCAPES: Record<string, LandscapePreset> = {
  estate: {
    sky: "linear-gradient(180deg,#0c1411 0%,#1d2a22 34%,#6d5a3c 62%,#d49a55 78%,#2a2418 100%)",
    sun: { x: "70%", y: "58%", color: "rgba(244,196,120,0.55)", size: "70vmax" },
    shafts: "rgba(255,214,150,0.16)",
    layers: [
      { base: 520, amp: 70, seed: 1, fill: B("#6e6a52", "#3d4434"), blur: 2.5 },
      { base: 590, amp: 80, seed: 2.4, fill: B("#4d5a40", "#26331f"), blur: 1.2,
        trees: { count: 22, height: 70, color: "#2a3523" } },
      { base: 670, amp: 70, seed: 4.1, fill: B("#2f4428", "#162214"),
        rows: { count: 6, size: 15, color: "#1d2e18", light: "#3c5a2c" },
        trees: { count: 9, height: 190, color: "#121b0f" } },
      { base: 800, amp: 50, seed: 6.3, fill: B("#1b2a15", "#0a0f08"),
        rows: { count: 5, size: 34, color: "#0f180c", light: "#2c4220" } },
    ],
    mist: { color: "rgba(236,226,206,0.5)", bands: [
      { y: "52%", h: "16%", o: 0.55, d: "46s" }, { y: "64%", h: "12%", o: 0.4, d: "60s" },
    ] },
  },
  coorg: {
    sky: "linear-gradient(180deg,#0d1712 0%,#22382a 45%,#8ea374 80%,#2b3a24 100%)",
    sun: { x: "30%", y: "45%", color: "rgba(230,214,150,0.35)", size: "60vmax" },
    shafts: "rgba(240,230,180,0.12)",
    layers: [
      { base: 560, amp: 60, seed: 3, fill: B("#5d7258", "#33452f"), blur: 2 },
      { base: 650, amp: 70, seed: 5.2, fill: B("#2f4a2b", "#17261a"),
        rows: { count: 5, size: 14, color: "#1b3019", light: "#3f6334" },
        trees: { count: 14, height: 210, color: "#101a0e" } },
    ],
    mist: { color: "rgba(220,230,210,0.4)", bands: [{ y: "58%", h: "12%", o: 0.5, d: "50s" }] },
  },
  chikmagalur: {
    sky: "linear-gradient(180deg,#151b1a 0%,#3a4540 45%,#a9b4a6 78%,#3a443c 100%)",
    layers: [
      { base: 470, amp: 120, seed: 7, fill: B("#7d8a82", "#56645c"), blur: 3 },
      { base: 560, amp: 140, seed: 8.6, fill: B("#4f6156", "#2a3a30"), blur: 1.4 },
      { base: 700, amp: 110, seed: 9.9, fill: B("#2b3d2e", "#121c14"),
        rows: { count: 5, size: 13, color: "#18261a", light: "#38513a" } },
    ],
    mist: { color: "rgba(226,232,226,0.6)", bands: [
      { y: "44%", h: "18%", o: 0.65, d: "54s" }, { y: "60%", h: "14%", o: 0.5, d: "70s" },
    ] },
  },
  araku: {
    sky: "linear-gradient(180deg,#12160f 0%,#2b3a1e 40%,#c79a52 76%,#2f3320 100%)",
    sun: { x: "62%", y: "52%", color: "rgba(240,180,100,0.5)", size: "60vmax" },
    shafts: "rgba(255,206,140,0.14)",
    layers: [
      { base: 540, amp: 90, seed: 11, fill: B("#6a6b44", "#3e4528"), blur: 2 },
      { base: 640, amp: 90, seed: 12.5, fill: B("#3d5a26", "#1c2d12"),
        rows: { count: 6, size: 16, color: "#213a15", light: "#4f7a2c" } },
    ],
    mist: { color: "rgba(240,220,180,0.35)", bands: [{ y: "58%", h: "12%", o: 0.4, d: "48s" }] },
  },
  wayanad: {
    sky: "linear-gradient(180deg,#09110c 0%,#182a1c 50%,#4d6b48 80%,#14200f 100%)",
    layers: [
      { base: 430, amp: 110, seed: 14, fill: B("#35503a", "#1d3122"), blur: 2.2 },
      { base: 560, amp: 120, seed: 15.4, fill: B("#22401f", "#0f1f0d"),
        trees: { count: 30, height: 120, color: "#0d1a0b" } },
      { base: 720, amp: 70, seed: 16.8, fill: B("#163014", "#081207"),
        rows: { count: 5, size: 22, color: "#0f210c", light: "#2f5226" } },
    ],
    mist: { color: "rgba(200,220,200,0.35)", bands: [{ y: "50%", h: "14%", o: 0.45, d: "58s" }] },
  },
  nilgiris: {
    sky: "linear-gradient(180deg,#0b1220 0%,#1c2b3d 40%,#7f9bb5 76%,#1a2533 100%)",
    layers: [
      { base: 450, amp: 130, seed: 18, fill: B("#7088a3", "#4a5f78"), blur: 2.6 },
      { base: 540, amp: 120, seed: 19.3, fill: B("#4b6280", "#2b3b52"), blur: 1.2 },
      { base: 680, amp: 100, seed: 20.7, fill: B("#273a4c", "#101a24"),
        rows: { count: 5, size: 13, color: "#1a2a2c", light: "#34504a" } },
    ],
    mist: { color: "rgba(210,224,240,0.55)", bands: [
      { y: "46%", h: "16%", o: 0.6, d: "62s" }, { y: "62%", h: "12%", o: 0.45, d: "74s" },
    ] },
  },
  northeast: {
    sky: "linear-gradient(180deg,#121119 0%,#2b2a35 40%,#b8a9a0 76%,#2a2622 100%)",
    layers: [
      { base: 420, amp: 150, seed: 22, fill: B("#8a8590", "#5d5a66"), blur: 3 },
      { base: 540, amp: 150, seed: 23.5, fill: B("#4f5a4e", "#2a3229"), blur: 1.4,
        terraces: { rows: 9, gap: 26, color: "rgba(160,170,140,0.25)" } },
      { base: 700, amp: 110, seed: 24.9, fill: B("#2c3a27", "#121a10"),
        terraces: { rows: 7, gap: 30, color: "rgba(120,150,100,0.3)" } },
    ],
    mist: { color: "rgba(230,224,220,0.6)", bands: [
      { y: "40%", h: "20%", o: 0.7, d: "66s" }, { y: "58%", h: "14%", o: 0.5, d: "80s" },
    ] },
  },
};

/**
 * A painted hillside built from stacked ridge layers. Each ridge is its own
 * composited layer (data-depth) so the camera can push through them with cheap,
 * GPU-friendly transforms.
 */
export function Landscape({ id, preset }: { id: string; preset: LandscapePreset }) {
  const p = preset;
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden>
      <div data-depth="sky" className="absolute inset-0" style={{ background: p.sky }} />
      {p.sun && (
        <div
          data-depth="sun"
          className="absolute rounded-full"
          style={{
            left: p.sun.x, top: p.sun.y, width: p.sun.size, height: p.sun.size,
            transform: "translate(-50%,-50%)",
            background: `radial-gradient(circle, ${p.sun.color} 0%, transparent 62%)`,
          }}
        />
      )}
      {p.layers.map((l, i) => {
        const trees = l.trees && shadeTrees(l.base, l.amp, l.seed, l.trees.count, l.trees.height);
        return (
          <div key={i} data-depth={i} className="absolute inset-0 will-change-transform">
            <svg
              viewBox="0 0 1600 900"
              preserveAspectRatio="xMidYMax slice"
              className="absolute inset-0 h-full w-full"
              style={l.blur ? { filter: `blur(${l.blur}px)` } : undefined}
            >
              <defs>
                <linearGradient id={`${id}-g${i}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor={l.fill[0]} />
                  <stop offset="1" stopColor={l.fill[1]} />
                </linearGradient>
              </defs>
              {trees && (
                <g>
                  <path d={trees.trunks} stroke={l.trees!.color} strokeWidth={l.trees!.height > 150 ? 3 : 1.6} fill="none" />
                  <path d={trees.crowns} fill={l.trees!.color} opacity="0.9" />
                </g>
              )}
              <path d={ridgePath(l.base, l.amp, l.seed)} fill={`url(#${id}-g${i})`} />
              {l.terraces && (
                <path d={terraces(l.base, l.amp, l.seed, l.terraces.rows, l.terraces.gap)} stroke={l.terraces.color} strokeWidth="1.4" fill="none" />
              )}
              {l.rows && (
                <>
                  <path d={shrubRows(l.base, l.amp, l.seed, l.rows.count, l.rows.size)} fill={l.rows.color} />
                  <path
                    d={shrubRows(l.base - l.rows.size * 0.22, l.amp, l.seed, l.rows.count, l.rows.size * 0.62)}
                    fill={l.rows.light}
                    opacity="0.55"
                  />
                </>
              )}
            </svg>
          </div>
        );
      })}
      {p.shafts && (
        <div
          data-depth="shafts"
          className="absolute inset-0 mix-blend-screen"
          style={{
            background: `repeating-linear-gradient(112deg, transparent 0 7%, ${p.shafts} 9%, transparent 13%, transparent 22%)`,
            maskImage: "linear-gradient(180deg, black 0%, black 40%, transparent 80%)",
            WebkitMaskImage: "linear-gradient(180deg, black 0%, black 40%, transparent 80%)",
          }}
        />
      )}
      {p.mist?.bands.map((b, i) => (
        <div
          key={i}
          data-depth="mist"
          className="cine-drift absolute -inset-x-[20%]"
          style={{
            top: b.y, height: b.h, opacity: b.o,
            background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${p.mist!.color}, transparent 70%)`,
            filter: "blur(18px)",
            ["--d" as string]: b.d,
          }}
        />
      ))}
    </div>
  );
}
