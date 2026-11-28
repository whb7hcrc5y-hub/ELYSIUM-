"use client";

import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { intensityForPath } from "./intensity";
import { PetalCanvas } from "./petal-canvas";
import { LivingBranch } from "./living-branch";

/**
 * Decorative signature layer for base-tone (ivory / graphite theme) areas.
 * Sits beneath all content (z-0, content is z-10), never receives pointer
 * events and is hidden from assistive technology. Dark toned sections carry
 * their own <SectionSakura>, because their background would hide this layer;
 * on the home page the hero owns the branch.
 */
export function SakuraLayer() {
  const intensity = intensityForPath(usePathname());

  return (
    <div aria-hidden data-sakura className="pointer-events-none select-none">
      {intensity !== "full" && (
        <div className="absolute inset-x-0 top-0 z-0 h-[120vh] overflow-hidden">
          <div
            className={cn(
              "absolute top-0 right-0 transition-[opacity,transform] duration-1000 ease-[var(--ease-luxe)]",
              intensity === "calm" &&
                "w-[min(36vw,16rem)] translate-x-[30%] -translate-y-[12%] opacity-60 md:w-[min(22vw,20rem)] md:translate-x-[22%] md:-translate-y-[14%]",
              intensity === "subtle" &&
                "w-[min(30vw,13rem)] translate-x-[34%] -translate-y-[14%] opacity-35 md:w-[min(18vw,16rem)] md:translate-x-[26%] md:-translate-y-[16%]",
            )}
          >
            <LivingBranch />
          </div>
        </div>
      )}
      <PetalCanvas intensity={intensity} />
    </div>
  );
}
