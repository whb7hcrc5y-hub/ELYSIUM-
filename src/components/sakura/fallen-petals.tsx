/**
 * A small, natural drift of fallen petals lying beneath the wordmark — the
 * quiet echo of the opening scene. Static SVG (no animation, no JS); petals
 * lie at different angles and depths (flattened = lying on the surface).
 */
const PETALS: Array<{ x: number; y: number; r: number; flat: number; s: number; tone: 0 | 1 | 2 }> = [
  { x: 30, y: 14, r: 18, flat: 0.45, s: 1, tone: 0 },
  { x: 56, y: 17, r: -34, flat: 0.4, s: 0.85, tone: 1 },
  { x: 80, y: 12, r: 62, flat: 0.5, s: 1.1, tone: 2 },
  { x: 104, y: 18, r: -12, flat: 0.42, s: 0.95, tone: 0 },
  { x: 118, y: 13, r: 104, flat: 0.48, s: 0.75, tone: 1 },
  { x: 140, y: 16, r: 28, flat: 0.44, s: 1.05, tone: 2 },
  { x: 166, y: 13, r: -58, flat: 0.5, s: 0.8, tone: 0 },
  { x: 188, y: 18, r: 8, flat: 0.4, s: 0.95, tone: 1 },
  { x: 92, y: 9, r: -80, flat: 0.55, s: 0.65, tone: 2 },
];

const PETAL = "M0 6 C -4.6 2.6, -4.3 -4.3, -1.3 -6 Q -0.5 -5.6 0 -4.7 Q 0.5 -5.6 1.3 -6 C 4.3 -4.3, 4.6 2.6, 0 6 Z";

export function FallenPetals({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 218 28" className={className} aria-hidden focusable="false">
      <defs>
        {[
          ["#c4456c", "#ee9ab0", "#fbd6df"],
          ["#a8304f", "#e47a96", "#f6bccb"],
          ["#b03a5e", "#f0a3b8", "#fde7ec"],
        ].map(([a, b, c], i) => (
          <linearGradient key={i} id={`fallen-${i}`} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor={a} />
            <stop offset="0.45" stopColor={b} />
            <stop offset="1" stopColor={c} />
          </linearGradient>
        ))}
      </defs>
      {PETALS.map((p, i) => (
        <g key={i} transform={`translate(${p.x} ${p.y}) scale(${p.s} ${p.s * p.flat}) rotate(${p.r})`} opacity={0.9}>
          <path d={PETAL} fill={`url(#fallen-${p.tone})`} />
        </g>
      ))}
    </svg>
  );
}
