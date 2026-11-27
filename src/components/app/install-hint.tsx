"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Share, SquarePlus, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { Dictionary } from "@/i18n/dictionaries/en";

const DISMISS_KEY = "elysium-install-dismissed";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

type Mode = { kind: "ios" } | { kind: "prompt"; event: BeforeInstallPromptEvent };

function isStandalone() {
  return (
    matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function isIosSafari() {
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (ua.includes("Macintosh") && navigator.maxTouchPoints > 1);
  return ios && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua);
}

/**
 * Discreet "add to home screen" card. Android/Chrome: real install button via
 * `beforeinstallprompt`. iOS Safari (no install API): the two-tap instruction.
 * Hidden once installed or dismissed.
 */
export function InstallHint({ t }: { t: Dictionary["install"] }) {
  const [mode, setMode] = useState<Mode | null>(null);

  useEffect(() => {
    let dismissed = false;
    try {
      dismissed = localStorage.getItem(DISMISS_KEY) === "1";
    } catch {
      /* ignore */
    }
    if (dismissed || isStandalone()) return;

    const onPrompt = (event: Event) => {
      event.preventDefault();
      setMode({ kind: "prompt", event: event as BeforeInstallPromptEvent });
    };
    window.addEventListener("beforeinstallprompt", onPrompt);

    // Let the intro and first impression land before suggesting anything.
    const timer = isIosSafari() ? window.setTimeout(() => setMode({ kind: "ios" }), 9000) : undefined;
    const onInstalled = () => setMode(null);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
      window.clearTimeout(timer);
    };
  }, []);

  const dismiss = () => {
    setMode(null);
    try {
      localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      /* ignore */
    }
  };

  const install = async () => {
    if (mode?.kind !== "prompt") return;
    await mode.event.prompt();
    const { outcome } = await mode.event.userChoice;
    if (outcome === "accepted") setMode(null);
    else dismiss();
  };

  return (
    <AnimatePresence>
      {mode && (
        <motion.aside
          aria-label={t.title}
          className="fixed inset-x-3 bottom-[calc(var(--nav-h)+env(safe-area-inset-bottom)+0.75rem)] z-50 border border-border bg-background/95 p-5 shadow-[0_24px_60px_-30px_rgb(0_0_0/0.5)] backdrop-blur-xl sm:right-6 sm:left-auto sm:w-[22rem] md:bottom-28"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <button
            type="button"
            onClick={dismiss}
            aria-label={t.dismiss}
            className="absolute top-2 right-2 inline-flex size-9 items-center justify-center text-muted-foreground"
          >
            <X className="size-4" strokeWidth={1.25} aria-hidden />
          </button>
          <p className="type-eyebrow text-accent-text">{t.eyebrow}</p>
          <p className="mt-2 pr-6 font-display text-2xl leading-tight">{t.title}</p>
          {mode.kind === "ios" ? (
            <p className="type-body mt-3 text-muted-foreground">
              {t.iosStep1} <Share className="inline size-4 align-[-3px]" strokeWidth={1.25} aria-label="Share" />{" "}
              {t.iosStep2} <SquarePlus className="inline size-4 align-[-3px]" strokeWidth={1.25} aria-hidden />{" "}
              <span className="text-foreground">{t.iosAction}</span>
            </p>
          ) : (
            <button
              type="button"
              onClick={() => void install()}
              className="type-eyebrow mt-5 w-full bg-foreground px-6 py-4 text-background transition-colors duration-500 hover:bg-accent"
            >
              {t.install}
            </button>
          )}
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
