import { cn } from "@/lib/cn";

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("type-wordmark inline-block leading-none", className)} style={{ marginRight: "-0.32em" }}>
      ELYSIUM
    </span>
  );
}
