"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

/** Gentle scroll parallax for an image block (static for reduced motion). */
export function Parallax({
  children,
  strength = 40,
  scale = 1.06,
  className,
}: {
  children: React.ReactNode;
  strength?: number;
  /** Over-scale so the moving image never reveals its edges (1 = none). */
  scale?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [-strength, strength]);

  return (
    <div ref={ref} className={className} style={{ overflow: "hidden" }}>
      <motion.div style={reduce ? undefined : { y, scale }} className="relative h-full w-full">
        {children}
      </motion.div>
    </div>
  );
}
