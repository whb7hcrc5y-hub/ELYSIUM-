import { images, type ImageId } from "@/content/images.generated";
import { cn } from "@/lib/cn";
import { ResponsiveImage } from "./responsive-image";

/**
 * Shows a small image as what it is — a sharp print at (at most) 1.25× its
 * native size, centred on a quiet mat — instead of stretching it into a frame.
 */
export function NativePrint({ id, alt, className }: { id: ImageId; alt: string; className?: string }) {
  const img = images[id];
  const width = Math.round(img.width * 1.25);
  return (
    <span className={cn("flex items-center justify-center bg-surface p-8", className)}>
      <span className="relative block w-full ring-1 ring-border" style={{ maxWidth: width }}>
        <ResponsiveImage id={id} alt={alt} sizes={`${width}px`} />
      </span>
    </span>
  );
}

/** Native width under which an image should be shown as a print, not a cover. */
export const isSmallImage = (id: ImageId) => images[id].width < 700;
