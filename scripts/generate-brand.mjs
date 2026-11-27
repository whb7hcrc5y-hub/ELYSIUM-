/**
 * ELYSIUM emblem — single source of truth for every brand asset.
 *
 *   node scripts/generate-brand.mjs            → SVGs in public/brand/
 *   node scripts/generate-brand.mjs --png      → also rasterises app icons
 *                                                 (needs Playwright + Chromium)
 *
 * Concept: a phoenix rising. Its wings are sakura petals (notched tips), its
 * body a faceted red diamond, its tail three gold strokes. Framed variant sits
 * inside a gold rhombus for packaging and tags.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const brandDir = join(root, "public/brand");
const iconDir = join(root, "public/icons");
mkdirSync(brandDir, { recursive: true });

const f = (n) => Number(n.toFixed(2));
/** Sakura petal: base at (0,0), tip at (0,-L), notch at the tip. */
function petal(L, w) {
  return `M0 0 C ${f(-w * 0.95)} ${f(-L * 0.22)}, ${f(-w * 1.05)} ${f(-L * 0.78)}, ${f(-w * 0.34)} ${f(-L)} L 0 ${f(-L * 0.87)} L ${f(w * 0.34)} ${f(-L)} C ${f(w * 1.05)} ${f(-L * 0.78)}, ${f(w * 0.95)} ${f(-L * 0.22)}, 0 0 Z`;
}

const GOLD = ["#d8c08e", "#a8885a", "#c9ad78"];

function defs(id) {
  return `<defs>
<linearGradient id="${id}w" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="-42"><stop offset="0" stop-color="#3d0a17"/><stop offset=".55" stop-color="#7a1530"/><stop offset="1" stop-color="#b02443"/></linearGradient>
<linearGradient id="${id}s" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="-29"><stop offset="0" stop-color="#2a0710"/><stop offset="1" stop-color="#6e1630"/></linearGradient>
<linearGradient id="${id}c" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="-22"><stop offset="0" stop-color="#8a1a2e"/><stop offset="1" stop-color="#d0304a"/></linearGradient>
<linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${GOLD[0]}"/><stop offset=".5" stop-color="${GOLD[1]}"/><stop offset="1" stop-color="${GOLD[2]}"/></linearGradient>
</defs>`;
}

/**
 * @param {{ frame?: boolean, tail?: boolean, mono?: string, id?: string }} o
 * Geometry lives in a 120×120 box.
 */
function emblemBody({ frame = false, tail = true, mono, id = "e" } = {}) {
  const fill = (grad) => (mono ? mono : `url(#${id}${grad})`);
  const gold = mono ? mono : `url(#${id}g)`;
  const out = [];
  if (!mono) out.push(defs(id));
  if (frame) out.push(`<path d="M60 3 L117 60 L60 117 L3 60 Z" fill="none" stroke="${gold}" stroke-width="1.1"/>`);
  for (const s of [-1, 1]) {
    out.push(
      `<path d="${petal(29, 8)}" transform="translate(${60 + s * 5} 69) rotate(${s * 64})" fill="${fill("s")}"${mono ? ' opacity=".7"' : ""}/>`,
    );
    out.push(
      `<path d="${petal(42, 10.5)}" transform="translate(${60 + s * 4} 64) rotate(${s * 31})" fill="${fill("w")}"/>`,
    );
    if (!mono)
      out.push(
        `<path d="M0 -5 C 1.2 -16, 1.2 -27, 0 -36" transform="translate(${60 + s * 4} 64) rotate(${s * 31})" fill="none" stroke="${gold}" stroke-width=".7" stroke-linecap="round" opacity=".9"/>`,
      );
  }
  out.push(`<path d="${petal(22, 6.5)}" transform="translate(60 57)" fill="${fill("c")}"/>`);
  if (mono) {
    out.push(`<path d="M60 55 L71 70 L60 92 L49 70 Z" fill="${mono}"/>`);
  } else {
    out.push(`<path d="M60 55 L71 70 L60 92 L49 70 Z" fill="#b3142f"/>`);
    out.push(`<path d="M60 55 L49 70 L60 70 Z" fill="#d8304a"/>`);
    out.push(`<path d="M49 70 L60 92 L60 70 Z" fill="#7d0e22"/>`);
    out.push(`<path d="M71 70 L60 92 L60 70 Z" fill="#9a1128"/>`);
    out.push(`<path d="M60 55 L71 70 L60 92 L49 70 Z" fill="none" stroke="${gold}" stroke-width=".8"/>`);
  }
  if (tail)
    out.push(
      `<path d="M57 90 C 54 100, 49 107, 42 112 M63 90 C 66 100, 71 107, 78 112 M60 93 L60 113" fill="none" stroke="${gold}" stroke-width="1.1" stroke-linecap="round"/>`,
    );
  return out.join("\n");
}

const svg = (vb, body, extra = "") =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"${extra}>\n${body}\n</svg>\n`;

const files = {
  // Packaging / tags / large brand moments
  "emblem.svg": svg("0 0 120 120", emblemBody({ frame: true })),
  // Website navigation: no frame, cropped to the mark
  "emblem-mark.svg": svg("16 18 88 98", emblemBody({ id: "m" })),
  // Single colour (foil, embossing, engraving)
  "emblem-mono.svg": svg("0 0 120 120", emblemBody({ frame: true, mono: "#000" })),
  // Favicon: bold, no hairlines
  "emblem-favicon.svg": svg(
    "0 0 120 120",
    `<rect width="120" height="120" rx="22" fill="#120709"/>\n<g transform="translate(-14 -18) scale(1.23)">${emblemBody({ tail: false, id: "f" })}</g>`,
  ),
  // Product hang tag, 50 × 90 mm
  "product-tag.svg": svg(
    "0 0 500 900",
    `<rect width="500" height="900" rx="18" fill="#2a0710"/>
<rect x="22" y="22" width="456" height="856" rx="10" fill="none" stroke="#a8885a" stroke-width="1.5" opacity=".7"/>
<circle cx="250" cy="70" r="16" fill="#120406" stroke="#a8885a" stroke-width="1.5"/>
<g transform="translate(130 150) scale(2)">${emblemBody({ frame: true, id: "t" })}</g>
<text x="250" y="560" text-anchor="middle" font-family="'Bodoni Moda', Didot, serif" font-size="46" letter-spacing="15" fill="#f4efec">ELYSIUM</text>
<line x1="200" y1="600" x2="300" y2="600" stroke="#a8885a" stroke-width="1.2"/>
<text x="250" y="650" text-anchor="middle" font-family="'Inter Tight', Arial, sans-serif" font-size="16" letter-spacing="5" fill="#d9c7b0">MAISON ELYSIUM</text>
<text x="250" y="760" text-anchor="middle" font-family="'Inter Tight', Arial, sans-serif" font-size="14" letter-spacing="4" fill="#bfa57a">N° ________</text>
<text x="250" y="800" text-anchor="middle" font-family="'Inter Tight', Arial, sans-serif" font-size="12" letter-spacing="3" fill="#9b7f86">VERIFY AUTHENTICITY · ELYSIUM</text>`,
  ),
  // Packaging lid, square
  "packaging-lid.svg": svg(
    "0 0 1000 1000",
    `<rect width="1000" height="1000" fill="#0d0a0b"/>
<rect x="40" y="40" width="920" height="920" fill="none" stroke="#a8885a" stroke-width="2" opacity=".6"/>
<rect x="56" y="56" width="888" height="888" fill="none" stroke="#a8885a" stroke-width=".8" opacity=".4"/>
<g transform="translate(320 250) scale(3)">${emblemBody({ frame: true, id: "p" })}</g>
<text x="500" y="760" text-anchor="middle" font-family="'Bodoni Moda', Didot, serif" font-size="64" letter-spacing="26" fill="#f4efec">ELYSIUM</text>
<text x="500" y="820" text-anchor="middle" font-family="'Inter Tight', Arial, sans-serif" font-size="18" letter-spacing="8" fill="#bfa57a">BORN FROM AMBITION</text>`,
  ),
};

for (const [name, content] of Object.entries(files)) writeFileSync(join(brandDir, name), content);
console.log("✓ SVG assets →", brandDir);

if (process.argv.includes("--png")) {
  // CommonJS resolution also finds a globally installed Playwright.
  const { chromium } = createRequire(import.meta.url)("playwright");
  const browser = await chromium.launch();
  const icon = (size, pad, rounded) =>
    `<html><body style="margin:0;background:transparent"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="${size}" height="${size}">
<defs><radialGradient id="bg" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#2a0a12"/><stop offset="1" stop-color="#0b0607"/></radialGradient></defs>
<rect width="120" height="120" ${rounded ? 'rx="22"' : ""} fill="url(#bg)"/>
<g transform="translate(${60 - 60 * pad} ${58 - 60 * pad}) scale(${pad})">${emblemBody({ id: "i" })}</g></svg></body></html>`;
  const jobs = [
    ["icon-192.png", 192, 1.0],
    ["icon-512.png", 512, 1.0],
    ["icon-maskable-512.png", 512, 0.78],
    ["apple-touch-icon.png", 180, 0.95],
    ["favicon-32.png", 32, 1.25],
  ];
  for (const [name, size, pad] of jobs) {
    const page = await browser.newPage({ viewport: { width: size, height: size } });
    await page.setContent(icon(size, pad, false));
    await page.screenshot({ path: join(iconDir, name), omitBackground: true });
    await page.close();
  }
  await browser.close();
  console.log("✓ PNG icons →", iconDir);
}
