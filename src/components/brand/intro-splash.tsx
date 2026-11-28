"use client";

import { useAnimate, type AnimationSequence } from "framer-motion";
import { useCallback, useEffect, useRef } from "react";
import { siteConfig } from "@/config/site";
import { markIntroSeen } from "@/lib/intro/policy";

const EASE_LUXE = [0.22, 1, 0.36, 1] as const;
const EASE_CURTAIN = [0.76, 0, 0.24, 1] as const;

/** A handful of petals that drift through the opening (start %, drift px, size px, delay s). */
const INTRO_PETALS: Array<{
  left: number;
  top: number;
  dx: number;
  dy: number;
  size: number;
  at: number;
  rot: number;
}> = [
  { left: 72, top: 8, dx: -140, dy: 420, size: 18, at: 0.2, rot: 220 },
  { left: 86, top: 22, dx: -220, dy: 360, size: 12, at: 0.55, rot: -180 },
  { left: 18, top: 4, dx: 90, dy: 460, size: 14, at: 0.9, rot: 260 },
  { left: 58, top: -4, dx: -60, dy: 520, size: 24, at: 1.25, rot: -240 },
  { left: 34, top: 12, dx: 120, dy: 380, size: 10, at: 1.6, rot: 200 },
  { left: 92, top: 48, dx: -260, dy: 260, size: 16, at: 1.9, rot: -160 },
];

/*
 * The wave: a white field with a band that runs pink → rose → deep bordeaux.
 * On a 300%-wide background, moving the position from 100% to 0% carries the
 * band across the wordmark from E to M; its pink edge leads, so every letter
 * blushes first, deepens to bordeaux, then returns to white.
 */
const WAVE_GRADIENT =
  "linear-gradient(90deg, #ffffff 0%, #ffffff 24%, #f3e2e6 28%, #3d0a17 38%, #6e1630 44%, #a63a57 50%, #d98ca0 56%, #f6cdd7 62%, #ffffff 70%, #ffffff 100%)";

/**
 * Full-screen opening sequence. Visibility is decided before first paint by
 * `introInitScript` (see lib/intro/policy.ts); this component only animates
 * and then releases the page. Skippable via button or Escape.
 */
export function IntroSplash({ skipLabel, tagline }: { skipLabel: string; tagline: string }) {
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const exitingRef = useRef(false);
  const sequenceRef = useRef<{ stop: () => void } | null>(null);

  const release = useCallback(() => {
    document.documentElement.removeAttribute("data-intro");
    markIntroSeen();
  }, []);

  const exit = useCallback(
    async (fast: boolean) => {
      if (exitingRef.current || !scope.current) return;
      exitingRef.current = true;
      sequenceRef.current?.stop();
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      try {
        if (reduce) {
          await animate(scope.current, { opacity: 0 }, { duration: 0.35 });
        } else {
          // The Reveal: content dissolves, then the curtain parts from the centre.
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
    [animate, release, scope],
  );

  useEffect(() => {
    const root = document.documentElement;
    if (root.getAttribute("data-intro") !== "pending" || !scope.current) return;
    root.setAttribute("data-intro", "playing");

    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sequence: AnimationSequence = reduce
      ? [
          ["[data-intro-word]", { opacity: [0, 1] }, { duration: 0.4 }],
          ["[data-intro-tagline]", { opacity: [0, 1] }, { duration: 0.4, at: 0 }],
          ["[data-intro-word]", { opacity: 1 }, { duration: 0.7 }],
        ]
      : [
          [
            "[data-intro-word]",
            {
              opacity: [0, 1],
              filter: ["blur(14px)", "blur(0px)"],
              letterSpacing: ["0.55em", "0.24em"],
              paddingLeft: ["0.55em", "0.24em"],
            },
            { duration: 1.3, ease: EASE_LUXE },
          ],
          ["[data-intro-line]", { scaleX: [0, 1], opacity: [0, 1] }, { duration: 1.1, ease: EASE_LUXE, at: 0.45 }],
          [
            "[data-intro-frame]",
            { strokeDashoffset: [1, 0], opacity: [0, 0.55] },
            { duration: 2.2, ease: EASE_LUXE, at: 0.2 },
          ],
          [
            "[data-intro-word]",
            { backgroundPosition: ["100% 0%", "0% 0%"] },
            { duration: 2.3, ease: [0.42, 0, 0.3, 1], at: 0.5 },
          ],
          ["[data-intro-tagline]", { opacity: [0, 1], y: [10, 0] }, { duration: 0.9, ease: EASE_LUXE, at: 1.1 }],
          ...INTRO_PETALS.map((p, i): AnimationSequence[number] => [
            `[data-intro-petal="${i}"]`,
            { opacity: [0, 0.9, 0.9, 0], x: [0, p.dx], y: [0, p.dy], rotate: [0, p.rot] },
            { duration: 2.6, ease: "linear", at: p.at },
          ]),
        ];

    const controls = animate(sequence);
    sequenceRef.current = controls;
    let active = true;
    controls.then(() => {
      if (active) void exit(false);
    });

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") void exit(true);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      active = false;
      window.removeEventListener("keydown", onKey);
      // If the effect is torn down mid-sequence (e.g. React re-running effects
      // in development), hand the intro back so the next run starts cleanly.
      if (!exitingRef.current) {
        controls.stop();
        if (root.getAttribute("data-intro") === "playing") root.setAttribute("data-intro", "pending");
      }
    };
  }, [animate, exit, scope]);

  return (
    <div
      ref={scope}
      className="intro-root fixed inset-0 z-[200] flex-col items-center justify-center text-white"
      role="dialog"
      aria-modal="true"
      aria-label={siteConfig.name}
    >
      {/* Two curtain halves: they part at the end of the Reveal */}
      <div data-intro-curtain="top" aria-hidden className="absolute inset-x-0 top-0 h-[50.5%] bg-[#070606]" />
      <div data-intro-curtain="bottom" aria-hidden className="absolute inset-x-0 bottom-0 h-[50.5%] bg-[#070606]" />
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        {INTRO_PETALS.map((p, i) => (
          <svg
            key={i}
            data-intro-petal={i}
            viewBox="-10 -12 20 24"
            className="absolute"
            style={{ left: `${p.left}%`, top: `${p.top}%`, width: p.size, height: p.size * 1.2, opacity: 0 }}
          >
            <defs>
              <linearGradient id={`intro-petal-${i}`} x1="0" y1="1" x2="0" y2="0">
                <stop offset="0" stopColor="#c4456c" />
                <stop offset="0.5" stopColor="#ee9ab0" />
                <stop offset="1" stopColor="#fbd6df" />
              </linearGradient>
            </defs>
            <path
              d="M0 11 C -7 5, -7 -7, -2.5 -11 Q -1 -10.5 0 -8.6 Q 1 -10.5 2.5 -11 C 7 -7, 7 5, 0 11 Z"
              fill={`url(#intro-petal-${i})`}
            />
          </svg>
        ))}
      </div>
      <div data-intro-content className="relative flex flex-col items-center px-6">
        {/* Gold rhombus drawn around the wordmark */}
        <svg
          aria-hidden
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute -inset-x-[12%] -inset-y-[60%] h-[220%] w-[124%]"
        >
          <path
            data-intro-frame
            d="M50 1 L99 50 L50 99 L1 50 Z"
            pathLength={1}
            fill="none"
            stroke="#c2a575"
            strokeWidth="0.6"
            vectorEffect="non-scaling-stroke"
            style={{ strokeDasharray: 1, strokeDashoffset: 1, opacity: 0 }}
          />
        </svg>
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
        <span
          data-intro-line
          aria-hidden
          className="mt-8 block h-px w-24 origin-center bg-white/40 sm:mt-10 sm:w-32"
          style={{ opacity: 0 }}
        />
        <p data-intro-tagline className="type-eyebrow mt-6 text-white/60" style={{ opacity: 0 }}>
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
  );
}
