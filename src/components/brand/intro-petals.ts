/**
 * Petals for the opening scene: they detach from the blossoms of the branch
 * wordmark, fall with individual speed, sway, spin and depth, and come to
 * rest on a ground line beneath the name — a few, lying at different angles.
 * One canvas, one rAF loop; stops when the intro ends.
 */

interface Source {
  x: number;
  y: number;
}

interface Petal {
  x: number;
  y: number;
  vy: number;
  sway: number;
  swayFreq: number;
  phase: number;
  rot: number;
  spin: number;
  flip: number;
  flipSpeed: number;
  size: number;
  depth: number; // 0.6 (far) … 1.3 (near)
  tone: number;
  restY: number;
  settled: boolean;
  settle: number; // 0 → 1 while easing to rest
  born: number;
}

const TONES: Array<[string, string, string]> = [
  ["#c4456c", "#ee9ab0", "#fbd6df"],
  ["#a8304f", "#e47a96", "#f6bccb"],
  ["#b03a5e", "#f0a3b8", "#fde7ec"],
];

function petalPath(ctx: CanvasRenderingContext2D) {
  ctx.beginPath();
  ctx.moveTo(0, 0.5);
  ctx.bezierCurveTo(-0.38, 0.22, -0.36, -0.36, -0.11, -0.5);
  ctx.quadraticCurveTo(-0.04, -0.47, 0, -0.39);
  ctx.quadraticCurveTo(0.04, -0.47, 0.11, -0.5);
  ctx.bezierCurveTo(0.36, -0.36, 0.38, 0.22, 0, 0.5);
  ctx.closePath();
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);

export function startIntroPetals(
  canvas: HTMLCanvasElement,
  opts: { sources: Source[]; groundY: number; left: number; right: number; light?: boolean },
): () => void {
  const ctx = canvas.getContext("2d");
  if (!ctx || opts.sources.length === 0) return () => {};
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const mobile = width < 768;
  const maxFalling = mobile ? 14 : 24;
  const maxSettled = mobile ? 18 : 30;
  const petals: Petal[] = [];
  let settledCount = 0;
  let elapsed = 0;
  let nextSpawn = 0;

  const spawn = () => {
    const s = opts.sources[Math.floor(Math.random() * opts.sources.length)];
    const depth = rand(0.6, 1.3);
    const spread = (opts.right - opts.left) * 0.04;
    petals.push({
      x: s.x + rand(-4, 4),
      y: s.y + rand(-4, 4),
      vy: rand(48, 92) * depth,
      sway: rand(8, 26) * depth,
      swayFreq: rand(0.6, 1.4),
      phase: rand(0, Math.PI * 2),
      rot: rand(0, Math.PI * 2),
      spin: rand(-1.4, 1.4),
      flip: rand(0, Math.PI * 2),
      flipSpeed: rand(1.2, 2.8),
      // matched to the petals painted in the artwork
      size: rand(mobile ? 4.5 : 8, mobile ? 7.5 : 14) * depth,
      depth,
      tone: Math.floor(Math.random() * TONES.length),
      // the ground has depth: nearer petals rest slightly lower
      restY: opts.groundY + (depth - 0.6) * 18 + rand(-3, 3) + rand(-spread, spread) * 0.1,
      settled: false,
      settle: 0,
      born: elapsed,
    });
  };

  const draw = (p: Petal) => {
    const [base, body, edge] = TONES[p.tone];
    const flat = p.settled ? 0.42 + 0.1 * (1 - p.settle) : Math.cos(p.flip);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.scale(p.size, p.size * (p.settled ? flat : Math.max(0.12, Math.abs(flat))));
    const g = ctx.createLinearGradient(0, 0.5, 0, -0.5);
    g.addColorStop(0, base);
    g.addColorStop(0.4, body);
    g.addColorStop(1, edge);
    ctx.fillStyle = g;
    // far petals slightly softer and lighter
    ctx.globalAlpha = (p.settled ? 0.92 : 0.85) * (0.7 + 0.3 * Math.min(1, p.depth));
    petalPath(ctx);
    ctx.fill();
    ctx.restore();
  };

  let frame = 0;
  let last = performance.now();
  const tick = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    elapsed += dt;
    if (elapsed > nextSpawn && petals.filter((p) => !p.settled).length < maxFalling && settledCount < maxSettled) {
      spawn();
      nextSpawn = elapsed + rand(0.07, 0.22);
    }
    ctx.clearRect(0, 0, width, height);
    // settled first (they lie behind the falling ones)
    for (const p of petals) if (p.settled) draw(p);
    for (const p of petals) {
      if (p.settled) {
        if (p.settle < 1) p.settle = Math.min(1, p.settle + dt * 2.5);
        continue;
      }
      const t = elapsed - p.born;
      p.y += p.vy * dt;
      p.x += Math.cos(t * p.swayFreq * 2 + p.phase) * p.sway * dt - 6 * dt;
      p.rot += p.spin * dt;
      p.flip += p.flipSpeed * dt;
      if (p.y >= p.restY) {
        p.y = p.restY;
        p.settled = true;
        settledCount++;
      }
      draw(p);
    }
    frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(frame);
}
