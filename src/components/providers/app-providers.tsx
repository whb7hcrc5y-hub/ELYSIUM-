"use client";

import { MotionConfig } from "framer-motion";
import { useEffect } from "react";
import type { Locale } from "@/i18n/config";
import { LocaleProvider } from "./locale-context";
import { followSystemTheme } from "./theme-store";

export function AppProviders({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  useEffect(() => followSystemTheme(), []);

  return (
    <LocaleProvider locale={locale}>
      {/* Every Framer Motion animation honours prefers-reduced-motion. */}
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LocaleProvider>
  );
}
