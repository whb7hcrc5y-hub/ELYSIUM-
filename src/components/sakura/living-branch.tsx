"use client";

import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { useQuiet } from "@/components/providers/modes-store";
import { SakuraBranch } from "./sakura-branch";

/**
 * The branch, alive: a few pixels of parallax following the pointer, and a
 * brief rustle when the pointer passes near it. It never receives pointer
 * events itself (proximity is measured from window events), so it can't
 * block anything behind or in front of it.
 */
export function LivingBranch({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const quiet = useQuiet();
  const reduce = reducedMotion || quiet;
  const tx = useMotionValue(0);
  const ty = useMotionValue(0);
  const x = useSpring(tx, { stiffness: 40, damping: 18 });
  const y = useSpring(ty, { stiffness: 40, damping: 18 });
  const [ruffle, setRuffle] = useState(0);

  useEffect(() => {
    if (reduce) return;
    let lastRuffle = 0;
    const onMove = (event: PointerEvent) => {
      tx.set((event.clientX / window.innerWidth - 0.5) * -14);
      ty.set((event.clientY / window.innerHeight - 0.5) * -10);
      const rect = ref.current?.getBoundingClientRect();
      if (!rect) return;
      const inside =
        event.clientX > rect.left + rect.width * 0.15 &&
        event.clientX < rect.right &&
        event.clientY > rect.top &&
        event.clientY < rect.top + rect.height * 0.85;
      const now = performance.now();
      if (inside && now - lastRuffle > 2200) {
        lastRuffle = now;
        setRuffle((n) => n + 1);
      }
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduce, tx, ty]);

  return (
    <motion.div ref={ref} className={cn("pointer-events-none", className)} style={reduce ? undefined : { x, y }}>
      <div key={ruffle} className={ruffle ? "sakura-ruffle" : undefined}>
        <SakuraBranch />
      </div>
    </motion.div>
  );
}
