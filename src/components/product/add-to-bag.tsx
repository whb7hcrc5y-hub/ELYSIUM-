"use client";

import { Check, ShoppingBag } from "lucide-react";
import Link from "next/link";
import type { ProductSlug } from "@/content/products";
import { cn } from "@/lib/cn";
import { addToBag, useBag } from "@/components/providers/bag-store";

/** Adds the piece to the device bag; once there, links to the bag instead. */
export function AddToBag({
  slug,
  labels,
  bagHref,
  className,
}: {
  slug: ProductSlug;
  labels: { add: string; added: string };
  bagHref: string;
  className?: string;
}) {
  const inBag = useBag().some((l) => l.product === slug);
  const base =
    "type-eyebrow press inline-flex w-full items-center justify-center gap-3 px-6 py-4 transition-colors duration-500";

  return inBag ? (
    <Link
      href={bagHref}
      className={cn(base, "border border-foreground text-foreground hover:bg-foreground/5", className)}
    >
      <Check className="size-4" strokeWidth={1.25} aria-hidden />
      {labels.added}
    </Link>
  ) : (
    <button
      type="button"
      onClick={() => addToBag(slug)}
      className={cn(base, "bg-foreground text-background hover:bg-accent hover:text-white", className)}
    >
      <ShoppingBag className="size-4" strokeWidth={1.25} aria-hidden />
      {labels.add}
    </button>
  );
}
