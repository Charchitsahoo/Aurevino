/**
 * Deterministic path builders for the painted environments. Everything is rounded
 * to one decimal so the server and the browser produce identical markup.
 */
export const VB_W = 1600;
export const VB_H = 900;

const r1 = (n: number) => Math.round(n * 10) / 10;

/** Height of a hill ridge at x: a sum of sines gives soft, natural-looking slopes. */
export function ridgeY(x: number, base: number, amp: number, seed: number) {
  const s = seed * 1.7;
  return (
    base -
    amp *
      (0.55 * Math.sin(x * 0.0021 + s) +
        0.3 * Math.sin(x * 0.0057 + s * 2.3) +
        0.15 * Math.sin(x * 0.013 + s * 3.1))
  );
}

/** Closed silhouette of a ridge from the left edge to the right edge, down to the floor. */
export function ridgePath(base: number, amp: number, seed: number, floor = VB_H) {
  let d = `M-20,${floor} L-20,${r1(ridgeY(-20, base, amp, seed))}`;
  for (let x = 0; x <= VB_W + 20; x += 20) d += ` L${x},${r1(ridgeY(x, base, amp, seed))}`;
  return d + ` L${VB_W + 20},${floor} Z`;
}

/** Ellipse as a path fragment (so hundreds of shrubs become one element). */
function ellipse(cx: number, cy: number, rx: number, ry: number) {
  return `M${r1(cx - rx)},${r1(cy)} a${r1(rx)},${r1(ry)} 0 1,0 ${r1(rx * 2)},0 a${r1(rx)},${r1(ry)} 0 1,0 ${r1(-rx * 2)},0`;
}

/** Rows of coffee shrubs that follow the slope of a ridge. */
export function shrubRows(base: number, amp: number, seed: number, rows: number, size: number) {
  let d = "";
  for (let k = 0; k < rows; k++) {
    const offset = 14 + k * size * 1.35;
    const step = size * 1.55;
    const shift = (k % 2) * step * 0.5;
    for (let x = -size + shift; x < VB_W + size; x += step) {
      const wobble = Math.sin(x * 0.07 + k * 3 + seed) * size * 0.18;
      const y = ridgeY(x, base, amp, seed) + offset + wobble;
      d += ellipse(x, y, size * (0.82 + 0.12 * Math.sin(x + k)), size * 0.52);
    }
  }
  return d;
}

/** Tall, sparse shade trees (silver oak) standing above the shrubs. */
export function shadeTrees(base: number, amp: number, seed: number, count: number, height: number) {
  let trunks = "";
  let crowns = "";
  for (let i = 0; i < count; i++) {
    const x = ((i + 0.5) / count) * VB_W + Math.sin(i * 12.9 + seed) * (VB_W / count) * 0.35;
    const y = ridgeY(x, base, amp, seed) + 18;
    const h = height * (0.75 + 0.35 * Math.abs(Math.sin(i * 7.1 + seed)));
    trunks += `M${r1(x)},${r1(y)} L${r1(x + Math.sin(i) * 4)},${r1(y - h)} `;
    for (let c = 0; c < 5; c++) {
      const cy = y - h * (0.55 + c * 0.11);
      const cx = x + Math.sin(i * 3 + c * 2.1) * h * 0.12;
      crowns += ellipse(cx, cy, h * (0.1 - c * 0.008), h * 0.06);
    }
  }
  return { trunks, crowns };
}

/** Terraced contour lines for the North East highlands. */
export function terraces(base: number, amp: number, seed: number, rows: number, gap: number) {
  let d = "";
  for (let k = 1; k <= rows; k++) {
    d += `M-20,${r1(ridgeY(-20, base, amp, seed) + k * gap)}`;
    for (let x = 0; x <= VB_W + 20; x += 40) d += ` L${x},${r1(ridgeY(x, base, amp, seed) + k * gap)}`;
    d += " ";
  }
  return d;
}
