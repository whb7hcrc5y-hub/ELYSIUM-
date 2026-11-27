/**
 * Static build for drag-and-drop hosting (Netlify Drop, any static host).
 *
 *   npm run build:static   →  out/  +  elysium-static.zip
 *
 * Differences from the server build:
 * - src/proxy.ts cannot run on a static host, so it is set aside during the
 *   build. Its job is replaced by out/index.html (redirects "/" to the
 *   visitor's language, honouring a saved choice) and out/_redirects.
 * - Currency is not pre-suggested from the visitor's country (no edge
 *   headers); EUR is the default and manual switching works as usual.
 */
import { execSync } from "node:child_process";
import { existsSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const out = join(root, "out");
const zipPath = join(root, "elysium-static.zip");
const proxy = join(root, "src/proxy.ts");
const parked = join(root, "src/proxy.ts.static-build");

const locales = ["en", "ru", "fr", "es", "it"];
const routes = ["catalog", "search", "authenticity", "account"];

function restoreProxy() {
  if (existsSync(parked)) renameSync(parked, proxy);
}
process.on("SIGINT", () => {
  restoreProxy();
  process.exit(130);
});

rmSync(out, { recursive: true, force: true });
rmSync(zipPath, { force: true });

if (existsSync(proxy)) renameSync(proxy, parked);
try {
  execSync("npx next build", { cwd: root, stdio: "inherit", env: { ...process.env, ELYSIUM_STATIC: "1" } });
} finally {
  restoreProxy();
}

// "/" → language: saved choice (cookie) → browser languages → English.
writeFileSync(
  join(out, "index.html"),
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>ELYSIUM</title><meta name="theme-color" content="#070606"><link rel="manifest" href="/manifest.webmanifest">
<link rel="icon" href="/icons/favicon-32.png"><link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="ELYSIUM">
<style>html,body{margin:0;height:100%;background:#070606}</style>
<script>(function(){var L=${JSON.stringify(locales)},m=document.cookie.match(/(?:^|; )elysium_locale=([^;]*)/),l=m&&decodeURIComponent(m[1]);
if(L.indexOf(l)<0){l="en";var n=navigator.languages||[navigator.language||""];for(var i=0;i<n.length;i++){var b=String(n[i]).slice(0,2).toLowerCase();if(L.indexOf(b)>=0){l=b;break}}}
location.replace("/"+l+location.hash)})();</script></head>
<body><noscript>${locales.map((l) => `<a href="/${l}">${l.toUpperCase()}</a>`).join(" ")}</noscript></body></html>
`,
);

// Locale-less deep links (e.g. /catalog) → English version.
writeFileSync(join(out, "_redirects"), routes.map((r) => `/${r}  /en/${r}  302`).join("\n") + "\n");

writeFileSync(
  join(out, "_headers"),
  `/sw.js
  Content-Type: application/javascript; charset=utf-8
  Cache-Control: no-cache, no-store, must-revalidate
/manifest.webmanifest
  Content-Type: application/manifest+json
/_next/static/*
  Cache-Control: public, max-age=31536000, immutable
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
`,
);

execSync(`zip -qr ${JSON.stringify(zipPath)} .`, { cwd: out });
console.log(`\n✓ Static site in out/ and ${zipPath}`);
