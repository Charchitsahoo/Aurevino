"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

const INTERACTIVE = "a, button, [role='button'], label, summary, [data-cursor]";
const FIELD = "input, textarea, select, [contenteditable='true']";

/**
 * A quiet two-part cursor for desktop: a small dot that tracks exactly and a ring
 * that follows with a little lag and opens up over anything clickable. It never
 * takes pointer events, and it is off on touch screens and with reduced motion.
 */
export function CustomCursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || calm || !dot.current || !ring.current) return;
    const html = document.documentElement;
    const d = dot.current, r = ring.current;
    const dx = gsap.quickTo(d, "x", { duration: 0.08, ease: "power3.out" });
    const dy = gsap.quickTo(d, "y", { duration: 0.08, ease: "power3.out" });
    const rx = gsap.quickTo(r, "x", { duration: 0.45, ease: "power3.out" });
    const ry = gsap.quickTo(r, "y", { duration: 0.45, ease: "power3.out" });
    let shown = false;
    let mode = "";

    const setMode = (m: string) => {
      if (m === mode) return;
      mode = m;
      gsap.to(r, {
        scale: m === "link" ? 1.9 : m === "down" ? 0.75 : 1,
        backgroundColor: m === "link" ? "rgba(232,176,106,0.14)" : "rgba(232,176,106,0)",
        borderColor: m === "link" ? "rgba(232,176,106,0.9)" : "rgba(244,234,216,0.45)",
        duration: 0.35,
        ease: "power3.out",
      });
      gsap.to(d, { scale: m === "link" ? 0 : 1, duration: 0.25 });
      gsap.to([d, r], { autoAlpha: m === "field" ? 0 : 1, duration: 0.2 });
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (!shown) {
        shown = true;
        html.classList.add("has-cursor");
        gsap.set([d, r], { x: e.clientX, y: e.clientY });
        gsap.to([d, r], { autoAlpha: 1, duration: 0.3 });
      }
      dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY);
      const t = e.target as Element | null;
      if (t?.closest?.(FIELD)) setMode("field");
      else if (t?.closest?.(INTERACTIVE)) setMode("link");
      else if (mode !== "down") setMode("");
    };
    const down = () => mode !== "field" && setMode("down");
    const up = () => mode === "down" && setMode("");
    const leave = () => {
      shown = false;
      gsap.to([d, r], { autoAlpha: 0, duration: 0.2 });
    };

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      html.classList.remove("has-cursor");
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <>
      <div
        ref={ring}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[70] -ml-5 -mt-5 h-10 w-10 rounded-full border border-cream/45 opacity-0"
      />
      <div
        ref={dot}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[70] -ml-[3px] -mt-[3px] h-1.5 w-1.5 rounded-full bg-crema opacity-0"
      />
    </>
  );
}
