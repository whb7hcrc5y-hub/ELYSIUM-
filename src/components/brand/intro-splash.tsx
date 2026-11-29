"use client";

import { useAnimate, type AnimationSequence } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { siteConfig } from "@/config/site";
import { markIntroSeen, REPLAY_INTRO_EVENT } from "@/lib/intro/policy";
import { INTRO_ART_RATIO, INTRO_BLOSSOMS, INTRO_GROUND } from "./intro-frames.generated";
import { startIntroPetals } from "./intro-petals";

const EASE_LUXE = [0.22, 1, 0.36, 1] as const;
const EASE_CURTAIN = [0.76, 0, 0.24, 1] as const;

/*
 * Lite variant (reduced motion, Quiet Luxury, low-end devices, Save-Data):
 * the original wordmark with a pink → bordeaux wave.
 */
const WAVE_GRADIENT =
  "linear-gradient(90deg, #ffffff 0%, #ffffff 24%, #f3e2e6 28%, #3d0a17 38%, #6e1630 44%, #a63a57 50%, #d98ca0 56%, #f6cdd7 62%, #ffffff 70%, #ffffff 100%)";

type Variant = "full" | "lite";

/** The three frames of the opening (owner's artwork; see scripts/make-intro-frames.py). */
const FRAMES = [1, 2, 3].map((i) => ({
  src: `/brand/intro/frame-${i}.webp`,
  srcSet: `/brand/intro/frame-${i}-960.webp 960w, /brand/intro/frame-${i}.webp 1672w`,
}));

/** Resolves when every frame is decoded (or rejects after `ms`). */
function preloadFrames(ms: number): Promise<void> {
  const decode = (f: (typeof FRAMES)[number]) => {
    const img = new Image();
    img.sizes = "(max-width: 640px) 132vw, 100vw";
    img.srcset = f.srcSet;
    img.src = f.src;
    return img.decode();
  };
  return Promise.race([
    Promise.all(FRAMES.map(decode)).then(() => undefined),
    new Promise<void>((_, reject) => window.setTimeout(() => reject(new Error("timeout")), ms)),
  ]);
}

function prefersLite(): boolean {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
  if (document.documentElement.getAttribute("data-quiet") === "on") return true;
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (nav.connection?.saveData) return true;
  if ((nav.deviceMemory ?? 8) <= 2) return true;
  if ((navigator.hardwareConcurrency ?? 8) <= 2) return true;
  return false;
}

/**
 * ELYSIUM Sakura — the opening sequence, shown once (first visit; replayable
 * from the footer). Visibility is decided before first paint by
 * `introInitScript` (lib/intro/policy.ts).
 *
 * Full variant — three frames of the same artwork, cross-dissolving:
 *   1. ELYSIUM in sakura branches with the first few blossoms.
 *   2. About half the blossoms open.
 *   3. Full bloom (the artwork itself); petals detach, fall at different
 *      depths and settle beneath the name.
 *   (Optional) a professionally filmed scene — `siteConfig.intro.sceneVideo`;
 *   empty until real footage exists.
 *   Then the curtain parts onto the home page.
 * Any key, click, tap, scroll or the Skip button ends it at once.
 */
export function IntroSplash({ skipLabel, tagline }: { skipLabel: string; tagline: string }) {
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const exitingRef = useRef(false);
  const sequenceRef = useRef<{ stop: () => void } | null>(null);
  const stopPetalsRef = useRef<() => void>(() => {});
  const timersRef = useRef<number[]>([]);
  const [run, setRun] = useState<{ id: number; variant: Variant } | null>(null);

  const cleanupRun = useCallback(() => {
    sequenceRef.current?.stop();
    stopPetalsRef.current();
    stopPetalsRef.current = () => {};
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  }, []);

  const release = useCallback(() => {
    document.documentElement.removeAttribute("data-intro");
    markIntroSeen();
    setRun(null);
  }, []);

  const exit = useCallback(
    async (fast: boolean) => {
      if (exitingRef.current || !scope.current) return;
      exitingRef.current = true;
      cleanupRun();
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      try {
        if (reduce) {
          await animate("[data-intro-stage]", { opacity: 0 }, { duration: 0.35 });
        } else {
          const curtain = { duration: fast ? 0.65 : 1.05, ease: EASE_CURTAIN, delay: fast ? 0.05 : 0.25 };
          await Promise.all([
            animate(
              "[data-intro-content]",
              { opacity: 0, scale: 0.97 },
              { duration: fast ? 0.35 : 0.6, ease: EASE_LUXE },
            ),
            animate("[data-intro-curtain='top']", { y: "-100%" }, curtain),
            animate("[data-intro-curtain='bottom']", { y: "100%" }, curtain),
          ]);
        }
      } finally {
        release();
      }
    },
    [animate, cleanupRun, release, scope],
  );

  // Decide whether to play (first visit, or a replay request) and which variant.
  useEffect(() => {
    const root = document.documentElement;
    const begin = () => {
      exitingRef.current = false;
      root.setAttribute("data-intro", "playing");
      const variant: Variant = prefersLite() ? "lite" : "full";
      if (variant === "full") {
        // The frames (~90 kB together) are fetched only when the intro plays;
        // on a slow connection the light variant plays instead of a half-loaded scene.
        void preloadFrames(2500)
          .then(() => setRun({ id: Date.now(), variant }))
          .catch(() => setRun({ id: Date.now(), variant: "lite" }));
        return;
      }
      setRun({ id: Date.now(), variant });
    };
    const frame = requestAnimationFrame(() => {
      if (root.getAttribute("data-intro") === "pending") begin();
    });
    const onReplay = () => {
      if (root.getAttribute("data-intro") === "playing") return;
      root.setAttribute("data-intro", "pending");
      begin();
    };
    window.addEventListener(REPLAY_INTRO_EVENT, onReplay);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener(REPLAY_INTRO_EVENT, onReplay);
    };
  }, []);

  // Play the chosen variant once its content is mounted.
  useEffect(() => {
    if (!run || !scope.current) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const video = siteConfig.intro.sceneVideo;

    const sequence: AnimationSequence =
      run.variant === "lite"
        ? reduce
          ? [
              ["[data-intro-word]", { opacity: [0, 1] }, { duration: 0.4 }],
              ["[data-intro-tagline]", { opacity: [0, 1] }, { duration: 0.4, at: 0 }],
              ["[data-intro-word]", { opacity: 1 }, { duration: 0.9 }],
            ]
          : [
              [
                "[data-intro-word]",
                { opacity: [0, 1], filter: ["blur(14px)", "blur(0px)"] },
                { duration: 1.2, ease: EASE_LUXE },
              ],
              [
                "[data-intro-word]",
                { backgroundPosition: ["100% 0%", "0% 0%"] },
                { duration: 2.3, ease: [0.42, 0, 0.3, 1], at: 0.4 },
              ],
              ["[data-intro-tagline]", { opacity: [0, 1], y: [10, 0] }, { duration: 0.9, ease: EASE_LUXE, at: 1 }],
            ]
        : [
            // 1 · branches with the first blossoms, out of the dark
            [
              "[data-intro-frame='1']",
              { opacity: [0, 1], filter: ["blur(10px)", "blur(0px)"] },
              { duration: 1.6, ease: EASE_LUXE, at: 0.15 },
            ],
            ["[data-intro-art]", { scale: [1.06, 1] }, { duration: 8.4, ease: [0.25, 0.1, 0.25, 1], at: 0 }],
            ["[data-intro-tagline]", { opacity: [0, 1], y: [10, 0] }, { duration: 0.9, ease: EASE_LUXE, at: 1.4 }],
            // 2 · half in bloom
            ["[data-intro-frame='2']", { opacity: [0, 1] }, { duration: 1.5, ease: "easeInOut", at: 2.3 }],
            // 3 · full bloom
            ["[data-intro-frame='3']", { opacity: [0, 1] }, { duration: 1.6, ease: "easeInOut", at: 4.1 }],
            ...(video
              ? ([["[data-intro-video]", { opacity: [0, 0.92] }, { duration: 1.4, at: 5 }]] as AnimationSequence)
              : []),
            // hold while petals fall and settle (started below)
            ["[data-intro-tagline]", { opacity: 1 }, { duration: 0.1, at: 8.6 }],
          ];

    const controls = animate(sequence);
    sequenceRef.current = controls;
    let active = true;
    controls.then(() => {
      if (active) void exit(false);
    });

    if (run.variant === "full" && !reduce) {
      // Petals detach from the blossoms once the bloom is complete.
      timersRef.current.push(
        window.setTimeout(() => {
          const canvas = scope.current?.querySelector<HTMLCanvasElement>("[data-intro-petals]");
          const art = scope.current?.querySelector<HTMLElement>("[data-intro-art]");
          if (!canvas || !art) return;
          const c = canvas.getBoundingClientRect();
          const a = art.getBoundingClientRect();
          const at = (x: number, y: number) => ({ x: a.left - c.left + x * a.width, y: a.top - c.top + y * a.height });
          stopPetalsRef.current = startIntroPetals(canvas, {
            sources: INTRO_BLOSSOMS.map(([x, y]) => at(x, y)),
            groundY: at(0, INTRO_GROUND).y,
            left: at(0.12, 0).x,
            right: at(0.88, 0).x,
          });
        }, 4600),
      );
    }

    // Never hold anyone hostage: any interaction ends the intro at once.
    const skip = () => void exit(true);
    const arm = window.setTimeout(() => {
      window.addEventListener("pointerdown", skip, { once: true });
      window.addEventListener("wheel", skip, { once: true, passive: true });
      window.addEventListener("touchmove", skip, { once: true, passive: true });
      window.addEventListener("keydown", skip, { once: true });
    }, 250);
    return () => {
      active = false;
      window.clearTimeout(arm);
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("wheel", skip);
      window.removeEventListener("touchmove", skip);
      window.removeEventListener("keydown", skip);
      if (!exitingRef.current) {
        // Torn down mid-sequence (e.g. React re-running effects in development):
        // hand the intro back so the next run starts cleanly.
        cleanupRun();
        const root = document.documentElement;
        if (root.getAttribute("data-intro") === "playing") root.setAttribute("data-intro", "pending");
      }
    };
  }, [animate, cleanupRun, exit, run, scope]);

  const video = siteConfig.intro.sceneVideo;

  return (
    <div
      ref={scope}
      className="intro-root fixed inset-0 z-[200] flex-col items-center justify-center text-white"
      role="dialog"
      aria-modal="true"
      aria-label={siteConfig.name}
      data-variant={run?.variant}
    >
      <div key={run?.id ?? 0} data-intro-stage className="absolute inset-0 flex flex-col items-center justify-center">
        {/* Two curtain halves: they part at the end */}
        <div
          data-intro-curtain="top"
          aria-hidden
          className={`absolute inset-x-0 top-0 h-[50.5%] ${run?.variant === "full" ? "bg-black" : "bg-[#0b0909]"}`}
        />
        <div
          data-intro-curtain="bottom"
          aria-hidden
          className={`absolute inset-x-0 bottom-0 h-[50.5%] ${run?.variant === "full" ? "bg-black" : "bg-[#0b0909]"}`}
        />

        <div
          data-intro-content
          className={
            run?.variant === "full"
              ? "absolute inset-0 flex items-center justify-center overflow-hidden"
              : "relative flex w-full flex-col items-center px-4 sm:px-8"
          }
        >
          {run?.variant === "full" && (
            <>
              <div
                data-intro-art
                className="relative w-[132vw] max-w-none sm:w-[max(100vw,calc(100dvh*var(--intro-ratio)))]"
                style={{
                  aspectRatio: INTRO_ART_RATIO,
                  ["--intro-ratio" as string]: INTRO_ART_RATIO,
                  // feathered edges: the artwork melts into the curtain instead of showing a frame
                  maskImage: "radial-gradient(ellipse 52% 50% at 50% 50%, #000 72%, transparent 100%)",
                  WebkitMaskImage: "radial-gradient(ellipse 52% 50% at 50% 50%, #000 72%, transparent 100%)",
                }}
              >
                {FRAMES.map((f, i) => (
                  // eslint-disable-next-line @next/next/no-img-element -- pre-decoded frames, no optimiser needed
                  <img
                    key={f.src}
                    data-intro-frame={i + 1}
                    src={f.src}
                    srcSet={f.srcSet}
                    sizes="(max-width: 640px) 132vw, 100vw"
                    alt={i === 2 ? siteConfig.name : ""}
                    aria-hidden={i === 2 ? undefined : true}
                    decoding="sync"
                    draggable={false}
                    className="absolute inset-0 h-full w-full select-none"
                    style={{ opacity: 0 }}
                  />
                ))}
              </div>
              <canvas data-intro-petals aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />
              {video && (
                <video
                  data-intro-video
                  aria-hidden
                  className="pointer-events-none absolute right-[2%] bottom-0 h-[70%] w-auto"
                  style={{ opacity: 0 }}
                  muted
                  playsInline
                  autoPlay
                  loop
                  poster={video.poster}
                >
                  <source src={video.src} type={video.type} />
                </video>
              )}
            </>
          )}
          {run?.variant === "lite" && (
            <h2
              data-intro-word
              className="font-wordmark text-[clamp(2.5rem,11.5vw,8.75rem)] leading-none font-normal uppercase select-none"
              style={{
                opacity: 0,
                letterSpacing: "0.24em",
                paddingLeft: "0.24em",
                backgroundImage: WAVE_GRADIENT,
                backgroundSize: "300% 100%",
                backgroundPosition: "100% 0%",
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                color: "transparent",
              }}
            >
              {siteConfig.name}
            </h2>
          )}
          <p
            data-intro-tagline
            className={
              run?.variant === "full"
                ? "type-eyebrow absolute inset-x-0 bottom-[22%] text-center text-white/60 sm:bottom-[16%]"
                : "type-eyebrow relative mt-6 text-white/60"
            }
            style={{ opacity: 0 }}
          >
            {tagline}
          </p>
        </div>

        <button
          type="button"
          onClick={() => void exit(true)}
          className="type-eyebrow absolute right-[max(var(--gutter),env(safe-area-inset-right))] bottom-[max(2rem,calc(env(safe-area-inset-bottom)+1.25rem))] text-white/55 transition-colors duration-500 hover:text-white"
        >
          {skipLabel}
        </button>
      </div>
    </div>
  );
}
