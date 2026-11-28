"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import type { Product } from "@/content/products";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { cn } from "@/lib/cn";
import { ResponsiveImage } from "@/components/media/responsive-image";

type Way = "raised" | "folded";

/** Line drawing of the neckline in each state — used until a photograph exists. */
function CollarSketch({ way, lining }: { way: Way; lining: string }) {
  return (
    <svg viewBox="0 0 200 160" className="h-full w-full" role="img" aria-hidden>
      <g fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" strokeLinecap="round">
        {/* shoulders and body */}
        <path d="M20 150 L32 78 Q60 62 78 58 M180 150 L168 78 Q140 62 122 58" />
        {way === "raised" ? (
          <>
            {/* stand collar: two tall panels meeting at the zip */}
            <path d="M78 58 L80 18 Q100 12 120 18 L122 58" />
            <path d="M80 18 Q100 26 120 18" opacity=".6" />
            <path d="M100 26 L100 150" />
            <rect x="96.5" y="30" width="7" height="12" rx="1.5" />
          </>
        ) : (
          <>
            {/* folded: collar turned down, lining visible in the V */}
            <path d="M100 74 L84 40 Q100 34 116 40 Z" fill={lining} fillOpacity=".85" stroke="none" />
            <path d="M78 58 L84 40 Q100 34 116 40 L122 58" />
            <path d="M78 58 L60 46 Q70 36 84 40 M122 58 L140 46 Q130 36 116 40" />
            <path d="M84 40 L100 74 L116 40" />
            <path d="M100 74 L100 150" />
            <rect x="96.5" y="76" width="7" height="12" rx="1.5" />
          </>
        )}
      </g>
    </svg>
  );
}

/**
 * "One collar, two ways": the same collar worn raised or folded. Shows the
 * real images where they exist (front = raised, collar = folded) and an
 * explicitly labelled line illustration otherwise.
 */
export function CollarDemo({ product, labels }: { product: Product; labels: Dictionary["products"]["collar"] }) {
  const [way, setWay] = useState<Way>("raised");
  const image = way === "raised" ? product.views.front : product.views.collar;
  const usePhoto = !!(product.views.front && product.views.collar);

  return (
    <section className="mt-10 border-t border-border pt-6" aria-labelledby="collar-title">
      <div className="flex items-center justify-between gap-4">
        <h2 id="collar-title" className="type-eyebrow text-subtle-foreground">
          {labels.title}
        </h2>
        <div className="flex rounded-full border border-border p-1" role="radiogroup" aria-labelledby="collar-title">
          {(["raised", "folded"] as const).map((w) => (
            <button
              key={w}
              type="button"
              role="radio"
              aria-checked={way === w}
              onClick={() => setWay(w)}
              className={cn(
                "type-eyebrow rounded-full px-4 py-2 text-[0.625rem] transition-colors duration-500",
                way === w ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {labels[w]}
            </button>
          ))}
        </div>
      </div>
      <p className="type-body mt-4 text-muted-foreground">{labels.text}</p>

      <div className="mt-5 grid grid-cols-[9rem_1fr] items-center gap-5">
        <div
          className="relative aspect-[4/5] overflow-hidden"
          style={{ background: usePhoto ? product.backdrop : "transparent" }}
        >
          <AnimatePresence initial={false} mode="popLayout">
            <motion.div
              key={way}
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              {usePhoto && image ? (
                <div className="absolute inset-0 [transform-origin:50%_12%] scale-[2.2]">
                  <ResponsiveImage id={image.image} alt={labels[way]} fill fit="contain" sizes="240px" />
                </div>
              ) : (
                <div className="absolute inset-0 p-2 text-foreground">
                  <CollarSketch way={way} lining={product.swatch.lining} />
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
        <p className="type-caption text-subtle-foreground">{usePhoto ? labels[way] : labels.illustration}</p>
      </div>
    </section>
  );
}
