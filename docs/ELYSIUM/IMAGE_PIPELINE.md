# Image Pipeline — Specification

## Current state (verified)

| Step                               | Implementation                                                                               | Source                                      |
| ---------------------------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------- |
| Originals kept untouched           | `public/images/products/<slug>/original/`                                                    | repository tree                             |
| Crops (views/details) lossless PNG | `scripts/process-images.mjs` (`jobs`, `extract`)                                             |                                             |
| Variants                           | widths `[480, 800, 1200, 1600]` capped at native width; AVIF q62, WebP q84                   | `scripts/process-images.mjs:71,106-107`     |
| Blur placeholder                   | 16 px WebP data URI                                                                          | `scripts/process-images.mjs:111`            |
| Typed manifest                     | `src/content/images.generated.ts` (`ImageId`, sizes, variants, lossless)                     |                                             |
| Delivery                           | `<picture>` AVIF → WebP, intrinsic `width/height`, lazy by default, `fetchpriority` for hero | `src/components/media/responsive-image.tsx` |
| Zoom                               | lossless file as second level; zoom capped at ~1.25 CSS px per image px                      | `use-pan-zoom.ts`, `image-stage.tsx`        |
| Caching                            | service worker cache-first for `/images/`                                                    | `public/sw.js`                              |
| Storage                            | all images in git under `public/`                                                            | TECHNICAL_RISKS R14                         |

## 1. Purpose

Deliver the final HD photography sharply, fast and without layout shift, on
any device, and enable deep zoom from real high-resolution sources.

## 2. User experience

Instant blurred preview → sharp image; no jumps; zoom reveals real detail up
to the source resolution and says when the limit is reached.

## 3. Technical architecture (extensions)

1. **Sources:** masters (e.g. TIFF/16-bit or max-quality JPEG) outside git —
   object storage (S3-compatible / R2 / GCS — UNKNOWN) with a manifest; git
   keeps only the manifest and small fallbacks.
2. **Variants:** widths 480/800/1200/1600/2400/3200 (capped at master width);
   AVIF + WebP; visual-quality targets reviewed per category (photos vs
   details) — no blind recompression.
3. **Deep zoom:** for very large masters (≥ 6000 px), tile pyramids
   (DZI/IIIF-style) instead of one huge file; the viewer requests tiles for the
   visible region. Below that size the current two-level approach is enough.
4. **Art direction:** per-slot focal point and crops for mobile/desktop (the
   `MediaSlot.focus` field exists in `src/content/media.ts`); campaign slots
   get separate desktop (21:9 / 16:9) and mobile (4:5 / 9:16) crops.
5. **CDN-ready:** content-hashed filenames (`name.<hash>.avif`) so CDN and
   service worker caches never serve stale files (fixes TECHNICAL_RISKS R10);
   long `Cache-Control: immutable`.
6. **Colour:** convert to sRGB with embedded profile stripped after
   conversion; keep originals' profiles in masters.
7. **Provenance:** keep `kind` (`photograph | studio-render | concept-render`)
   on every image; only `photograph` may be presented as product photography.

## 4. Dependencies

sharp (existing). Object storage + CDN (UNKNOWN). Tiling: sharp `.tile()` can
generate DZI — no new dependency needed.

## 5. Required assets

Final photography from the owner (final stage), with shot list per product:
front (collar raised), front (collar folded), back, sides, details (embroidery,
zip, lining, fabric), campaign images.

## 6. Backend requirements

Build-time processing; optional upload pipeline (admin) later.

## 7. Security considerations

Strip EXIF/GPS metadata from published variants; signed upload URLs if an
admin upload is added.

## 8. Testing criteria

Manifest matches files; no variant wider than its master; CLS = 0 on product
and home pages; LCP image prioritised; visual diff of quality per category;
tiles load only for the visible region.

## 9. Implementation stage

Pipeline extensions: Phase 1. Real photography: final stage.
