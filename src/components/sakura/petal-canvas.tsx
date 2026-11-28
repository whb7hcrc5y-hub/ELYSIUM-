"use client";

import { useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";
import { useQuiet } from "@/components/providers/modes-store";
import { petalBudget, type SakuraIntensity } from "./intensity";

/*
 * Falling petals, rendered from pre-built sprites:
 * - each sprite is a real sakura petal silhouette (notched tip) with a
 *   base-to-edge gradient, a soft side highlight and faint veins;
 * - three depth layers (far / mid / near) give a shallow depth of field:
 *   far petals are small and softly blurred, near ones larger and out of focus;
 * - palette: soft sakura pinks with controlled scarlet and bordeaux accents;
 * - the air reacts: petals part around the cursor / finger, scrolling sends a
 *   gust, and now and then a single petal drifts towards the viewer, growing
 *   and slipping out of focus before it fades.
 * Blur is baked into the sprites once (shadow trick, works in every browser),
 * so the per-frame cost is a handful of drawImage calls.
 */

type Layer = 0 | 1 | 2; // far, mid, near

interface Petal {
  x: number;
  y: number;
  size: number;
  fall: number;
  drift: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  rot: number;
  spin: number;
  flip: number;
  flipSpeed: number;
  alpha: number;
  tone: number;
  layer: Layer;
  /** Impulse velocity from the pointer, decays over time. */
  vx: number;
  vy: number;
  /** Progress (0–1) of a drift towards the viewer; -1 when not approaching. */
  approach: number;
}

const PALETTE: Array<[string, string, string]> = [
  // base, body, edge
  ["#c4456c", "#ee9ab0", "#fbd6df"], // soft sakura pink
  ["#a8304f", "#e47a96", "#f6bccb"], // rose
  ["#7a1530", "#c8283f", "#e8788c"], // scarlet accent
  ["#3d0a17", "#7a1530", "#b33a55"], // bordeaux accent
];
/** Cumulative weights: mostly pink, controlled red accents. */
const TONE_WEIGHTS = [0.42, 0.74, 0.9, 1];
const pickTone = () => {
  const r = Math.random();
  return TONE_WEIGHTS.findIndex((w) => r <= w);
};

const LAYERS: Record<
  Layer,
  { share: number; size: [number, number]; blur: number; speed: number; alpha: [number, number] }
> = {
  0: { share: 0.45, size: [7, 11], blur: 2.2, speed: 0.6, alpha: [0.35, 0.55] },
  1: { share: 0.45, size: [11, 17], blur: 0, speed: 1, alpha: [0.7, 0.92] },
  2: { share: 0.1, size: [24, 34], blur: 5, speed: 1.6, alpha: [0.3, 0.45] },
};

const SPRITE = 96; // px, sprite canvas size
const PETAL_H = 70; // px, petal length inside the sprite

function petalPath(ctx: CanvasRenderingContext2D, h: number) {
  const w = h * 0.62;
  ctx.beginPath();
  ctx.moveTo(0, h / 2);
  ctx.bezierCurveTo(-w * 0.62, h * 0.22, -w * 0.58, -h * 0.36, -w * 0.18, -h * 0.5);
  ctx.quadraticCurveTo(-w * 0.06, -h * 0.47, 0, -h * 0.39);
  ctx.quadraticCurveTo(w * 0.06, -h * 0.47, w * 0.18, -h * 0.5);
  ctx.bezierCurveTo(w * 0.58, -h * 0.36, w * 0.62, h * 0.22, 0, h / 2);
  ctx.closePath();
}

function buildSprite(colors: [string, string, string], blur: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = SPRITE;
  canvas.height = SPRITE;
  const ctx = canvas.getContext("2d")!;
  ctx.translate(SPRITE / 2, SPRITE / 2);

  // Draw the petal on a scratch canvas first, then (optionally) blur it.
  const scratch = document.createElement("canvas");
  scratch.width = SPRITE;
  scratch.height = SPRITE;
  const s = scratch.getContext("2d")!;
  s.translate(SPRITE / 2, SPRITE / 2);

  petalPath(s, PETAL_H);
  const body = s.createLinearGradient(0, PETAL_H / 2, 0, -PETAL_H / 2);
  body.addColorStop(0, colors[0]);
  body.addColorStop(0.35, colors[1]);
  body.addColorStop(1, colors[2]);
  s.fillStyle = body;
  s.fill();

  // Soft side light — gives the petal a gentle curvature.
  s.save();
  petalPath(s, PETAL_H);
  s.clip();
  const light = s.createRadialGradient(
    -PETAL_H * 0.14,
    -PETAL_H * 0.12,
    1,
    -PETAL_H * 0.14,
    -PETAL_H * 0.12,
    PETAL_H * 0.42,
  );
  light.addColorStop(0, "rgba(255,235,238,0.28)");
  light.addColorStop(1, "rgba(255,235,238,0)");
  s.fillStyle = light;
  s.fillRect(-SPRITE / 2, -SPRITE / 2, SPRITE, SPRITE);
  // Veins
  s.strokeStyle = "rgba(40,4,12,0.22)";
  s.lineWidth = 0.8;
  for (const dx of [-0.16, 0, 0.16]) {
    s.beginPath();
    s.moveTo(0, PETAL_H * 0.46);
    s.quadraticCurveTo(PETAL_H * dx * 0.6, 0, PETAL_H * dx, -PETAL_H * 0.36);
    s.stroke();
  }
  s.restore();

  if (blur > 0) {
    // Portable soft focus: shrink, then enlarge with smoothing. Works in every
    // browser (unlike ctx.filter) and keeps the petal's own gradients.
    const factor = 1 / (1 + blur * 0.9);
    const small = document.createElement("canvas");
    small.width = Math.max(4, Math.round(SPRITE * factor));
    small.height = small.width;
    const sm = small.getContext("2d")!;
    sm.imageSmoothingQuality = "high";
    sm.drawImage(scratch, 0, 0, small.width, small.height);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(small, -SPRITE / 2, -SPRITE / 2, SPRITE, SPRITE);
  } else {
    ctx.drawImage(scratch, -SPRITE / 2, -SPRITE / 2);
  }
  return canvas;
}

const rand = (min: number, max: number) => min + Math.random() * (max - min);

function pickLayer(): Layer {
  const r = Math.random();
  if (r < LAYERS[0].share) return 0;
  if (r < LAYERS[0].share + LAYERS[1].share) return 1;
  return 2;
}

function spawn(width: number, height: number, mobile: boolean, initial: boolean): Petal {
  const layer = pickLayer();
  const conf = LAYERS[layer];
  const scale = mobile ? 0.8 : 1;
  const x = Math.random() < 0.6 ? rand(width * 0.45, width * 1.05) : rand(-width * 0.05, width * 0.6);
  return {
    x,
    y: initial ? rand(-height * 0.1, height) : rand(-80, -30),
    size: rand(conf.size[0], conf.size[1]) * scale,
    fall: rand(14, 30) * conf.speed,
    drift: rand(-12, 3) * conf.speed,
    swayAmp: rand(10, 28) * conf.speed,
    swayFreq: rand(0.3, 0.8),
    phase: rand(0, Math.PI * 2),
    rot: rand(0, Math.PI * 2),
    spin: rand(-0.7, 0.7),
    flip: rand(0, Math.PI * 2),
    flipSpeed: rand(0.7, 1.9),
    alpha: rand(conf.alpha[0], conf.alpha[1]),
    tone: pickTone(),
    layer,
    vx: 0,
    vy: 0,
    approach: -1,
  };
}

interface PetalCanvasProps {
  intensity: SakuraIntensity;
  /**
   * Contained mode: the canvas fills its (positioned) parent instead of the
   * viewport — used inside dark sections, between their background and their
   * content. It pauses whenever the section is off-screen.
   */
  contained?: boolean;
}

export function PetalCanvas({ intensity, contained = false }: PetalCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduceMotion = useReducedMotion();
  const quiet = useQuiet();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || reduceMotion || quiet) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // sprites[tone][layer]
    const sprites = PALETTE.map((colors) =>
      ([0, 1, 2] as Layer[]).map((layer) => buildSprite(colors, LAYERS[layer].blur)),
    );

    const root = document.documentElement;
    let opacity = 1;
    const readOpacity = () => {
      opacity = Number.parseFloat(getComputedStyle(root).getPropertyValue("--sakura-opacity")) || 1;
    };
    readOpacity();
    const themeObserver = new MutationObserver(readOpacity);
    themeObserver.observe(root, { attributes: true, attributeFilter: ["data-theme"] });

    let width = 0;
    let height = 0;
    let mobile = false;
    let petals: Petal[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const parent = canvas.parentElement;
      width = contained && parent ? parent.clientWidth : window.innerWidth;
      height = contained && parent ? parent.clientHeight : window.innerHeight;
      mobile = width < 768;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = petalBudget[intensity][mobile ? "mobile" : "desktop"];
      if (petals.length > target) petals = petals.slice(0, target);
      while (petals.length < target) petals.push(spawn(width, height, mobile, true));
      // Far petals first, near ones on top.
      petals.sort((a, b) => a.layer - b.layer);
    };
    resize();
    window.addEventListener("resize", resize);
    const sizeObserver = contained && canvas.parentElement ? new ResizeObserver(resize) : null;
    if (sizeObserver && canvas.parentElement) sizeObserver.observe(canvas.parentElement);

    // Scrolling / swiping stirs the air: parallax by depth plus a passing gust.
    let lastScroll = window.scrollY;
    let pendingScroll = 0;
    let gust = 0;
    const onScroll = () => {
      const y = window.scrollY;
      pendingScroll += y - lastScroll;
      lastScroll = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    // The pointer (mouse or finger) moves the air around it.
    const pointer = { x: -9999, y: -9999, vx: 0, vy: 0, t: 0 };
    const onPointer = (event: PointerEvent) => {
      const now = performance.now();
      const dt = Math.max(16, now - pointer.t);
      if (pointer.t) {
        pointer.vx = ((event.clientX - pointer.x) / dt) * 1000;
        pointer.vy = ((event.clientY - pointer.y) / dt) * 1000;
      }
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.t = now;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("pointerdown", onPointer, { passive: true });

    // Every so often one petal floats towards the viewer.
    let nextApproach = intensity === "subtle" ? Infinity : 4 + Math.random() * 5;

    let frame = 0;
    let last = performance.now();
    let elapsed = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      elapsed += dt;
      // In contained mode the canvas already scrolls with its section: gust only.
      const scrollDelta = contained ? 0 : Math.max(-160, Math.min(160, pendingScroll));
      const gustInput = Math.max(-160, Math.min(160, pendingScroll));
      pendingScroll = 0;
      gust = Math.max(-90, Math.min(90, gust + gustInput * 0.9)) * Math.exp(-dt * 1.8);
      const wind = Math.sin(elapsed * 0.12) * 9 + Math.sin(elapsed * 0.31) * 4;

      ctx.clearRect(0, 0, width, height);

      if (elapsed > nextApproach) {
        const candidates = petals.filter((p) => p.layer === 1 && p.approach < 0 && p.y > 0 && p.y < height * 0.6);
        const chosen = candidates[Math.floor(Math.random() * candidates.length)];
        if (chosen) chosen.approach = 0;
        nextApproach = elapsed + 7 + Math.random() * 6;
      }

      // Pointer in canvas coordinates (contained canvases move with the page).
      const rect = contained ? canvas.getBoundingClientRect() : null;
      const px = pointer.x - (rect?.left ?? 0);
      const py = pointer.y - (rect?.top ?? 0);
      const pointerFresh = now - pointer.t < 1200;
      const radius = mobile ? 110 : 150;
      const decay = Math.exp(-dt * 2.2);

      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        const depth = LAYERS[p.layer].speed;

        if (pointerFresh) {
          const dx = p.x - px;
          const dy = p.y - py;
          const d2 = dx * dx + dy * dy;
          if (d2 < radius * radius) {
            const d = Math.sqrt(d2) || 1;
            const force = (1 - d / radius) * 520 * depth * dt;
            p.vx += (dx / d) * force + pointer.vx * 0.04 * depth * dt * 10;
            p.vy += (dy / d) * force + pointer.vy * 0.04 * depth * dt * 10;
          }
        }
        p.vx *= decay;
        p.vy *= decay;

        p.y += (p.fall + p.vy) * dt - scrollDelta * 0.18 * depth;
        p.x +=
          (p.drift + p.vx + wind * depth - gust * depth * 0.8 + Math.cos(elapsed * p.swayFreq + p.phase) * p.swayAmp) *
          dt;
        const stir = 1 + Math.abs(gust) * 0.015 * depth;
        p.rot += p.spin * stir * dt;
        p.flip += p.flipSpeed * stir * dt;

        let grow = 1;
        let fade = 1;
        let layer: Layer = p.layer;
        if (p.approach >= 0) {
          p.approach += dt / 4.8;
          const t = p.approach;
          const ease = t * t * (3 - 2 * t);
          grow = 1 + ease * 2.6;
          fade = t > 0.65 ? Math.max(0, 1 - (t - 0.65) / 0.35) : 1;
          layer = t < 0.4 ? 1 : 2; // slips out of focus as it nears the lens
          // Perspective: drift outwards from the centre while approaching.
          p.x += (p.x - width / 2) * 0.12 * dt;
          p.y += (p.y - height / 2) * 0.06 * dt;
        }

        if (p.y < -140) p.y = height + 30;
        if (p.approach >= 1 || p.y > height + 60 || p.x < -100 || p.x > width + 100) {
          const next = spawn(width, height, mobile, false);
          next.layer = p.layer; // keep the depth distribution stable
          petals[i] = next;
          continue;
        }

        const tilt = Math.cos(p.flip);
        const k = (p.size * grow) / PETAL_H;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(k * (0.8 + 0.2 * Math.abs(Math.sin(p.flip))), k * tilt);
        ctx.globalAlpha = p.alpha * opacity * fade * (0.6 + 0.4 * Math.abs(tilt));
        ctx.drawImage(sprites[p.tone][layer], -SPRITE / 2, -SPRITE / 2);
        ctx.restore();
      }
      frame = requestAnimationFrame(tick);
    };

    const start = () => {
      cancelAnimationFrame(frame);
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    let onScreen = true;
    const onVisibility = () => (document.hidden || !onScreen ? cancelAnimationFrame(frame) : start());
    document.addEventListener("visibilitychange", onVisibility);
    const viewObserver = contained
      ? new IntersectionObserver(([entry]) => {
          onScreen = entry.isIntersecting;
          onVisibility();
        })
      : null;
    viewObserver?.observe(canvas);
    start();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("visibilitychange", onVisibility);
      themeObserver.disconnect();
      sizeObserver?.disconnect();
      viewObserver?.disconnect();
      ctx.clearRect(0, 0, width, height);
    };
  }, [contained, intensity, quiet, reduceMotion]);

  return (
    <canvas
      ref={canvasRef}
      className={contained ? "absolute inset-0 h-full w-full" : "fixed inset-0 z-0 h-full w-full"}
    />
  );
}
