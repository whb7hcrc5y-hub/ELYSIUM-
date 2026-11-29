# Authenticity System

Decision D13. Today `/{locale}/authenticity` is a placeholder
(`src/app/[locale]/authenticity/page.tsx` → `UpcomingPage`); the hang-tag
artwork has a serial line (`public/brand/product-tag.svg`).

## 1. Purpose

Every garment carries a unique serial and QR code; anyone can verify it on
the official site; the maison sees scan history and suspicious patterns.

## 2. User experience

Scan QR → `https://<domain>/{locale}/authenticity/{token}` (or enter the
serial manually) → result:

- **Genuine** — product, colourway, (size if confirmed), production batch if
  supplied; optional "register ownership" for account holders.
- **Unknown code** — not issued by ELYSIUM; contact support.
- **Void / reported** — explained neutrally.
- **Unusual scan activity** — shown when thresholds are exceeded.

## 3. Technical architecture

- Serial: human-readable, non-sequential (e.g. base32, check digit).
- QR payload: URL with a **random 128-bit token**; only its hash is stored
  (`garment_units.qr_token_hash`). Tokens cannot be derived from serials.
- Lookup via a rate-limited route handler; each scan writes `scan_events`
  (coarse country from CDN header, hashed IP/UA — privacy-reviewed).
- Duplicate-scan heuristics (many countries in a short time) → alert in admin.
- Admin: batch generation, printable QR labels, assignment to SKU/order,
  void, history.

## 4. Dependencies

QR generation (small library or server SVG generation — decision at
implementation), database, admin panel.

## 5. Required assets

Label/tag production process and placement on garment — UNKNOWN.

## 6. Backend

Route handler, `garment_units`, `scan_events`, admin module.

## 7. Security

No enumeration (random tokens, rate limits, uniform response times), no
personal data in QR, scan data minimised, admin-only history.

## 8. Testing

Genuine/unknown/void flows, rate limiting, enumeration attempts, alert
thresholds, printed QR readability at the tag size.

## 9. Stage

Phase 4 (after admin core).
