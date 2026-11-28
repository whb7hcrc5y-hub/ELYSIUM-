/* Pre-optimised AVIF/WebP variants (scripts/process-images.mjs) served through
   <picture>: works identically on a Node server and in the static export,
   where next/image cannot optimise. */
import { images, type ImageId } from "@/content/images.generated";
import { cn } from "@/lib/cn";

interface ResponsiveImageProps {
  id: ImageId;
  alt: string;
  /** Layout width hint, as for next/image `sizes`. */
  sizes: string;
  /** Above-the-fold image: eager load + high fetch priority. */
  priority?: boolean;
  /** Fill the positioned parent (object-fit applies). */
  fill?: boolean;
  fit?: "cover" | "contain";
  className?: string;
  imgClassName?: string;
  onLoad?: () => void;
  draggable?: boolean;
}

/**
 * Responsive product image: AVIF → WebP → WebP fallback, intrinsic
 * width/height (no layout shift), blurred preview behind it while loading,
 * lazy by default.
 */
export function ResponsiveImage({
  id,
  alt,
  sizes,
  priority,
  fill,
  fit = "cover",
  className,
  imgClassName,
  onLoad,
  draggable,
}: ResponsiveImageProps) {
  const img = images[id];
  const srcSet = (list: readonly { w: number; src: string }[]) => list.map((v) => `${v.src} ${v.w}w`).join(", ");
  const fallback = img.webp[img.webp.length - 1].src;

  return (
    <picture
      className={cn(fill ? "absolute inset-0 block" : "block", className)}
      style={{
        backgroundImage: `url("${img.blur}")`,
        backgroundSize: fit,
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        ...(fill ? {} : { aspectRatio: `${img.width} / ${img.height}` }),
      }}
    >
      <source type="image/avif" srcSet={srcSet(img.avif)} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet(img.webp)} sizes={sizes} />
      <img
        src={fallback}
        alt={alt}
        width={img.width}
        height={img.height}
        sizes={sizes}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        draggable={draggable}
        onLoad={onLoad}
        // A cached image can finish before hydration attaches onLoad.
        ref={onLoad ? (el) => void (el?.complete && el.naturalWidth > 0 && onLoad()) : undefined}
        className={cn("block h-full w-full", fit === "contain" ? "object-contain" : "object-cover", imgClassName)}
      />
    </picture>
  );
}
