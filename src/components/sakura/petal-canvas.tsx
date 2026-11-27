"use client";

import { useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";
import { petalBudget, type SakuraIntensity } from "./intensity";

/*
 * Falling petals, rendered from pre-built sprites:
 * - each sprite is a real sakura petal silhouette (notched tip) with a
 *   base-to-edge gradient, a soft side highlight and faint veins;
 * - three depth layers (far / mid / near) give a shallow depth of field:
 *   far petals are small and softly blurred, near ones larger and out of focus;
 * - the palette is crimson, bordeaux and wine — no candy pink.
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
}

const PALETTE: Array<[string, string, string]> = [
  // base, body, edge
  ["#5a0f24", "#a8203a", "#d9566c"], // crimson
  ["#3d0a17", "#7a1530", "#b33a55"], // bordeaux
  ["#2a0710", "#5a0f24", "#8a2340"], // wine
  ["#7a1530", "#c8283f", "#e8788c"], // rich red, lighter edge
];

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
    tone: Math.floor(Math.random() * PALETTE.length),
    layer,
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

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || reduceMotion) return;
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
      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        const depth = LAYERS[p.layer].speed;
        p.y += p.fall * dt - scrollDelta * 0.18 * depth;
        p.x +=
          (p.drift + wind * depth - gust * depth * 0.8 + Math.cos(elapsed * p.swayFreq + p.phase) * p.swayAmp) * dt;
        const stir = 1 + Math.abs(gust) * 0.015 * depth;
        p.rot += p.spin * stir * dt;
        p.flip += p.flipSpeed * stir * dt;

        if (p.y < -140) p.y = height + 30;
        if (p.y > height + 60 || p.x < -100 || p.x > width + 100) {
          const next = spawn(width, height, mobile, false);
          next.layer = p.layer; // keep the depth distribution stable
          petals[i] = next;
          continue;
        }

        const tilt = Math.cos(p.flip);
        const k = p.size / PETAL_H;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(k * (0.8 + 0.2 * Math.abs(Math.sin(p.flip))), k * tilt);
        ctx.globalAlpha = p.alpha * opacity * (0.6 + 0.4 * Math.abs(tilt));
        ctx.drawImage(sprites[p.tone][p.layer], -SPRITE / 2, -SPRITE / 2);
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
      document.removeEventListener("visibilitychange", onVisibility);
      themeObserver.disconnect();
      sizeObserver?.disconnect();
      viewObserver?.disconnect();
      ctx.clearRect(0, 0, width, height);
    };
  }, [contained, intensity, reduceMotion]);

  return (
    <canvas
      ref={canvasRef}
      className={contained ? "absolute inset-0 h-full w-full" : "fixed inset-0 z-0 h-full w-full"}
    />
  );
}
