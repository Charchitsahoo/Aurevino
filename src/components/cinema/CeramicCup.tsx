/** A ceramic cup of black coffee on a saucer, seen at a gentle three-quarter angle. */
export function CeramicCup({ id, className, steam = true }: { id: string; className?: string; steam?: boolean }) {
  return (
    <svg viewBox="0 0 320 260" className={className} aria-hidden>
      <defs>
        <linearGradient id={`${id}-body`} x1="0" x2="1">
          <stop offset="0" stopColor="#fdf7ea" />
          <stop offset="0.55" stopColor="#eadfca" />
          <stop offset="1" stopColor="#9c8c72" />
        </linearGradient>
        <radialGradient id={`${id}-coffee`} cx="0.42" cy="0.4" r="0.7">
          <stop offset="0" stopColor="#c48446" />
          <stop offset="0.35" stopColor="#7a4420" />
          <stop offset="1" stopColor="#2a1208" />
        </radialGradient>
        <radialGradient id={`${id}-shadow`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#000" stopOpacity="0.55" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="160" cy="232" rx="150" ry="26" fill={`url(#${id}-shadow)`} />
      <ellipse cx="160" cy="218" rx="132" ry="26" fill="#bfb199" />
      <ellipse cx="160" cy="213" rx="132" ry="24" fill={`url(#${id}-body)`} />
      <ellipse cx="160" cy="210" rx="70" ry="12" fill="#cbbda3" />
      <path d="M234 124 q50 -8 46 32 q-4 34 -56 34" fill="none" stroke={`url(#${id}-body)`} strokeWidth="15" strokeLinecap="round" />
      <path d="M72 104 Q74 196 160 206 Q246 196 248 104 Z" fill={`url(#${id}-body)`} />
      <ellipse cx="160" cy="104" rx="88" ry="20" fill="#f6eedd" />
      <ellipse cx="160" cy="106" rx="80" ry="16" fill={`url(#${id}-coffee)`} />
      <ellipse cx="138" cy="101" rx="26" ry="4" fill="#f2c890" opacity="0.35" />
      {steam && (
        <g className="cine-steam" fill="none" stroke="#f4ead8" strokeWidth="6" strokeLinecap="round" opacity="0.55">
          <path d="M130 86 c-16 -26 16 -46 0 -78" />
          <path d="M160 80 c16 -28 -14 -50 4 -86" style={{ animationDelay: "1.1s" }} />
          <path d="M190 86 c-12 -22 12 -40 -2 -70" style={{ animationDelay: "2.2s" }} />
        </g>
      )}
    </svg>
  );
}
