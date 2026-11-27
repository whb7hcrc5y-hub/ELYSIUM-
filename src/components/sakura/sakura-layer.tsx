"use client";

import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { intensityForPath } from "./intensity";
import { PetalCanvas } from "./petal-canvas";
import { SakuraBranch } from "./sakura-branch";

/**
 * Decorative signature layer. Sits beneath all content (z-0, content is z-10),
 * never receives pointer events and is hidden from assistive technology.
 */
export function SakuraLayer() {
  const intensity = intensityForPath(usePathname());

  return (
    <div aria-hidden className="pointer-events-none select-none">
      <div className="absolute inset-x-0 top-0 z-0 h-[120vh] overflow-hidden">
        <div
          className={cn(
            "absolute top-0 right-0 transition-[opacity,transform] duration-1000 ease-[var(--ease-luxe)]",
            intensity === "full" &&
              "w-[min(48vw,26rem)] translate-x-[24%] opacity-80 md:w-[min(46vw,40rem)] md:translate-x-[8%] md:opacity-100",
            intensity === "calm" &&
              "w-[min(40vw,20rem)] translate-x-[28%] opacity-60 md:w-[min(34vw,30rem)] md:translate-x-[12%]",
            intensity === "subtle" &&
              "w-[min(32vw,15rem)] translate-x-[34%] opacity-35 md:w-[min(24vw,22rem)] md:translate-x-[16%]",
          )}
        >
          <SakuraBranch />
        </div>
      </div>
      <PetalCanvas intensity={intensity} />
    </div>
  );
}
