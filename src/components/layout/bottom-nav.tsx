"use client";

import { motion } from "framer-motion";
import { LayoutGrid, Search, ShieldCheck, UserRound, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { primaryNavigation, type PrimaryNavItem } from "@/config/navigation";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { localizePath, stripLocale } from "@/i18n/paths";
import { cn } from "@/lib/cn";
import { useLocale } from "@/components/providers/locale-context";

const icons: Record<PrimaryNavItem["icon"], LucideIcon> = {
  catalog: LayoutGrid,
  search: Search,
  authenticity: ShieldCheck,
  account: UserRound,
};

/**
 * Primary navigation. Mobile: a full-width bar anchored to the safe area.
 * Desktop: a floating, centred pill — the same four destinations.
 */
export function BottomNav({ label, items }: { label: string; items: Dictionary["nav"]["items"] }) {
  const locale = useLocale();
  const current = stripLocale(usePathname());

  return (
    <nav
      aria-label={label}
      className={cn(
        "tone-graphite fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/88 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl",
        "md:inset-x-auto md:bottom-6 md:left-1/2 md:-translate-x-1/2 md:rounded-full md:border md:p-1.5 md:shadow-[0_18px_50px_-24px_rgb(0_0_0/0.35)]",
      )}
    >
      <ul className="grid h-[var(--nav-h)] grid-cols-4 md:flex md:h-auto md:gap-1">
        {primaryNavigation.map((item) => {
          const Icon = icons[item.icon];
          const active = current === item.href || current.startsWith(`${item.href}/`);
          return (
            <li key={item.key} className="relative">
              <Link
                href={localizePath(locale, item.href)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex h-full flex-col items-center justify-center gap-1.5 transition-colors duration-500",
                  "md:flex-row md:gap-2.5 md:rounded-full md:px-5 md:py-3",
                  active ? "text-foreground md:text-background" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="bottom-nav-active"
                    className="absolute inset-x-[30%] top-0 h-px bg-accent-text md:inset-0 md:h-auto md:rounded-full md:bg-foreground"
                    transition={{ type: "spring", stiffness: 380, damping: 36 }}
                    aria-hidden
                  />
                )}
                <Icon className="relative size-[1.15rem] md:size-4" strokeWidth={1.25} aria-hidden />
                <span className="relative text-[0.625rem] font-medium tracking-[0.16em] uppercase md:text-[0.6875rem] md:tracking-[0.2em]">
                  {items[item.key]}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
