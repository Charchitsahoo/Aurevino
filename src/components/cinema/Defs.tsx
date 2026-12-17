/**
 * Shared SVG definitions for the journey: shaded coffee beans (roasted and green)
 * as reusable symbols, and a few common gradients. Rendered once, hidden.
 */
export function CinemaDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden focusable="false">
      <defs>
        <radialGradient id="cb-roast" cx="0.36" cy="0.3" r="0.85">
          <stop offset="0" stopColor="#8a5a36" />
          <stop offset="0.45" stopColor="#5a3520" />
          <stop offset="1" stopColor="#24140b" />
        </radialGradient>
        <radialGradient id="cb-green" cx="0.36" cy="0.3" r="0.85">
          <stop offset="0" stopColor="#c8c89a" />
          <stop offset="0.5" stopColor="#8f9566" />
          <stop offset="1" stopColor="#4c5233" />
        </radialGradient>
        <radialGradient id="cb-cherry" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#ff7a6a" />
          <stop offset="0.5" stopColor="#b3231c" />
          <stop offset="1" stopColor="#4a0907" />
        </radialGradient>
        <linearGradient id="cb-crease" x1="0" x2="1">
          <stop offset="0" stopColor="#120a05" />
          <stop offset="1" stopColor="#3a2414" />
        </linearGradient>
        <symbol id="bean-r" viewBox="-16 -22 32 44">
          <ellipse rx="14" ry="20" fill="url(#cb-roast)" />
          <path d="M-2 -18 C 7 -8, -7 8, 2 18" stroke="url(#cb-crease)" strokeWidth="3" fill="none" strokeLinecap="round" />
          <ellipse cx="-6" cy="-9" rx="3.2" ry="6.5" fill="#fff" opacity="0.12" />
        </symbol>
        <symbol id="bean-g" viewBox="-16 -22 32 44">
          <ellipse rx="14" ry="20" fill="url(#cb-green)" />
          <path d="M-2 -18 C 7 -8, -7 8, 2 18" stroke="#3f4428" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <ellipse cx="-6" cy="-9" rx="3.2" ry="6.5" fill="#fff" opacity="0.18" />
        </symbol>
        <symbol id="cherry" viewBox="-12 -12 24 24">
          <circle r="11" fill="url(#cb-cherry)" />
          <ellipse cx="-4" cy="-4" rx="3" ry="2" fill="#fff" opacity="0.35" />
        </symbol>
        <symbol id="leaf" viewBox="-40 -14 80 28">
          <path d="M-38 0 C -20 -16, 20 -16, 38 0 C 20 14, -20 14, -38 0 Z" fill="#1f3a1c" />
          <path d="M-38 0 C -20 -16, 20 -16, 38 0" fill="#2f5a28" opacity="0.7" />
          <path d="M-36 0 L 36 0" stroke="#0f220d" strokeWidth="1.2" />
        </symbol>
      </defs>
    </svg>
  );
}

/** A single bean drawn from the shared symbol. */
export function Bean({
  size = 30,
  tone = "r",
  className,
  style,
}: {
  size?: number;
  tone?: "r" | "g";
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <svg width={size} height={size * 1.375} className={className} style={style} aria-hidden>
      <use href={`#bean-${tone}`} />
    </svg>
  );
}
