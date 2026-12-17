import type { gsap } from "gsap";

export type Q = (selector: string) => HTMLElement[];

/** What every scene's timeline builder receives. Positions are in percent of the journey. */
export interface SceneCtx {
  tl: gsap.core.Timeline;
  q: Q;
  /** viewport size, read lazily so values stay right after a resize/refresh */
  W: () => number;
  H: () => number;
}

/**
 * Where a point of a 1600×900 viewBox lands on screen when the SVG is drawn with
 * preserveAspectRatio="xMidYMid slice" over the full viewport.
 */
export function vbPoint(x: number, y: number, W: number, H: number) {
  const k = Math.max(W / 1600, H / 900);
  return { x: (W - 1600 * k) / 2 + x * k, y: (H - 900 * k) / 2 + y * k };
}

/**
 * Staggered fromTo, written as one tween per element so every element's starting
 * state is rendered immediately (a scrubbed timeline must never flash end states).
 */
export function staggerFromTo(
  tl: gsap.core.Timeline,
  els: Element[],
  from: gsap.TweenVars,
  to: gsap.TweenVars,
  at: number,
  gap: number,
) {
  els.forEach((el, i) => tl.fromTo(el, { ...from }, { ...to }, at + i * gap));
  return tl;
}
