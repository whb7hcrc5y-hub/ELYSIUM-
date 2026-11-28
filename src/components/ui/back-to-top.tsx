"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { ArrowUp } from "lucide-react";
import { useState } from "react";

/** Appears after the visitor has scrolled well into a page. */
export function BackToTop({ label }: { label: string }) {
  const { scrollY } = useScroll();
  const [visible, setVisible] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setVisible(y > window.innerHeight * 1.5));

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          aria-label={label}
          title={label}
          onClick={() =>
            window.scrollTo({
              top: 0,
              behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
            })
          }
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="tone-graphite fixed right-4 bottom-[calc(var(--nav-h)+env(safe-area-inset-bottom)+1rem)] z-40 inline-flex size-11 items-center justify-center rounded-full border border-border bg-background/85 backdrop-blur-xl transition-colors duration-500 hover:border-border-strong md:right-8 md:bottom-8"
        >
          <ArrowUp className="size-4" strokeWidth={1.25} aria-hidden />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
