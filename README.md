# ICE Digital Services — Website, Admin Dashboard & Client Portal

Business systems, bookkeeping, inventory management, production costing, software implementation, and SME operational controls platform built with **Next.js (App Router + TypeScript)**, **Tailwind CSS**, and **Firebase (Authentication + Firestore)** and **Supabase Storage** for files.

---

## 1. Application Areas & Route Inventory
- **Public Sales Website**
  - `/` — Sales-led Homepage
  - `/about` — About ICE Digital Services
  - `/services` — Six Core Services Overview
  - `/services/bookkeeping-financial-management`
  - `/services/inventory-stock-management`
  - `/services/production-manufacturing-management`
  - `/services/business-software-implementation`
  - `/services/staff-training-support`
  - `/services/business-process-improvement`
  - `/software` — Business Software Solutions & Honest Fit Comparisons
  - `/blog` & `/blog/[slug]` — Searchable SME Operations Resources
  - `/checklist` — Downloadable Nigerian SME Business Records Checklist
  - `/consultation` — Book a Consultation Form, Discovery Overview & Calendar/WhatsApp CTAs
  - `/contact` — Direct Contact Channels & General Enquiry Form
  - `/privacy` & `/terms` — Plain-language legal drafts (review prior to public launch)
  - `/sitemap.xml` & `/robots.txt` — Canonical SEO sitemap & crawler policy
- **Admin & Staff Dashboard** (`/admin`)
  - Protected by Google Sign-In + Firestore RBAC (`admins` / `users.role` checks).
  - Manage Enquiry Inbox, Clients, Private Client Documents, Appointments, Blog Posts (Draft/Preview/Publish/Archive), Categories, Services, Software Guides, Media Library, Site Settings, Users/Roles, and immutable Audit Logs.
- **Private Client Portal** (`/portal`)
  - Protected by Google Sign-In and isolated by `userId` / `clientUserId` in Firestore Security Rules. Client document and media files live in a **private Supabase Storage bucket** (`ice-files`, paths `client-documents/{clientUserId}/{docId}/` and `media/{mediaId}/`), reached only through the server route `/api/files`, which verifies the caller's Firebase ID token and role (staff upload/delete; a client downloads only their own `client_visible` documents, checked against the Firestore record). Nothing is stored on the web server's local disk. Supabase Storage is used instead of Firebase Storage, which requires the paid Blaze plan.

---

## 2. Environment Variables (`.env.example`)
Never commit `.env` or secret keys to Git. Configure these in Vercel/Netlify or AI Studio Secrets:
- `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` (server-only secrets, required for file uploads/downloads via `/api/files`; without them the route fails with a clear 503 config error — there is no local-disk fallback). The service_role key bypasses Supabase row-level security: keep it only in hosting environment variables, never prefix it with `NEXT_PUBLIC_`, never commit it to Git, and never send it in chat or email.
- `ADMIN_PASSWORD` (optional server-only secret; when set, it is the admin console unlock passcode for all staff and overrides the Firestore-stored passcode)
- `ADMIN_SESSION_SECRET` (optional server-only secret, 16+ characters; signs admin unlock tokens so they survive server restarts — without it, unlock tokens reset on restart)
- `GEMINI_API_KEY` (optional server-only secret if AI features are added later)
- `APP_URL` — Canonical deployment base URL (used for SEO metadata, OpenGraph, `sitemap.xml`, `robots.txt`)
- `RESEND_API_KEY`, `NOTIFICATION_RECIPIENT_EMAIL`, `NOTIFICATION_FROM_EMAIL` — Optional server-side email alert configuration for `/api/enquiries`
- `NEXT_PUBLIC_BUSINESS_PHONE`, `NEXT_PUBLIC_WHATSAPP_NUMBER`, `NEXT_PUBLIC_BUSINESS_EMAIL`, `NEXT_PUBLIC_GOOGLE_CALENDAR_URL`, `NEXT_PUBLIC_GA_MEASUREMENT_ID` — Configurable defaults (can also be managed directly inside **Admin → Site Settings**).

---

## 3. Database Schema & Security Rules
- Data model blueprint: `firebase-blueprint.json`
- Production Firestore rules: `firestore.rules`
- File storage: private Supabase Storage bucket `ice-files` with **no public policies** (the service_role key bypasses RLS, so `/api/files` authorisation is the only door). 5 MB limit and a PDF/PNG/JPG/WEBP/CSV/XLSX/DOCX allowlist are enforced server-side, including a file-signature check against the declared type.
- Admin passcode: the optional unlock passcode hash (scrypt + salt, never plaintext) is stored in Firestore at `admin_lock/passcode`, readable/writable by admins only. A passcode saved in Admin → Settings gates administrator accounts; staff are gated only when the server `ADMIN_PASSWORD` environment secret is set. It is a screen-lock after Google sign-in, not a substitute for Firestore rules or the `/api/files` authorisation checks.
- Security specification & Dirty Dozen test suite: `security_spec.md`, `firestore.rules.test.ts`
- Validate rules with ESLint:
  ```bash
  bunx eslint firestore.rules
  ```
- Before uploads, downloads or the stored admin passcode work live:
  1. **Create the private bucket** in the Supabase dashboard: Storage → New bucket → name `ice-files`, **Public bucket OFF**. Add no storage policies; the bucket must stay private.
  2. **Set server env vars** in the hosting provider (Vercel/Netlify): `SUPABASE_URL` (Project Settings → API → Project URL) and `SUPABASE_SERVICE_ROLE_KEY` (Project Settings → API → `service_role` secret). Server-only: never `NEXT_PUBLIC_`, never in Git, never in chat. Redeploy after setting them.
  3. **Deploy the updated `firestore.rules`** in the Firebase console (Firestore Database → select the named database `ai-studio-86e3de77-a3a6-4931-b5fa-22d2ddd7c3f7`, not `(default)` → Rules, paste the file, Publish; or `bunx firebase-tools deploy --only firestore:rules`). The `admin_lock` rules and the 5 MB document-size validation are part of this update.
  4. **Test** signed in as admin (upload a client document, upload/delete media, set and unlock with a passcode) and as that client in the portal (download the document; confirm an `internal_only` document and another client's document cannot be downloaded).
- Documents uploaded before the storage move point at old server-disk paths (`client_documents/...`, `media/{file}`) and cannot be downloaded from Supabase Storage; re-upload them from Admin so they land under the new `client-documents/...` / `media/{mediaId}/` paths.

---

## 4. Build, Lint & Deployment (Vercel / Netlify)
1. Install dependencies (Bun is the package manager; `bun.lock` is the only lockfile):
   ```bash
   bun install --frozen-lockfile
   ```
2. Type-check, lint, and build for production:
   ```bash
   bun run lint
   bun run build
   ```
3. **Vercel**: Import repository, keep Next.js preset, configure environment variables above, attach custom domain with automatic HTTPS.
4. **Netlify**: Connect repository with `@netlify/plugin-nextjs`, build command `bun run build`, configure environment variables, and enable HTTPS on custom domain.
5. **Backups & Monitoring**:
   - Enable scheduled Firestore exports in Google Cloud Console (`gcloud firestore export`) to a versioned Cloud Storage bucket for point-in-time recovery.
   - Connect Google Search Console and privacy-conscious analytics (`NEXT_PUBLIC_GA_MEASUREMENT_ID`), and monitor server logs for 4xx/5xx spikes.

---

## 5. Pre-Launch Owner Verification Checklist
Before directing paid traffic or publishing broadly, supply and verify in **Admin → Site Settings**:
1. Verified business phone and WhatsApp numbers
2. Verified business email & notification recipient (`RESEND_API_KEY` if email alerts are desired)
3. Confirmed custom domain (`APP_URL`) & DNS HTTPS
4. Approved About Us story, team details, and verified credentials
5. Confirmed service scope boundaries & confirmed software pricing notes
6. Approved client testimonials with written permission to publish
7. Google Calendar consultation scheduling link
8. Legal review of `/privacy` and `/terms` for NDPA compliance
