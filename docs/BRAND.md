# ELYSIUM emblem

A phoenix rising: its **wings are sakura petals** (with the notched tip of a
real cherry-blossom petal), its **body is a faceted red diamond**, its tail
three gold strokes. Framed in a thin gold rhombus for packaging and tags.

Palette: bordeaux `#3d0a17 → #7a1530 → #b02443`, red `#b3142f / #d8304a`,
muted gold `#d8c08e → #a8885a`.

All files are generated from one source, `scripts/generate-brand.mjs`
(`node scripts/generate-brand.mjs --png` also rasterises the app icons).

| File                              | Use                                                            |
| --------------------------------- | -------------------------------------------------------------- |
| `public/brand/emblem.svg`         | Framed emblem — packaging, tags, large brand moments           |
| `public/brand/emblem-mark.svg`    | Website navigation (header, beside the wordmark)               |
| `public/brand/emblem-mono.svg`    | Single colour — foil, embossing, engraving                     |
| `public/brand/emblem-favicon.svg` | Favicon source (bold, no hairlines)                            |
| `public/icons/*.png`              | Favicon 32, PWA 192/512, maskable 512, Apple touch 180         |
| `public/brand/product-tag.svg`    | Hang tag 50 × 90 mm (wordmark, serial line, authenticity line) |
| `public/brand/packaging-lid.svg`  | Box lid artwork                                                |

Print production: convert text to outlines and specify Pantone/foil in the
print file; the SVGs reference Bodoni Moda / Inter Tight by name.
