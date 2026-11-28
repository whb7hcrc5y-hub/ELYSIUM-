/*
 * Hand-composed sakura branch — crimson & bordeaux blossoms on dark bark.
 * Depth comes from gradients (bark light/shade, petal base-to-edge) rather
 * than filters, so it stays cheap. Three twig groups sway independently and
 * very slightly; all motion stops for prefers-reduced-motion.
 * All coordinates are fixed numbers so server and client render identically.
 */
import type { CSSProperties } from "react";

type Blossom = { x: number; y: number; r: number; rot: number; open?: number };
type Bud = [x: number, y: number, rot: number];

interface Twig {
  origin: [number, number];
  duration: number;
  delay: number;
  paths: Array<{ d: string; w: number }>;
  blossoms: Blossom[];
  buds: Bud[];
}

const LIMB = [
  { d: "M700 52 C 610 70, 540 112, 470 176", w: 13 },
  { d: "M470 176 C 410 232, 350 300, 300 380", w: 9 },
  { d: "M300 380 C 250 460, 190 560, 96 650", w: 5 },
];

const TWIGS: Twig[] = [
  {
    origin: [470, 176],
    duration: 11,
    delay: 0,
    paths: [
      { d: "M470 176 C 420 150, 360 136, 300 124", w: 5 },
      { d: "M300 124 C 276 126, 258 136, 244 152", w: 2.5 },
      { d: "M560 106 C 548 130, 552 148, 562 162", w: 3 },
      { d: "M620 72 C 610 80, 604 88, 600 96", w: 2.5 },
    ],
    blossoms: [
      { x: 520, y: 112, r: 30, rot: 8 },
      { x: 468, y: 168, r: 24, rot: 40, open: 0.9 },
      { x: 560, y: 160, r: 18, rot: -20, open: 0.8 },
      { x: 372, y: 150, r: 26, rot: 18 },
      { x: 300, y: 122, r: 20, rot: 52, open: 0.85 },
      { x: 250, y: 150, r: 15, rot: -12, open: 0.75 },
      { x: 600, y: 96, r: 22, rot: -40, open: 0.9 },
    ],
    buds: [
      [276, 168, 20],
      [436, 120, -30],
      [604, 180, 10],
    ],
  },
  {
    origin: [352, 290],
    duration: 13,
    delay: -4,
    paths: [{ d: "M352 290 C 370 340, 370 400, 358 494", w: 4 }],
    blossoms: [
      { x: 404, y: 238, r: 28, rot: -30 },
      { x: 350, y: 300, r: 22, rot: 12, open: 0.9 },
      { x: 368, y: 420, r: 20, rot: -8, open: 0.8 },
      { x: 356, y: 492, r: 24, rot: 44 },
    ],
    buds: [
      [392, 336, 60],
      [340, 528, -15],
    ],
  },
  {
    origin: [300, 380],
    duration: 9.5,
    delay: -2,
    paths: [
      { d: "M300 380 C 250 378, 190 368, 150 372", w: 3.5 },
      { d: "M150 372 C 130 360, 116 348, 104 336", w: 2 },
      { d: "M244 450 C 230 470, 220 480, 210 486", w: 2.5 },
    ],
    blossoms: [
      { x: 312, y: 372, r: 32, rot: 30 },
      { x: 214, y: 404, r: 22, rot: -36, open: 0.9 },
      { x: 150, y: 372, r: 26, rot: 4 },
      { x: 104, y: 336, r: 16, rot: 60, open: 0.75 },
      { x: 210, y: 486, r: 26, rot: 22 },
      { x: 152, y: 560, r: 21, rot: -18, open: 0.85 },
      { x: 100, y: 628, r: 17, rot: 36, open: 0.8 },
    ],
    buds: [
      [118, 404, -50],
      [250, 530, 15],
      [76, 664, 40],
    ],
  },
];

/** Petal size & angle variation, fixed so every blossom looks hand-placed. */
const PETAL_SCALE = [1, 0.93, 1.05, 0.96, 1.02];
const PETAL_TWIST = [0, 4, -3, 5, -4];

function petalPath(r: number, open = 1) {
  const w = 0.62 * open;
  const n = (v: number) => Math.round(v * 100) / 100;
  return `M0 0 C ${n(-w * r)} ${n(-0.2 * r)}, ${n(-0.66 * r)} ${n(-0.86 * r)}, ${n(-0.18 * r)} ${n(-r)} Q ${n(-0.06 * r)} ${n(-0.97 * r)} 0 ${n(-0.85 * r)} Q ${n(0.06 * r)} ${n(-0.97 * r)} ${n(0.18 * r)} ${n(-r)} C ${n(0.66 * r)} ${n(-0.86 * r)}, ${n(w * r)} ${n(-0.2 * r)}, 0 0 Z`;
}

const STAMENS = Array.from({ length: 10 }, (_, i) => {
  const a = (i / 10) * Math.PI * 2 + 0.2;
  const len = 0.3 + (i % 3) * 0.05;
  return { x: Math.round(Math.cos(a) * len * 1000) / 1000, y: Math.round(Math.sin(a) * len * 1000) / 1000 };
});

function Flower({ x, y, r, rot, open = 1 }: Blossom) {
  const shade = Math.round(x + y) % 3;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      {/* soft contact shadow: depth without an SVG filter */}
      <circle r={r * 0.95} cx={r * 0.08} cy={r * 0.12} fill="var(--sakura-bark)" opacity={0.08} />
      {PETAL_SCALE.map((k, i) => (
        <path
          key={i}
          d={petalPath(r * k, open)}
          transform={`rotate(${i * 72 + PETAL_TWIST[i]})`}
          fill={`url(#sakura-petal-${shade})`}
          stroke="var(--sakura-blossom-deep)"
          strokeOpacity={0.35}
          strokeWidth={0.6}
        />
      ))}
      <circle r={r * 0.16} fill="url(#sakura-heart)" />
      {STAMENS.map((s, i) => (
        <g key={i}>
          <line
            x1={0}
            y1={0}
            x2={s.x * r}
            y2={s.y * r}
            stroke="var(--sakura-blossom-deep)"
            strokeWidth={0.7}
            strokeOpacity={0.8}
          />
          <circle cx={s.x * r} cy={s.y * r} r={1.25} fill="var(--sakura-blossom-core)" />
        </g>
      ))}
    </g>
  );
}

function BudShape({ bud: [x, y, rot] }: { bud: Bud }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <ellipse rx={4.6} ry={7.8} fill="url(#sakura-bud)" />
      <path d="M-4 4 Q 0 10 4 4 Q 0 7 -4 4 Z" fill="var(--sakura-bark)" opacity={0.85} />
    </g>
  );
}

function stop(color: string, offset: string, opacity = 1) {
  return <stop offset={offset} style={{ stopColor: color, stopOpacity: opacity }} />;
}

function Bark({ d, w }: { d: string; w: number }) {
  return (
    <>
      <path d={d} stroke="url(#sakura-bark)" strokeWidth={w} />
      {w > 3 && (
        <path
          d={d}
          stroke="var(--sakura-bark-light)"
          strokeWidth={w * 0.18}
          strokeOpacity={0.45}
          transform="translate(-1 -1.5)"
        />
      )}
    </>
  );
}

export function SakuraBranch() {
  return (
    <svg
      viewBox="0 0 640 720"
      className="sakura-sway block h-auto w-full"
      style={{ opacity: "var(--sakura-opacity)" }}
      focusable="false"
    >
      <defs>
        <linearGradient id="sakura-bark" gradientUnits="userSpaceOnUse" x1="640" y1="40" x2="120" y2="660">
          {stop("var(--sakura-bark)", "0")}
          {stop("var(--sakura-bark-light)", "0.55")}
          {stop("var(--sakura-bark)", "1")}
        </linearGradient>
        {/* Three shades so no two blossoms look stamped from the same mould */}
        {[
          [
            "var(--sakura-blossom-deep)",
            "var(--sakura-blossom)",
            "color-mix(in oklab, var(--sakura-blossom) 70%, white)",
          ],
          [
            "var(--sakura-blossom-deep)",
            "color-mix(in oklab, var(--sakura-blossom) 85%, var(--sakura-blossom-deep))",
            "var(--sakura-blossom)",
          ],
          [
            "color-mix(in oklab, var(--sakura-blossom-deep) 70%, #7a1530)",
            "var(--sakura-blossom)",
            "color-mix(in oklab, var(--sakura-blossom) 55%, white)",
          ],
        ].map(([a, b, c], i) => (
          <radialGradient key={i} id={`sakura-petal-${i}`} cx="0.5" cy="1" r="1.05">
            {stop(a, "0")}
            {stop(b, "0.5")}
            {stop(c, "0.88", 0.95)}
            {stop(c, "1", 0.8)}
          </radialGradient>
        ))}
        <radialGradient id="sakura-heart">
          {stop("var(--sakura-blossom-deep)", "0")}
          {stop("var(--sakura-blossom-deep)", "1", 0.6)}
        </radialGradient>
        <linearGradient id="sakura-bud" x1="0" y1="1" x2="0" y2="0">
          {stop("var(--sakura-blossom-deep)", "0")}
          {stop("var(--sakura-blossom)", "1")}
        </linearGradient>
      </defs>

      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {LIMB.map((p) => (
          <Bark key={p.d} {...p} />
        ))}
      </g>

      {TWIGS.map((twig, i) => {
        const style: CSSProperties = {
          transformBox: "view-box",
          transformOrigin: `${twig.origin[0]}px ${twig.origin[1]}px`,
          animationDuration: `${twig.duration}s`,
          animationDelay: `${twig.delay}s`,
        };
        return (
          <g key={i} className="sakura-twig" style={style}>
            <g fill="none" strokeLinecap="round" strokeLinejoin="round">
              {twig.paths.map((p) => (
                <Bark key={p.d} {...p} />
              ))}
            </g>
            {twig.buds.map((bud) => (
              <BudShape key={`${bud[0]}-${bud[1]}`} bud={bud} />
            ))}
            {twig.blossoms.map((b) => (
              <Flower key={`${b.x}-${b.y}`} {...b} />
            ))}
          </g>
        );
      })}
    </svg>
  );
}
