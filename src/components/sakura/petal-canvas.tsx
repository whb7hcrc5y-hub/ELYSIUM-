"use client";

import { useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";
import { petalBudget, type SakuraIntensity } from "./intensity";

interface Petal {
  x: number;
  y: number;
  size: number;
  fall: number; // px/s
  drift: number; // px/s
  swayAmp: number;
  swayFreq: number;
  phase: number;
  rot: number;
  spin: number; // rad/s
  flip: number;
  flipSpeed: number;
  alpha: number;
  deep: boolean;
  /** 0.35 (far) … 1 (near): scales parallax and gusts. */
  depth: number;
}

/** Unit petal (height 1, centred), notched tip like a real sakura petal. */
function createPetalPath() {
  const p = new Path2D();
  p.moveTo(0, 0.5);
  p.bezierCurveTo(-0.5, 0.22, -0.46, -0.38, -0.13, -0.5);
  p.lineTo(0, -0.4);
  p.lineTo(0.13, -0.5);
  p.bezierCurveTo(0.46, -0.38, 0.5, 0.22, 0, 0.5);
  p.closePath();
  return p;
}

const rand = (min: number, max: number) => min + Math.random() * (max - min);

function spawn(width: number, height: number, mobile: boolean, initial: boolean): Petal {
  const size = mobile ? rand(6, 11) : rand(8, 15);
  // Bias petals towards the branch on the right without abandoning the left.
  const x = Math.random() < 0.6 ? rand(width * 0.45, width * 1.05) : rand(-width * 0.05, width * 0.6);
  return {
    x,
    y: initial ? rand(-height * 0.1, height) : rand(-60, -20),
    size,
    fall: rand(16, 40),
    drift: rand(-14, 4),
    swayAmp: rand(10, 32),
    swayFreq: rand(0.35, 0.9),
    phase: rand(0, Math.PI * 2),
    rot: rand(0, Math.PI * 2),
    spin: rand(-0.9, 0.9),
    flip: rand(0, Math.PI * 2),
    flipSpeed: rand(0.8, 2.2),
    alpha: rand(0.45, 0.85),
    deep: Math.random() < 0.3,
    depth: mobile ? ((size - 6) / 5) * 0.65 + 0.35 : ((size - 8) / 7) * 0.65 + 0.35,
  };
}

/**
 * Falling petals on a single fixed <canvas>. Cheap: one rAF loop, a cached
 * Path2D, DPR capped at 2, paused when the tab is hidden, off entirely for
 * reduced-motion users.
 */
export function PetalCanvas({ intensity }: { intensity: SakuraIntensity }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || reduceMotion) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const path = createPetalPath();
    const root = document.documentElement;
    let colors = { light: "#f2c3cf", deep: "#e19aae", opacity: 1 };
    const readColors = () => {
      const style = getComputedStyle(root);
      colors = {
        light: style.getPropertyValue("--sakura-petal").trim() || colors.light,
        deep: style.getPropertyValue("--sakura-petal-deep").trim() || colors.deep,
        opacity: Number.parseFloat(style.getPropertyValue("--sakura-opacity")) || 1,
      };
    };
    readColors();
    const themeObserver = new MutationObserver(readColors);
    themeObserver.observe(root, { attributes: true, attributeFilter: ["data-theme"] });

    let width = 0;
    let height = 0;
    let mobile = false;
    let petals: Petal[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      mobile = width < 768;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = petalBudget[intensity][mobile ? "mobile" : "desktop"];
      if (petals.length > target) petals = petals.slice(0, target);
      while (petals.length < target) petals.push(spawn(width, height, mobile, true));
    };
    resize();
    window.addEventListener("resize", resize);

    // Scrolling / swiping stirs the air: petals shift with a little parallax
    // and a gust carries them sideways, then settles.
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
      const scrollDelta = Math.max(-160, Math.min(160, pendingScroll));
      pendingScroll = 0;
      gust = Math.max(-90, Math.min(90, gust + scrollDelta * 0.9)) * Math.exp(-dt * 1.8);
      const wind = Math.sin(elapsed * 0.12) * 10 + Math.sin(elapsed * 0.31) * 4;

      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        p.y += p.fall * dt - scrollDelta * 0.22 * p.depth;
        p.x += (p.drift + wind - gust * p.depth + Math.cos(elapsed * p.swayFreq + p.phase) * p.swayAmp) * dt;
        const stir = 1 + Math.abs(gust) * 0.02 * p.depth;
        p.rot += p.spin * stir * dt;
        p.flip += p.flipSpeed * stir * dt;

        if (p.y < -120) {
          // Swiped up past the top: let it re-enter from below the fold.
          p.y = height + 30;
        }
        if (p.y > height + 40 || p.x < -80 || p.x > width + 80) {
          petals[i] = spawn(width, height, mobile, false);
          continue;
        }

        const tilt = Math.cos(p.flip); // tumbling: petal turns edge-on and back
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(p.size * (0.75 + 0.25 * Math.abs(Math.sin(p.flip))), p.size * tilt);
        ctx.globalAlpha = p.alpha * colors.opacity * (0.55 + 0.45 * Math.abs(tilt));
        ctx.fillStyle = p.deep ? colors.deep : colors.light;
        ctx.fill(path);
        ctx.restore();
      }
      frame = requestAnimationFrame(tick);
    };

    const start = () => {
      cancelAnimationFrame(frame);
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const onVisibility = () => (document.hidden ? cancelAnimationFrame(frame) : start());
    document.addEventListener("visibilitychange", onVisibility);
    start();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      themeObserver.disconnect();
      ctx.clearRect(0, 0, width, height);
    };
  }, [intensity, reduceMotion]);

  return <canvas ref={canvasRef} className="fixed inset-0 z-0 h-full w-full" />;
}
