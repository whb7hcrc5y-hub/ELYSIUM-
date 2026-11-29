# Legal Pages and Compliance Architecture

Decision D12. **No legal text is written or approved by this project.**
Templates are placeholders for counsel; nothing is published as approved.

## Pages

| Page                              | Route (per locale)         |
| --------------------------------- | -------------------------- |
| Privacy Policy                    | `/{locale}/legal/privacy`  |
| Terms and Conditions              | `/{locale}/legal/terms`    |
| Cookie Policy                     | `/{locale}/legal/cookies`  |
| Shipping Policy                   | `/{locale}/legal/shipping` |
| Returns and Refunds               | `/{locale}/legal/returns`  |
| International Customs Information | `/{locale}/legal/customs`  |

- Content stored in `pages` / `page_translations` with status
  `draft → legal_review → approved → published`, version and effective date;
  optional market scoping (different texts per market).
- A page is **reachable only when published**. Until then: footer links are
  hidden, and commerce readiness gates (BACKEND_ARCHITECTURE.md §7) keep
  ordering closed for the affected markets.
- Machine translation allowed only for drafts; legal texts need human review
  per locale (D8).

## Cookie consent

- Inventory of what the site stores today (EXISTING_FEATURES.md §5):
  preferences (`elysium-theme`, `elysium-quiet`, `elysium-sound`, locale and
  currency cookies), functional (`elysium-wishlist`, `elysium-bag`,
  `elysium-fx`, `elysium-intro`, `elysium-install-dismissed`); no analytics or
  marketing today.
- Categories: strictly necessary, preferences, analytics, marketing —
  classification of each item to be confirmed by counsel (UNKNOWN).
- Consent banner + settings page; choices stored (`consents` table for
  signed-in users, first-party cookie for guests) with policy version;
  scripts in non-consented categories never load.

## Compliance topics (UNKNOWN until seller country and markets are confirmed)

Data protection regime(s), consumer rights and withdrawal periods, VAT/IOSS
and import duties, product labelling (composition, care), accessibility
statements, age restrictions for accounts.

## Testing

Unpublished pages are 404 and unlinked; consent blocks scripts before choice;
consent changes apply immediately; versions recorded.
