"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { SlidersHorizontal, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { localizePath } from "@/i18n/paths";
import { cn } from "@/lib/cn";
import { Emblem } from "@/components/brand/emblem";
import { Wordmark } from "@/components/brand/wordmark";
import { useLocale } from "@/components/providers/locale-context";
import { BagLink } from "./bag-link";
import { QuietToggle, SoundToggle } from "./mode-toggles";
import { CurrencySelect, LocaleSelect, ThemeToggle } from "./preference-controls";

export function SiteHeader({
  labels,
  modes,
  bag,
}: {
  labels: Dictionary["header"];
  modes: Dictionary["modes"];
  bag: Dictionary["bag"];
}) {
  const locale = useLocale();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 24));

  useEffect(() => {
    if (!sheetOpen) return;
    closeRef.current?.focus();
    const trigger = triggerRef.current;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setSheetOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      trigger?.focus();
    };
  }, [sheetOpen]);

  return (
    <header
      className={cn(
        // Graphite chrome on every page: consistent, and readable over any tone.
        "tone-graphite sticky top-0 z-40 bg-background/88 pt-[env(safe-area-inset-top)] backdrop-blur-xl transition-[border-color,box-shadow] duration-700 ease-[var(--ease-luxe)]",
        scrolled ? "border-b border-border shadow-[0_12px_40px_-24px_rgb(0_0_0/0.6)]" : "border-b border-transparent",
      )}
    >
      <div className="container-luxe grid h-[var(--header-h)] grid-cols-[1fr_auto_1fr] items-center">
        <nav aria-label={labels.collections} className="hidden items-center gap-10 md:flex">
          <Link href={`${localizePath(locale)}#collections`} className="type-eyebrow link-luxe">
            {labels.collections}
          </Link>
          <Link href={`${localizePath(locale)}#maison`} className="type-eyebrow link-luxe">
            {labels.maison}
          </Link>
          <Link href={localizePath(locale, "/gallery")} className="type-eyebrow link-luxe">
            {labels.gallery}
          </Link>
          <Link href={localizePath(locale, "/journal")} className="type-eyebrow link-luxe">
            {labels.journal}
          </Link>
        </nav>
        <span className="md:hidden" />

        <Link
          href={localizePath(locale)}
          aria-label={labels.home}
          className="group flex items-center gap-2.5 justify-self-center md:gap-3"
        >
          <Emblem className="w-6 transition-transform duration-700 ease-[var(--ease-luxe)] group-hover:-translate-y-0.5 md:w-7" />
          <Wordmark className="text-[1rem] md:text-[1.3rem]" />
        </Link>

        <div className="flex items-center justify-end gap-3 lg:gap-5">
          <div className="hidden items-center gap-7 lg:flex">
            <LocaleSelect label={labels.language} hideLabel />
            <CurrencySelect label={labels.currency} hideLabel />
          </div>
          <div className="hidden items-center lg:flex">
            <QuietToggle labels={modes} />
            <SoundToggle labels={modes} />
          </div>
          <ThemeToggle labels={labels} className="-mr-2" />
          <BagLink href={localizePath(locale, "/account/bag")} label={bag.open} countLabel={bag.count} />
          <button
            ref={triggerRef}
            type="button"
            onClick={() => setSheetOpen(true)}
            aria-label={labels.preferences}
            aria-expanded={sheetOpen}
            aria-controls="preferences-sheet"
            className="-mr-2 inline-flex size-10 items-center justify-center lg:hidden"
          >
            <SlidersHorizontal className="size-4" strokeWidth={1.25} aria-hidden />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {sheetOpen && (
          <>
            <motion.div
              key="scrim"
              className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-[2px] lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              onClick={() => setSheetOpen(false)}
            />
            <motion.div
              key="sheet"
              id="preferences-sheet"
              role="dialog"
              aria-modal="true"
              aria-label={labels.preferences}
              className="fixed inset-x-0 bottom-0 z-50 rounded-t-[1.25rem] border-t border-border bg-background px-[var(--gutter)] pt-6 pb-[calc(env(safe-area-inset-bottom)+2rem)] lg:hidden"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="mb-8 flex items-center justify-between">
                <span className="type-eyebrow text-subtle-foreground">{labels.preferences}</span>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={() => setSheetOpen(false)}
                  aria-label={labels.close}
                  className="-mr-2 inline-flex size-10 items-center justify-center"
                >
                  <X className="size-4" strokeWidth={1.25} aria-hidden />
                </button>
              </div>
              <div className="divide-y divide-border border-y border-border">
                <LocaleSelect label={labels.language} className="justify-between py-5" />
                <CurrencySelect label={labels.currency} className="justify-between py-5" />
                <div className="flex items-center justify-between py-3">
                  <span className="type-eyebrow text-subtle-foreground">{labels.theme}</span>
                  <ThemeToggle labels={labels} showLabel className="py-2" />
                </div>
                <div className="flex items-center justify-between py-3">
                  <span className="type-eyebrow text-subtle-foreground">{modes.quiet}</span>
                  <QuietToggle labels={modes} showLabel className="py-2" />
                </div>
                <div className="flex items-center justify-between py-3">
                  <span className="type-eyebrow text-subtle-foreground">{modes.sound}</span>
                  <SoundToggle labels={modes} showLabel className="py-2" />
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
