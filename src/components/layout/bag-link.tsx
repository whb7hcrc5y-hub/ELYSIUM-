"use client";

import { ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useBag } from "@/components/providers/bag-store";

/** Header bag icon with the number of pieces in the device bag. */
export function BagLink({ href, label, countLabel }: { href: string; label: string; countLabel: string }) {
  const count = useBag().reduce((n, l) => n + l.quantity, 0);
  return (
    <Link
      href={href}
      aria-label={count ? `${label} — ${countLabel.replace("{n}", String(count))}` : label}
      className="relative -mr-2 inline-flex size-10 items-center justify-center transition-colors duration-500 hover:text-accent-text"
    >
      <ShoppingBag className="size-4" strokeWidth={1.25} aria-hidden />
      {count > 0 && (
        <span className="absolute top-1.5 right-1 flex min-w-4 items-center justify-center rounded-full bg-[#b3142f] px-1 text-[0.5625rem] leading-4 font-medium text-white tabular-nums">
          {count}
        </span>
      )}
    </Link>
  );
}
