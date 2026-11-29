# Sakura Touch — Specification

## Current state (verified)

| Element                     | Implementation                                                              | Source                                       |
| --------------------------- | --------------------------------------------------------------------------- | -------------------------------------------- |
| Petals                      | single `<canvas>`, sprite-based petals, 3 depth layers, blur by downscaling | `src/components/sakura/petal-canvas.tsx`     |
| Counts                      | full 18/10, calm 9/6, subtle 4/3 (desktop/mobile)                           | `src/components/sakura/intensity.ts:13-16`   |
| Pointer / touch             | petals pushed away from pointer (`pointermove`, `pointerdown`)              | `petal-canvas.tsx`                           |
| Scroll                      | parallax + gust                                                             | `petal-canvas.tsx`                           |
| Towards viewer              | occasional approaching petal                                                | `petal-canvas.tsx`                           |
| Branch                      | SVG branch, twig sway, pointer parallax, proximity rustle                   | `sakura-branch.tsx`, `living-branch.tsx`     |
| Dark sections               | per-section canvas (`SectionSakura`)                                        | `section-sakura.tsx`                         |
| Off switches                | reduced motion, Quiet Luxury, hidden tab, off-screen                        | `petal-canvas.tsx`, `src/lib/modes/modes.ts` |
| Device motion / shake       | **not implemented** (no `devicemotion` code)                                | `grep`                                       |
| Petals settling on garments | **not implemented**                                                         | —                                            |

## 1. Purpose

Make the sakura atmosphere more visible and tactile without hiding content or
pretending to be cloth physics.

## 2. User experience

- More visible petals (higher budget on capable devices).
- On product images, a few petals drift down and **settle on the shoulders**,
  resting at predefined points; a swipe/brush gesture over the image sweeps
  them off (they fall away and fade).
- Optional shake (mobile): a gentle gust that lifts settled petals — only after
  the user enables it (motion permission on iOS).
- Desktop: the pointer parts petals (exists) and can brush settled ones away.
- Never over text, buttons or the price's legibility area (see DESIGN_SYSTEM
  price section).

## 3. Technical architecture

1. **Settle points:** per product image, manually defined coordinates or a
   mask (`settle: { x, y, angle, radius }[]`, normalised 0–1) stored with the
   image entry in `src/content/products.ts`. No surface physics: a petal eases
   to a point, rotates to the stored angle and stays (2D only).
2. **Overlay layer:** a small canvas over the product image (inside the image
   frame, `pointer-events` only for the sweep gesture, never blocking viewer
   zoom — sweep active only at zoom = 1 and outside hotspots).
3. **Sweep:** pointer velocity over a settled petal ≥ threshold → detach with
   that velocity → fall + fade.
4. **Shake:** `DeviceMotionEvent` (acceleration magnitude threshold, debounced);
   iOS requires `DeviceMotionEvent.requestPermission()` from a user gesture —
   an explicit toggle ("Shake to stir the petals"), persisted like other modes.
   Unsupported/denied → feature hidden.
5. **Budgets:** adapt petal count to device capability
   (`hardwareConcurrency`, frame time measurement); pause off-screen (exists).
6. **Off switches:** reduced motion, Quiet Luxury (existing), Save-Data.

## 4. Dependencies

None new (canvas + Pointer Events + DeviceMotion).

## 5. Required assets

Settle coordinates per final product photograph (defined after photography —
coordinates on temporary renders would be wrong). Petal sprites exist.

## 6. Backend requirements

None.

## 7. Security / privacy

Motion sensors only after explicit opt-in; no sensor data stored or sent.

## 8. Testing criteria

Main thread < 2 ms/frame on mid-range mobile; no overlap with text/price
regions; sweep does not trigger zoom/pan; shake only after permission;
everything off under reduced motion and Quiet Luxury.

## 9. Implementation stage

Engine (sweep, shake, budgets): Phase 1. Settle coordinates: after final
photography.
