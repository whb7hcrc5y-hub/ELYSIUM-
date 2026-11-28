"use client";

import { Heart } from "lucide-react";
import type { ProductSlug } from "@/content/products";
import { cn } from "@/lib/cn";
import { toggleWishlist, useWishlist } from "@/components/providers/wishlist-store";

export function WishlistButton({
  slug,
  labels,
  variant = "icon",
  className,
}: {
  slug: ProductSlug;
  labels: { save: string; saved: string };
  variant?: "icon" | "full";
  className?: string;
}) {
  const saved = useWishlist().includes(slug);
  const label = saved ? labels.saved : labels.save;

  return (
    <button
      type="button"
      onClick={() => toggleWishlist(slug)}
      aria-pressed={saved}
      aria-label={variant === "icon" ? label : undefined}
      title={label}
      className={cn(
        "group/heart inline-flex items-center justify-center gap-3 transition-colors duration-500",
        variant === "icon"
          ? "size-10 rounded-full bg-white/80 text-[#120d0e] backdrop-blur-md hover:bg-white"
          : "type-eyebrow press w-full border border-border-strong px-6 py-4 hover:border-foreground",
        className,
      )}
    >
      <Heart
        className={cn(
          "size-4 transition-transform duration-500 group-active/heart:scale-90",
          saved && "fill-[#b3142f] text-[#b3142f]",
        )}
        strokeWidth={1.25}
        aria-hidden
      />
      {variant === "full" && <span>{label}</span>}
    </button>
  );
}
