# Product assets — what exists, what is still required

Everything is wired through `src/content/products.ts`. Adding an asset is a
data change: drop the file in `public/media/products/<slug>/` and fill the slot.
The product page grows the matching mode (360°, 3D, zip) automatically.

## Current state

| Product       | Asset                 | Status                                                                                                      |
| ------------- | --------------------- | ----------------------------------------------------------------------------------------------------------- |
| ELYSIUM Black | Front                 | **Concept render**, retouched to spec (pink lining added). Labelled "Concept render" on site.               |
| ELYSIUM Black | Fabric                | Crop of the concept render's fabric swatch.                                                                 |
| ELYSIUM White | Front                 | **Concept render**, retouched (bordeaux lining added, sakura recoloured pink → crimson/bordeaux). Labelled. |
| both          | Back, left, right     | Missing — shown as "Coming soon" thumbnails.                                                                |
| both          | Embroidery close-up   | Missing — the embroidery zoom currently magnifies the front image (resolution-limited).                     |
| both          | Zip & lining close-up | Missing.                                                                                                    |
| both          | 360° sequence         | Missing — 360° mode hidden.                                                                                 |
| both          | 3D model (GLB)        | Missing — 3D mode hidden.                                                                                   |
| both          | Zipper states         | Missing — zip interaction hidden.                                                                           |
| both          | Prices                | Not set — "Price to be announced" in every currency.                                                        |

Source renders are kept in `design/source/`; the retouch is reproducible with
`python3 scripts/retouch-concepts.py`.

## Photography brief (per product)

Same garment, same form, same light for every view. JPEG or AVIF, sRGB,
long edge ≥ 3000 px (≥ 5000 px for close-ups), neutral dark-graphite seamless
background (#1a1516 ± a little), no retouching of construction or colour.

| View id        | What                                                                                      |
| -------------- | ----------------------------------------------------------------------------------------- |
| `front`        | Full garment, zip closed, centred                                                         |
| `back`         | Full garment from behind                                                                  |
| `left`/`right` | Profiles                                                                                  |
| `embroidery`   | Macro of the sakura embroidery (shoulder/chest), raking light so thread relief is visible |
| `lining`       | Zip partly open, lining visible, metal teeth in focus                                     |
| `fabric`       | Flat macro of the knit                                                                    |

Hotspot positions (`hotspots[].x/y`, 0–1 of the `front` image) must be
re-measured when the front photograph changes.

## 360° sequence (`turntable`)

- Turntable shoot, fixed camera, **36 or 72 frames** per revolution
  (10° / 5° steps), identical framing and exposure.
- Optional extra rows at other camera heights (e.g. −15°, 0°, +15°) enable
  vertical viewing: `rows: 3`, frames ordered row by row.
- 1600–2000 px tall, JPEG q≈82, numbered `00.jpg … 35.jpg`.

## 3D model (`model`)

- GLB (glTF 2.0 binary), real-world scale in metres, Y up, garment on a
  hidden form or self-standing, ≤ 15 MB, ≤ 200k triangles, textures ≤ 4k
  (KTX2/WebP welcome).
- PBR materials. Name materials so the viewer can tune them:
  `…zip…`/`…slider…`/`…metal…` (metallic hardware), `…embroid…`/`…sakura…`
  (embroidery), everything else is treated as fabric (matte, sheen).
- Lining modelled as its own mesh/material, visible when opened.
- **Zipper animation:** one clip (e.g. `zipper_open`, 0 → closed, end → fully
  open) moving the slider and opening the front panels. Set
  `model.zipperClip` to its name.
- `hotspots[].position3d`: the detail's coordinates in model space, for the
  camera to fly to.

## Zipper photo sequence (`zipper`)

Alternative to the 3D clip: 12–24 frames of the same front shot, zip from
closed to fully open, lining revealed progressively. Provide `track`
(x and y-range of the zipper on the image, 0–1).
