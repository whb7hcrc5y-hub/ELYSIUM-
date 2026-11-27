import { cn } from "@/lib/cn";

/**
 * The prominent ELYSIUM wordmark: a slow, continuous bordeaux → red →
 * muted-gold wave across the letters (CSS only; static for reduced motion).
 */
export function AnimatedWordmark({ className, as: Tag = "p" }: { className?: string; as?: "p" | "h1" | "span" }) {
  return (
    <Tag
      className={cn("wordmark-wave font-wordmark leading-[0.9] uppercase select-none", className)}
      style={{ letterSpacing: "0.16em", marginRight: "-0.16em" }}
    >
      ELYSIUM
    </Tag>
  );
}
