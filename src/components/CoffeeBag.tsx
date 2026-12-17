import { getRegion, type Product } from "@/lib/products";

/** Illustrated coffee bag drawn in SVG, coloured by the product's region. */
export function CoffeeBag({
  product,
  className = "",
}: {
  product: Pick<Product, "name" | "region" | "type" | "roast">;
  className?: string;
}) {
  const region = getRegion(product.region);
  const id = `bag-${product.region}-${product.type.replace(/\s/g, "")}`;
  return (
    <svg
      viewBox="0 0 240 320"
      className={className}
      role="img"
      aria-label={`${product.name} coffee bag`}
    >
      <defs>
        <linearGradient id={`${id}-body`} x1="0" x2="1">
          <stop offset="0" stopColor={region.color} />
          <stop offset="0.5" stopColor={region.color} stopOpacity="0.88" />
          <stop offset="1" stopColor="#000" stopOpacity="0.55" />
        </linearGradient>
        <linearGradient id={`${id}-shine`} x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.28" />
          <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <filter id={`${id}-shadow`} x="-20%" y="-10%" width="140%" height="140%">
          <feDropShadow dx="0" dy="14" stdDeviation="12" floodOpacity="0.5" />
        </filter>
      </defs>

      <g filter={`url(#${id}-shadow)`}>
        {/* bag body */}
        <path
          d="M34 44 L206 44 L218 292 Q218 304 206 304 L34 304 Q22 304 22 292 Z"
          fill={`url(#${id}-body)`}
        />
        {/* top fold */}
        <path d="M34 44 L206 44 L204 70 L36 70 Z" fill="#000" opacity="0.28" />
        <rect x="34" y="40" width="172" height="8" rx="3" fill="#e8b06a" />
        {/* shine */}
        <path
          d="M34 44 L206 44 L218 292 Q218 304 206 304 L34 304 Q22 304 22 292 Z"
          fill={`url(#${id}-shine)`}
        />
      </g>

      {/* label */}
      <rect x="52" y="108" width="136" height="150" rx="10" fill="#f4ead8" />
      <rect
        x="58"
        y="114"
        width="124"
        height="138"
        rx="7"
        fill="none"
        stroke={region.color}
        strokeWidth="1.2"
        opacity="0.5"
      />
      {/* bean mark */}
      <g transform="translate(120 142)">
        <ellipse rx="13" ry="18" fill={region.color} transform="rotate(25)" />
        <path
          d="M-3 -16 Q6 0 -3 16"
          stroke="#f4ead8"
          strokeWidth="2.4"
          fill="none"
          transform="rotate(25)"
        />
      </g>
      <text
        x="120"
        y="188"
        textAnchor="middle"
        fontFamily="Georgia, serif"
        fontSize="19"
        fontWeight="700"
        fill="#1d1712"
      >
        {region.name.toUpperCase()}
      </text>
      <text
        x="120"
        y="204"
        textAnchor="middle"
        fontFamily="system-ui, sans-serif"
        fontSize="8.5"
        letterSpacing="2"
        fill="#6b5a46"
      >
        {product.type.toUpperCase()}
      </text>
      <line x1="84" x2="156" y1="216" y2="216" stroke="#d4934a" strokeWidth="1" />
      <text
        x="120"
        y="236"
        textAnchor="middle"
        fontFamily="system-ui, sans-serif"
        fontSize="8"
        letterSpacing="2.4"
        fill="#6b5a46"
      >
        {product.roast.toUpperCase()} ROAST
      </text>
    </svg>
  );
}
