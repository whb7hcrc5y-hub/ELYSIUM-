# Photography

Real campaign and product photographs live here, e.g.

```
public/media/campaign/hero-main.jpg
public/media/collections/ambition.jpg
```

Then set `src` for the matching slot in `src/content/media.ts`. Until then the
site renders a labelled placeholder with the slot id (e.g. `HERO-MAIN`), so
every frame shows exactly which photograph belongs there.

Delivery guidance: JPEG/AVIF, sRGB, long edge ≥ 2400 px, keep the aspect
ratio declared in the registry (width/height) to avoid layout shift.
