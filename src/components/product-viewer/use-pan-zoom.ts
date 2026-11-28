"use client";

import { animate, useMotionValue, type MotionValue } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";

const EASE = [0.22, 1, 0.36, 1] as const;

export interface PanZoomOptions {
  /** Intrinsic aspect ratio (width / height) of the content. */
  aspect: number;
  maxScale?: number;
  /**
   * Native pixel width of the content. When given, zoom stops where one image
   * pixel would cover more than ~1.25 CSS pixels — beyond that, enlarging a
   * raster only invents blur, so we don't pretend it adds detail.
   */
  nativeWidth?: number;
  /**
   * Single-pointer drag while not zoomed in. Return true to consume it
   * (e.g. a turntable turns instead of panning). Called with cumulative
   * deltas since the drag started.
   */
  onUnzoomedDrag?: (phase: "start" | "move" | "end", dx: number, dy: number, velocityX: number) => boolean;
  onScaleChange?: (scale: number) => void;
}

export interface PanZoom {
  /** Callback to attach to the container element. */
  attach: (node: HTMLDivElement | null) => void;
  size: { width: number; height: number };
  x: MotionValue<number>;
  y: MotionValue<number>;
  scale: MotionValue<number>;
  /** Effective maximum zoom (resolution-capped when `nativeWidth` is set). */
  maxScale: number;
  /** Centre a normalised point (0–1) of the content at the given scale. */
  focus: (nx: number, ny: number, scale: number) => void;
  zoomBy: (factor: number) => void;
  reset: () => void;
  bind: {
    onPointerDown: (event: React.PointerEvent<HTMLDivElement>) => void;
    onPointerMove: (event: React.PointerEvent<HTMLDivElement>) => void;
    onPointerUp: (event: React.PointerEvent<HTMLDivElement>) => void;
    onPointerCancel: (event: React.PointerEvent<HTMLDivElement>) => void;
    onKeyDown: (event: React.KeyboardEvent<HTMLDivElement>) => void;
  };
}

type Gesture =
  | { kind: "pan"; startX: number; startY: number; tx: number; ty: number }
  | { kind: "pinch"; dist: number; midX: number; midY: number; tx: number; ty: number; s: number }
  | { kind: "delegate"; startX: number; startY: number; lastX: number; lastT: number; vx: number }
  | null;

/**
 * Pan / pinch / wheel / double-tap zoom for an element that is fitted
 * ("contain") inside a container. Values live in Motion values, so gestures
 * never re-render React.
 */
export function usePanZoom({
  aspect,
  maxScale: maxScaleOption = 6,
  nativeWidth,
  onUnzoomedDrag,
  onScaleChange,
}: PanZoomOptions): PanZoom {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const scale = useMotionValue(1);
  const [node, setNode] = useState<HTMLDivElement | null>(null);
  const [box, setBox] = useState({ cw: 0, ch: 0 });

  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<Gesture>(null);
  const lastTap = useRef({ t: 0, x: 0, y: 0 });
  const moved = useRef(false);
  const delegateRef = useRef(onUnzoomedDrag);
  const scaleCb = useRef(onScaleChange);
  useEffect(() => {
    delegateRef.current = onUnzoomedDrag;
    scaleCb.current = onScaleChange;
  });

  // Fitted content size.
  const contained =
    box.cw && box.ch
      ? box.cw / box.ch > aspect
        ? { width: box.ch * aspect, height: box.ch }
        : { width: box.cw, height: box.cw / aspect }
      : { width: 0, height: 0 };
  // Never display a raster larger than ~1.25 CSS px per image pixel.
  const cap = nativeWidth ? Math.min(1, (nativeWidth * 1.25) / (contained.width || 1)) : 1;
  const fitted = { width: contained.width * cap, height: contained.height * cap };
  const maxScale =
    nativeWidth && fitted.width
      ? Math.min(maxScaleOption, Math.max(1, (nativeWidth * 1.25) / fitted.width))
      : maxScaleOption;
  const fittedRef = useRef(fitted);
  const boxRef = useRef(box);
  useEffect(() => {
    fittedRef.current = fitted;
    boxRef.current = box;
  });

  useEffect(() => {
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setBox({ cw: width, ch: height });
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [node]);

  const clamp = useCallback((s: number, tx: number, ty: number) => {
    const { width, height } = fittedRef.current;
    const { cw, ch } = boxRef.current;
    const bx = Math.max(0, (s * width - cw) / 2);
    const by = Math.max(0, (s * height - ch) / 2);
    return [Math.min(bx, Math.max(-bx, tx)), Math.min(by, Math.max(-by, ty))] as const;
  }, []);

  const apply = useCallback(
    (s: number, tx: number, ty: number, smooth: boolean) => {
      const ns = Math.min(maxScale, Math.max(1, s));
      const [cx, cy] = clamp(ns, tx, ty);
      if (smooth) {
        const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
        const opts = { duration: reduce ? 0 : 0.85, ease: EASE };
        animate(scale, ns, opts);
        animate(x, cx, opts);
        animate(y, cy, opts);
      } else {
        scale.set(ns);
        x.set(cx);
        y.set(cy);
      }
      scaleCb.current?.(ns);
    },
    [clamp, maxScale, scale, x, y],
  );

  /** Zoom around a point given relative to the container centre. */
  const zoomAround = useCallback(
    (nextScale: number, px: number, py: number, smooth: boolean) => {
      const s0 = scale.get();
      const s1 = Math.min(maxScale, Math.max(1, nextScale));
      const k = s1 / s0;
      apply(s1, px - (px - x.get()) * k, py - (py - y.get()) * k, smooth);
    },
    [apply, maxScale, scale, x, y],
  );

  // Wheel needs a non-passive native listener to prevent page scroll.
  useEffect(() => {
    if (!node) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const rect = node.getBoundingClientRect();
      const px = event.clientX - rect.left - rect.width / 2;
      const py = event.clientY - rect.top - rect.height / 2;
      zoomAround(scale.get() * Math.exp(-event.deltaY * 0.0018), px, py, false);
    };
    node.addEventListener("wheel", onWheel, { passive: false });
    return () => node.removeEventListener("wheel", onWheel);
  }, [node, scale, zoomAround]);

  const local = (event: React.PointerEvent) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return { px: event.clientX - rect.left - rect.width / 2, py: event.clientY - rect.top - rect.height / 2 };
  };

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    event.currentTarget.setPointerCapture(event.pointerId);
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    moved.current = false;
    const pts = [...pointers.current.values()];
    if (pts.length === 2) {
      if (gesture.current?.kind === "delegate") delegateRef.current?.("end", 0, 0, 0);
      const rect = event.currentTarget.getBoundingClientRect();
      gesture.current = {
        kind: "pinch",
        dist: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y),
        midX: (pts[0].x + pts[1].x) / 2 - rect.left - rect.width / 2,
        midY: (pts[0].y + pts[1].y) / 2 - rect.top - rect.height / 2,
        tx: x.get(),
        ty: y.get(),
        s: scale.get(),
      };
    } else if (pts.length === 1) {
      if (scale.get() <= 1.01 && delegateRef.current?.("start", 0, 0, 0)) {
        gesture.current = {
          kind: "delegate",
          startX: event.clientX,
          startY: event.clientY,
          lastX: event.clientX,
          lastT: event.timeStamp,
          vx: 0,
        };
      } else {
        gesture.current = { kind: "pan", startX: event.clientX, startY: event.clientY, tx: x.get(), ty: y.get() };
      }
    }
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(event.pointerId)) return;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const g = gesture.current;
    if (!g) return;
    if (g.kind === "pinch") {
      const pts = [...pointers.current.values()];
      if (pts.length < 2) return;
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const s1 = Math.min(maxScale, Math.max(1, g.s * (dist / g.dist)));
      const k = s1 / g.s;
      apply(s1, g.midX - (g.midX - g.tx) * k, g.midY - (g.midY - g.ty) * k, false);
      moved.current = true;
    } else if (g.kind === "pan") {
      const dx = event.clientX - g.startX;
      const dy = event.clientY - g.startY;
      if (Math.abs(dx) + Math.abs(dy) > 4) moved.current = true;
      apply(scale.get(), g.tx + dx, g.ty + dy, false);
    } else {
      const dt = Math.max(1, event.timeStamp - g.lastT);
      g.vx = ((event.clientX - g.lastX) / dt) * 1000;
      g.lastX = event.clientX;
      g.lastT = event.timeStamp;
      const dx = event.clientX - g.startX;
      const dy = event.clientY - g.startY;
      if (Math.abs(dx) + Math.abs(dy) > 4) moved.current = true;
      delegateRef.current?.("move", dx, dy, g.vx);
    }
  };

  const end = (event: React.PointerEvent<HTMLDivElement>) => {
    pointers.current.delete(event.pointerId);
    const g = gesture.current;
    if (g?.kind === "delegate") delegateRef.current?.("end", 0, 0, g.vx);
    if (pointers.current.size === 1 && g?.kind === "pinch") {
      const [p] = [...pointers.current.values()];
      gesture.current = { kind: "pan", startX: p.x, startY: p.y, tx: x.get(), ty: y.get() };
      return;
    }
    gesture.current = null;
  };

  const onPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const wasTap = !moved.current && pointers.current.size === 1;
    end(event);
    if (!wasTap) return;
    // Double tap / double click toggles a 2.5× zoom at that point.
    const now = event.timeStamp;
    const { px, py } = local(event);
    const prev = lastTap.current;
    if (now - prev.t < 320 && Math.hypot(px - prev.x, py - prev.y) < 30) {
      if (scale.get() > 1.05) apply(1, 0, 0, true);
      else zoomAround(2.5, px, py, true);
      lastTap.current = { t: 0, x: 0, y: 0 };
    } else {
      lastTap.current = { t: now, x: px, y: py };
    }
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const step = 60;
    const zoomed = scale.get() > 1.01;
    switch (event.key) {
      case "+":
      case "=":
        zoomAround(scale.get() * 1.4, 0, 0, true);
        break;
      case "-":
        zoomAround(scale.get() / 1.4, 0, 0, true);
        break;
      case "0":
        apply(1, 0, 0, true);
        break;
      case "ArrowLeft":
      case "ArrowRight":
      case "ArrowUp":
      case "ArrowDown": {
        if (!zoomed) return; // turntable handles arrows itself when not zoomed
        const dx = event.key === "ArrowLeft" ? step : event.key === "ArrowRight" ? -step : 0;
        const dy = event.key === "ArrowUp" ? step : event.key === "ArrowDown" ? -step : 0;
        apply(scale.get(), x.get() + dx, y.get() + dy, true);
        break;
      }
      default:
        return;
    }
    event.preventDefault();
  };

  const focus = useCallback(
    (nx: number, ny: number, s: number) => {
      const { width, height } = fittedRef.current;
      apply(s, -s * (nx - 0.5) * width, -s * (ny - 0.5) * height, true);
    },
    [apply],
  );
  const zoomBy = useCallback((factor: number) => zoomAround(scale.get() * factor, 0, 0, true), [scale, zoomAround]);
  const reset = useCallback(() => apply(1, 0, 0, true), [apply]);

  return {
    attach: setNode,
    size: fitted,
    x,
    y,
    scale,
    maxScale,
    focus,
    zoomBy,
    reset,
    bind: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: end, onKeyDown },
  };
}
