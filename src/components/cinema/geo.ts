import type { RegionId } from "@/lib/products";

/** Map space used by the stylised India map (scene 03). */
export const MAP_W = 880;
export const MAP_H = 960;

const r1 = (n: number) => Math.round(n * 10) / 10;

/** Simple equirectangular projection, good enough for a stylised map. */
export function project(lat: number, lon: number): [number, number] {
  return [r1((lon - 67.5) * 27 + 30), r1((37.5 - lat) * 29 + 20)];
}

/** Rough outline of India, clockwise from Kutch (lat, lon). Stylised, not survey-grade. */
const OUTLINE: [number, number][] = [
  [23.6, 68.2], [24.3, 68.8], [24.4, 70.0], [24.9, 71.1], [25.9, 70.3], [26.9, 70.0],
  [27.9, 70.6], [28.6, 71.9], [29.6, 73.3], [30.4, 73.9], [31.1, 74.6], [32.0, 74.7],
  [32.6, 74.6], [33.3, 74.1], [34.3, 73.8], [34.9, 74.3], [35.4, 75.8], [35.7, 77.5],
  [35.3, 78.3], [34.2, 78.9], [33.2, 79.3], [32.4, 78.6], [31.6, 78.8], [31.0, 79.4],
  [30.2, 80.3], [29.4, 80.3], [28.7, 80.6], [28.4, 81.9], [27.6, 83.3], [27.4, 84.6],
  [26.6, 86.0], [26.4, 87.3], [26.5, 88.1], [27.1, 88.0], [28.0, 88.6], [27.4, 88.9],
  [26.9, 89.1], [26.7, 90.4], [26.8, 92.1], [27.4, 91.6], [27.8, 92.5], [28.1, 93.6],
  [28.7, 94.4], [29.3, 95.4], [29.0, 96.2], [28.4, 96.6], [28.2, 97.3], [27.5, 97.0],
  [27.0, 96.2], [26.6, 95.4], [25.7, 94.9], [24.8, 94.6], [23.9, 93.9], [23.0, 93.4],
  [22.1, 93.2], [21.9, 92.6], [22.9, 92.4], [23.7, 92.3], [24.3, 92.2], [24.9, 92.4],
  [25.1, 91.6], [25.2, 90.3], [25.6, 89.9], [26.2, 89.8], [26.3, 89.0], [25.6, 88.4],
  [25.2, 88.9], [24.4, 88.4], [23.6, 88.7], [22.9, 88.9], [22.0, 88.9], [21.6, 88.2],
  [21.6, 87.2], [21.0, 86.9], [20.3, 86.6], [19.6, 85.6], [19.0, 84.8], [18.2, 84.0],
  [17.5, 83.1], [16.7, 82.3], [16.3, 81.3], [15.8, 80.8], [15.1, 80.1], [13.9, 80.3],
  [13.0, 80.3], [12.2, 80.0], [11.4, 79.8], [10.3, 79.8], [9.9, 79.3], [9.2, 78.7],
  [8.8, 78.2], [8.1, 77.5], [8.4, 77.0], [9.0, 76.5], [9.9, 76.2], [10.9, 75.9],
  [11.8, 75.4], [12.9, 74.8], [13.9, 74.6], [14.9, 74.1], [15.7, 73.7], [16.8, 73.3],
  [17.9, 73.0], [19.0, 72.8], [20.0, 72.7], [20.9, 72.8], [21.7, 72.5], [22.3, 72.6],
  [22.0, 72.2], [21.3, 72.1], [20.8, 71.4], [20.9, 70.6], [21.4, 69.9], [22.2, 69.0],
  [22.5, 69.4], [22.7, 70.3], [23.0, 69.7], [22.9, 68.9], [23.4, 68.5],
];

/** Closed Catmull-Rom spline through the points, as cubic Béziers. */
function smoothClosed(pts: [number, number][]): string {
  const n = pts.length;
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1 = [r1(p1[0] + (p2[0] - p0[0]) / 6), r1(p1[1] + (p2[1] - p0[1]) / 6)];
    const c2 = [r1(p2[0] - (p3[0] - p1[0]) / 6), r1(p2[1] - (p3[1] - p1[1]) / 6)];
    d += ` C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${p2[0]},${p2[1]}`;
  }
  return d + "Z";
}

export const INDIA_PATH = smoothClosed(OUTLINE.map(([la, lo]) => project(la, lo)));

/** Approximate centre of each growing region. */
const REGION_LATLON: Record<RegionId, [number, number]> = {
  chikmagalur: [13.32, 75.77],
  coorg: [12.42, 75.74],
  wayanad: [11.69, 76.13],
  nilgiris: [11.41, 76.69],
  araku: [18.33, 82.87],
  northeast: [25.65, 93.0],
};

export const REGION_POINT = Object.fromEntries(
  Object.entries(REGION_LATLON).map(([id, [la, lo]]) => [id, project(la, lo)]),
) as Record<RegionId, [number, number]>;

/** Order the aerial camera visits the regions in (a sensible flight path). */
export const ROUTE: RegionId[] = ["chikmagalur", "coorg", "wayanad", "nilgiris", "araku", "northeast"];

/** How far the camera zooms in on each stop. */
export const ROUTE_ZOOM: Record<RegionId, number> = {
  chikmagalur: 2.7, coorg: 2.9, wayanad: 2.9, nilgiris: 2.8, araku: 2.2, northeast: 2.2,
};

/** Arcing golden segments between consecutive route stops. */
export const ROUTE_SEGMENTS: string[] = ROUTE.slice(1).map((id, i) => {
  const [x1, y1] = REGION_POINT[ROUTE[i]];
  const [x2, y2] = REGION_POINT[id];
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  const dx = x2 - x1, dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const bend = Math.min(80, len * 0.28);
  const cx = r1(mx - (dy / len) * bend), cy = r1(my + (dx / len) * bend);
  return `M${x1},${y1} Q${cx},${cy} ${x2},${y2}`;
});
