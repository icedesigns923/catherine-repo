# Public image upload in Admin

Approved defaults (Catherine, 2026-12-31):

1. Admin upload own image in Portfolio, Blog, Services and hero Slides
   (page-copy image fields too).
2. A public URL is generated automatically — no URL hunting or pasting.
3. Staff/admin upload only, image only (PNG, JPG, WEBP), max 5 MB,
   file signature checked server-side.
4. Private Media Library unchanged: client/internal files stay in the
   private `ice-files` bucket behind `/api/files`.

## One-time bucket setup (Catherine, before first upload)

Public images live in a **separate public** Supabase bucket. Create it
once, in the same Supabase project as `ice-files`:

1. Supabase Dashboard → your project → **Storage** → **New bucket**.
2. Name: `ice-public-images` (exact).
3. **Public bucket: ON.** (This is the opposite of `ice-files`, which
   stays private. Public means anyone with an image URL can view it —
   correct for website images, never for client/internal files.)
4. Optional but recommended: file size limit `5 MB`, allowed MIME types
   `image/png`, `image/jpeg`, `image/webp`.
5. Create. No policies needed: uploads use the existing server-only
   `SUPABASE_SERVICE_ROLE_KEY`, reads use the public URL.
6. No new Vercel variables. The existing `SUPABASE_URL` +
   `SUPABASE_SERVICE_ROLE_KEY` (Preview + Production) are reused.

Until the bucket exists, upload fails with an error naming the bucket —
nothing is stored anywhere else and there is no local-disk fallback.

## How it works

- Admin button **Upload my own image** → `POST /api/public-images`
  verifies the Firebase ID token and staff/admin role, enforces type,
  size and signature, generates `uploads/{uuid}.{ext}` server-side,
  uploads to `ice-public-images`, returns the public URL.
- The URL is filled into the image field; the form still needs its
  normal Save/Publish. Presets and manual `/images/...` or `https://`
  URLs still work.
- Replacing an image does not delete the old object from the bucket
  (harmless; delete manually in Supabase Storage if ever needed).
- **Delete image** button (beside Upload, shown when the field has an
  image): for an uploaded image it asks to confirm, deletes the object
  from `ice-public-images`, and clears the field; for a preset or
  external image it shows **Remove image** and only clears the field.
  Either way the form still needs its normal Save to update the page.
  Staff/admin only; the server only accepts the exact generated
  `uploads/{uuid}.{png|jpg|webp}` shape in the public bucket.

## Test steps (preview)

1. Create the bucket above.
2. Vercel project **icedigitalservices** → Deployments → Preview,
   branch `public-image-upload` → Visit when Ready → `/admin`.
3. Portfolio Projects → Upload my own image → pick a PNG/JPG/WEBP
   under 5 MB → public URL fills in, preview thumbnail shows → Save
   as Draft, then Publish → image shows on homepage card, `/portfolio`
   and detail page.
4. Repeat once in Blog, Services, and Slides & Page Copy (hero slide
   image), saving each form.
5. Try a PDF or a file over 5 MB → refused with a clear message.
6. Media Library upload/download still works and stays private.
7. Delete image: on an uploaded image, Delete image → confirm → field
   clears, object gone from the bucket; Save the form → page no longer
   shows it. On a preset image, Remove image only clears the field.
