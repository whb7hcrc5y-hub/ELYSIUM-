/*
 * Hand-composed sakura branch. Bark and blossoms use theme tokens so the
 * branch reads as ink on paper in light mode and as a quiet shadow in dark.
 */

type Blossom = { x: number; y: number; r: number; rot: number; open?: number };

const BLOSSOMS: Blossom[] = [
  { x: 520, y: 112, r: 30, rot: 8 },
  { x: 468, y: 168, r: 24, rot: 40, open: 0.9 },
  { x: 560, y: 160, r: 18, rot: -20, open: 0.8 },
  { x: 372, y: 150, r: 26, rot: 18 },
  { x: 300, y: 122, r: 20, rot: 52, open: 0.85 },
  { x: 250, y: 150, r: 15, rot: -12, open: 0.75 },
  { x: 404, y: 238, r: 28, rot: -30 },
  { x: 350, y: 300, r: 22, rot: 12, open: 0.9 },
  { x: 312, y: 372, r: 32, rot: 30 },
  { x: 368, y: 420, r: 20, rot: -8, open: 0.8 },
  { x: 356, y: 492, r: 24, rot: 44 },
  { x: 214, y: 404, r: 22, rot: -36, open: 0.9 },
  { x: 150, y: 372, r: 26, rot: 4 },
  { x: 104, y: 336, r: 16, rot: 60, open: 0.75 },
  { x: 210, y: 486, r: 26, rot: 22 },
  { x: 152, y: 560, r: 21, rot: -18, open: 0.85 },
  { x: 100, y: 628, r: 17, rot: 36, open: 0.8 },
  { x: 600, y: 96, r: 22, rot: -40, open: 0.9 },
];

const BUDS: Array<[number, number, number]> = [
  [276, 168, 20],
  [436, 120, -30],
  [392, 336, 60],
  [118, 404, -50],
  [250, 530, 15],
  [76, 664, 40],
  [340, 528, -15],
  [604, 180, 10],
];

function petalPath(r: number, open = 1) {
  const w = 0.6 * open;
  return `M0 0 C ${-w * r} ${-0.22 * r}, ${-0.62 * r} ${-0.86 * r}, ${-0.17 * r} ${-r} L 0 ${-0.86 * r} L ${0.17 * r} ${-r} C ${0.62 * r} ${-0.86 * r}, ${w * r} ${-0.22 * r}, 0 0 Z`;
}

function Flower({ x, y, r, rot, open = 1 }: Blossom) {
  const petal = petalPath(r, open);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      {[0, 72, 144, 216, 288].map((angle) => (
        <path
          key={angle}
          d={petal}
          transform={`rotate(${angle})`}
          fill="var(--sakura-blossom)"
          stroke="var(--sakura-petal-deep)"
          strokeOpacity={0.35}
          strokeWidth={0.8}
        />
      ))}
      {Array.from({ length: 9 }, (_, i) => {
        const a = (i / 9) * Math.PI * 2;
        const len = r * (0.34 + (i % 3) * 0.05);
        // Rounded so server and client serialise identical attribute strings.
        const sx = Math.round(Math.cos(a) * len * 100) / 100;
        const sy = Math.round(Math.sin(a) * len * 100) / 100;
        return (
          <g key={i}>
            <line
              x1={0}
              y1={0}
              x2={sx}
              y2={sy}
              stroke="var(--sakura-blossom-core)"
              strokeWidth={0.7}
              strokeOpacity={0.7}
            />
            <circle cx={sx} cy={sy} r={1.3} fill="var(--sakura-blossom-core)" />
          </g>
        );
      })}
      <circle r={r * 0.12} fill="var(--sakura-blossom-core)" opacity={0.85} />
    </g>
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
      <g fill="none" stroke="var(--sakura-bark)" strokeLinecap="round" strokeLinejoin="round">
        {/* Main limb, tapering in three segments */}
        <path d="M700 52 C 610 70, 540 112, 470 176" strokeWidth={13} />
        <path d="M470 176 C 410 232, 350 300, 300 380" strokeWidth={9} />
        <path d="M300 380 C 250 460, 190 560, 96 650" strokeWidth={5} />
        {/* Secondary branches */}
        <path d="M470 176 C 420 150, 360 136, 300 124" strokeWidth={5} />
        <path d="M300 124 C 276 126, 258 136, 244 152" strokeWidth={2.5} />
        <path d="M560 106 C 548 130, 552 148, 562 162" strokeWidth={3} />
        <path d="M352 290 C 370 340, 370 400, 358 494" strokeWidth={4} />
        <path d="M300 380 C 250 378, 190 368, 150 372" strokeWidth={3.5} />
        <path d="M150 372 C 130 360, 116 348, 104 336" strokeWidth={2} />
        <path d="M244 450 C 230 470, 220 480, 210 486" strokeWidth={2.5} />
        <path d="M620 72 C 610 80, 604 88, 600 96" strokeWidth={2.5} />
      </g>
      {BUDS.map(([x, y, rot]) => (
        <ellipse
          key={`${x}-${y}`}
          cx={x}
          cy={y}
          rx={4.5}
          ry={7.5}
          transform={`rotate(${rot} ${x} ${y})`}
          fill="var(--sakura-petal-deep)"
          opacity={0.9}
        />
      ))}
      {BLOSSOMS.map((b) => (
        <Flower key={`${b.x}-${b.y}`} {...b} />
      ))}
    </svg>
  );
}
