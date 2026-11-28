"use client";

import { cn } from "@/lib/cn";
import type { SakuraIntensity } from "./intensity";
import { PetalCanvas } from "./petal-canvas";
import { LivingBranch } from "./living-branch";

/**
 * Sakura inside a toned section: sits above the section background and below
 * its content (parent must be `relative isolate`, content `relative z-10`).
 */
export function SectionSakura({
  intensity = "calm",
  branch = false,
  className,
}: {
  intensity?: SakuraIntensity;
  branch?: boolean;
  className?: string;
}) {
  return (
    <div
      aria-hidden
      data-sakura
      className={cn("pointer-events-none absolute inset-0 z-0 overflow-hidden select-none", className)}
    >
      {branch && (
        <div className="absolute top-0 right-0 w-[min(44vw,20rem)] translate-x-[34%] -translate-y-[6%] opacity-75 md:w-[min(30vw,28rem)] md:translate-x-[30%] md:-translate-y-[10%]">
          <LivingBranch />
        </div>
      )}
      <PetalCanvas intensity={intensity} contained />
    </div>
  );
}
