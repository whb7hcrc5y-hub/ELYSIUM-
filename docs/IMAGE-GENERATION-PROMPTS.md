# Image generation brief — ELYSIUM Black

No image-generation tool was available in the development environment, so
**no new images were generated**. What exists today is cut from the supplied
studio image (`public/images/products/elysium-black/original/…two-collars.png`)
at native resolution. The prompts below are written to be used with an image
model that accepts a **reference image** (image-to-image / product
consistency); attach the supplied studio image to every generation and
generate **each image separately** (no collages).

## Garment identity — paste into every prompt

> Women's fitted jacket in black wool-like fabric with a fine matte texture.
> Sculpted, strongly tailored waist with princess seams and a flared peplum
> hem. Long set-in sleeves. Full-length two-way silver metal zip with two
> rectangular pulls (top and bottom). Collar: tall stand collar that can be
> folded down into a turn-down collar. Inside: dusty-pink lining, visible at
> the neck when the collar is folded. Pink cherry-blossom (sakura) embroidery
> on the wearer's left shoulder only, cascading down the outer left sleeve to
> the cuff, small falling petals. No logos, no other embroidery, no pockets,
> no belt, no buttons.

Global style: high-end fashion e-commerce photography, soft diffused studio
light, true colours, natural fabric texture, sharp focus, 4:5 portrait unless
stated, 3000 px on the long edge or more. Negative prompt: extra pockets,
buttons, belts, logos, changed embroidery placement, embroidery on the right
side, red lining, glossy plastic fabric, distorted zipper, extra pulls,
mannequin seams, text, watermark, collage.

| #   | File (target)               | Prompt (after the identity block)                                                                                                                                                                                                                                                               |
| --- | --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `views/front.png`           | Front view, zip fully closed, stand collar up, on an invisible mannequin, centred, seamless pure white background (#ffffff). Matches the reference exactly.                                                                                                                                     |
| 2   | `views/collar.png`          | Same front view, collar folded down into a turn-down collar revealing the dusty-pink lining at the neck, zip pulled to just below the collar. White background.                                                                                                                                 |
| 3   | `views/back.png`            | Back view, collar up. Plain black back with princess seams; the sakura embroidery continues only where it wraps the left shoulder and outer left sleeve. White background.                                                                                                                      |
| 4   | `details/embroidery.png`    | Macro close-up of the shoulder embroidery: satin-stitch pink cherry blossoms with darker pink centres, thin brown branches, visible thread relief, raking side light, black wool texture around it. Square 1:1, 4000 px.                                                                        |
| 5   | `details/fabric.png`        | Flat macro of the black wool-like fabric, fine woven texture, soft light, no seams. Square 1:1, 4000 px.                                                                                                                                                                                        |
| 6   | `details/zipper.png`        | Close-up of the top zip pull and metal teeth at the stand collar, polished silver, crisp reflections, black fabric around. 4:5.                                                                                                                                                                 |
| 7   | `details/lining.png`        | Close-up inside the folded collar: dusty-pink lining with a fine sheen, neat stitching where it meets the black shell, silver zip top. 4:5.                                                                                                                                                     |
| 8   | `editorial/campaign-01.png` | Editorial campaign photograph: a woman wearing the jacket (collar up), standing in a quiet stone gallery with warm evening light, a single branch of cherry blossom in the background, muted burgundy and ivory palette, cinematic, 3:2 landscape. The jacket must match the reference exactly. |

After generating, put each file at the target path and run
`npm run images` — the pipeline crops nothing for these (add them as jobs in
`scripts/process-images.mjs` without `crop`), encodes AVIF/WebP, updates the
manifest, and the site uses them through `src/content/products.ts`.

**Honesty rule:** generated images must be labelled `studio-render` (or a
dedicated "generated" label) in the registry — never `photograph`.
