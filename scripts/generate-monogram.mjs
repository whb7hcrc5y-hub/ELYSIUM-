/**
 * ELYSIUM monogram "E" — proposals for compact formats (favicon, app icon,
 * small UI). Not wired into the site: the current icons stay until the owner
 * approves (see docs/ELYSIUM/DESIGN_SYSTEM.md §B).
 *
 *   node scripts/generate-monogram.mjs
 *
 * Writes public/brand/proposals/:
 *   monogram-e.svg            standalone Didone E (ivory), transparent
 *   monogram-e-icon.svg       E on the burgundy → black gradient (app/favicon proposal)
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const outDir = join(root, "public/brand/proposals");
mkdirSync(outDir, { recursive: true });

// Hand-drawn Didone capital E (thick stem, hairline arms, bracketed serifs), 100 × 120 box.
const E_PATH =
  "M12 10 H80 C81 18 82 25 83 32 H80.5 C79 22 76 15 68 14 H38 V57 H60 C64 57 66 54 66.5 50 H68.5 V68 H66.5 C66 64 64 61 60 61 H38 V106 H72 C80 106 83 98 84.5 88 H87 L86 110 H12 V107 C18 107 22 106.5 22 103 V17 C22 13.5 18 13 12 13 Z";

const standalone = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 120"><path d="${E_PATH}" fill="#f3e9e1"/></svg>\n`;

const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6e1630"/><stop offset=".55" stop-color="#2a0710"/><stop offset="1" stop-color="#0b0607"/></linearGradient></defs>
<rect width="512" height="512" fill="url(#g)"/>
<g transform="translate(146 106) scale(2.5)"><path d="${E_PATH}" fill="#f3e9e1"/></g>
</svg>\n`;

writeFileSync(join(outDir, "monogram-e.svg"), standalone);
writeFileSync(join(outDir, "monogram-e-icon.svg"), icon);
console.log("✓ proposals →", outDir);
