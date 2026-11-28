"use client";

import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import { useEffect, useState } from "react";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { useQuiet } from "@/components/providers/modes-store";

type CursorLabel = keyof Dictionary["cursor"];

/**
 * Desktop-only cursor companion: a thin ring that trails the pointer, widens
 * over interactive elements and, where an element declares `data-cursor`
 * ("view", "zoom", "drag"), shows a one-word hint. The native cursor stays
 * visible. Off for touch devices, reduced motion and Quiet Luxury mode.
 */
export function LuxeCursor({ labels }: { labels: Dictionary["cursor"] }) {
  const quiet = useQuiet();
  const [supported, setSupported] = useState(false);
  const [active, setActive] = useState(false);
  const [label, setLabel] = useState<CursorLabel | null>(null);
  const [visible, setVisible] = useState(false);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 420, damping: 38, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 420, damping: 38, mass: 0.6 });
  const enabled = supported && !quiet;

  useEffect(() => {
    const query = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const update = () => setSupported(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      x.set(event.clientX);
      y.set(event.clientY);
      setVisible(true);
      const target = event.target as Element | null;
      const declared = target?.closest("[data-cursor]")?.getAttribute("data-cursor");
      setLabel(declared === "view" || declared === "zoom" || declared === "drag" ? declared : null);
      setActive(!!target?.closest("a, button, [role=button], select, label, [role=application], [data-cursor]"));
    };
    const leave = () => setVisible(false);
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;
  const size = label ? 64 : active ? 44 : 22;
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed top-0 left-0 z-[400] flex items-center justify-center rounded-full border mix-blend-difference"
      style={{ x: sx, y: sy, translateX: "-50%", translateY: "-50%", borderColor: "rgb(255 255 255 / 0.7)" }}
      animate={{ width: size, height: size, opacity: visible ? 1 : 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      <AnimatePresence>
        {label && (
          <motion.span
            key={label}
            className="text-[0.5625rem] font-medium tracking-[0.2em] text-white uppercase"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.25 }}
          >
            {labels[label]}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
