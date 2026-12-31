# Logo favicon + link preview

Catherine asked (2026-12-31) how to make her logo show with her link in the
browser. Built on branch `logo-favicon-link-preview`, not pushed/merged until
she approves each step.

## What was built

- **Browser tab / bookmarks / home screen:** `app/icon.tsx` (512×512) and
  `app/apple-icon.tsx` (180×180) generate PNG icons at runtime from the
  existing `public/images/ice-logo.png` via `lib/brand-images.tsx` — no new
  binary assets are committed. `app/manifest.ts` adds name/theme/icons for
  "Add to Home Screen".
- **Shared-link preview (WhatsApp/Facebook/X):** `app/opengraph-image.tsx`
  and `app/twitter-image.tsx` generate a 1200×630 banner (logo + name +
  tagline) wired into OpenGraph + Twitter metadata in `app/layout.tsx`.
- **No more localhost previews:** `metadataBase` now defaults to
  `https://icedigitalservices.vercel.app` when `APP_URL` is unset; setting
  `APP_URL` in Vercel still overrides it (e.g. a future custom domain).

## Test after push/merge/deploy

1. Open the site — ICE logo in the browser tab (hard-refresh if cached).
2. Share `https://icedigitalservices.vercel.app/?v=2` on WhatsApp — banner
   card should show. WhatsApp caches old previews, so the `?v=2` forces a
   fresh fetch; the plain link catches up on its own.
3. Phone: browser menu → Add to Home Screen — ICE icon + "ICE Digital".

Guards: `node scripts/favicon-guards.mjs` (14 checks).
