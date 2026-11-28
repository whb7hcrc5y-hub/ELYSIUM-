"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useBag } from "@/components/providers/bag-store";

export function BagSummary({ href, labels }: { href: string; labels: { open: string; empty: string; count: string } }) {
  const count = useBag().reduce((n, l) => n + l.quantity, 0);
  return (
    <Link href={href} className="group flex items-baseline justify-between gap-4 py-5">
      <span className="type-body text-muted-foreground">
        {count ? labels.count.replace("{n}", String(count)) : labels.empty}
      </span>
      <span className="type-eyebrow link-luxe">
        {labels.open}
        <ArrowUpRight className="size-3" strokeWidth={1.25} aria-hidden />
      </span>
    </Link>
  );
}
