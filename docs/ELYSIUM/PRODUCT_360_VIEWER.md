# 360° Product Viewer — Specification

## Current state (verified)

A frame-sequence turntable **already exists** and is dormant:

- Data type `TurntableSequence { frames, framesPerRow, rows, width, height }` —
  `src/content/products.ts:53-60`.
- Rendering and interaction in `src/components/product-viewer/image-stage.tsx`:
  drag maps to frame index (`pxPerFrame`), vertical drag switches rows when
  `rows > 1`, release inertia, arrow keys, zoom/pan via
  `use-pan-zoom.ts`, whole sequence preloaded after first paint.
- Mode switch in `product-viewer.tsx`: the "360°" mode appears only when
  `product.turntable` is not `null`. Today both products have
  `turntable: null` (`products.ts:111,128`) — **no 360° is shown or simulated**.
- A GLB 3D stage also exists (`model-stage.tsx`, three.js loaded on demand),
  dormant with `model: null`.

## 1. Purpose

Let customers turn the garment through real photographs (or a real 3D model),
per colourway.

## 2. User experience

Poster frame first, progress while frames load, then drag/swipe to turn
(inertia), pinch/wheel zoom, keyboard arrows, "360°" mode in the viewer tabs,
per-colour sequences when switching Black ↔ White / Scarlet. If frames fail:
fall back to the still photographs with a short message.

## 3. Technical architecture

Extensions to the existing engine (no rewrite):

| Gap                                               | Change                                                                                                                                         |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Frames are full-size files, preloaded all at once | Pipeline generates per-frame AVIF/WebP at 2–3 widths; load a low-res pass of all frames first (smooth turning), then sharpen the visible frame |
| No progress/error UI                              | Loading progress (`n / total`), timeout + fallback to stills                                                                                   |
| Zoom on frames uses the frame itself              | When zoomed, load the high-res variant of the current frame only                                                                               |
| Single sequence per product                       | Sequences keyed by colourway (`turntable` per product already maps to colourway because each colour is its own product)                        |
| 24–72 frames                                      | Supported by the type; recommend 36 (10°) or 72 (5°); 24 allowed                                                                               |
| Mobile memory                                     | Cap decoded frames on low-memory devices (`navigator.deviceMemory` where available); low-res pass only below a threshold                       |

Optional real 3D: keep `model-stage.tsx` (GLB, studio lighting, orbit,
zipper clip). Requires a professionally made garment model; cloth realism
depends entirely on the asset.

## 4. Dependencies

Existing: framer-motion, three (3D only). Pipeline: sharp (existing).

## 5. Required assets

Per colourway: turntable shoot, fixed camera and light, 36 or 72 frames
(optionally extra rows at other heights), consistent framing, ≥ 2000 px tall
masters. GLB (optional): see `docs/PRODUCT-ASSETS.md`. **All UNKNOWN until
supplied — must be real photography/models.**

## 6. Backend requirements

None (static assets). CDN recommended for frame delivery.

## 7. Security considerations

Static assets only; no user data.

## 8. Testing criteria

Frame index wraps correctly; drag speed independent of screen width; 60 fps
target on mid-range phones with the low-res pass; fallback when frames 404;
reduced motion: no inertia; keyboard operable; no mode shown without frames.

## 9. Implementation stage

Engine extensions: Phase 1. Asset integration: final photography stage.
