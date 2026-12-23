# ICE Digital Services — Website, Admin Dashboard & Client Portal

Business systems, bookkeeping, inventory management, production costing, software implementation, and SME operational controls platform built with **Next.js (App Router + TypeScript)**, **Tailwind CSS**, and **Firebase (Authentication + Firestore + Storage)**.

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
  - Protected by Google Sign-In and isolated by `userId` / `clientUserId` at both Firestore Security Rules and Firebase Storage Rules (`storage.rules`). Client document files live in Firebase Storage under `client-documents/{clientUserId}/{docId}/`, media under `media/{mediaId}/`; nothing is stored on the web server's local disk.

---

## 2. Environment Variables (`.env.example`)
Never commit `.env` or secret keys to Git. Configure these in Vercel/Netlify or AI Studio Secrets:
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
- Production Storage rules: `storage.rules` (default deny; staff manage `client-documents/` and `media/`, a client can download only their own `client_visible` documents; 5 MB limit and a PDF/PNG/JPG/WEBP/CSV/XLSX/DOCX allowlist)
- Admin passcode: the optional unlock passcode hash (scrypt + salt, never plaintext) is stored in Firestore at `admin_lock/passcode`, readable/writable by admins only. A passcode saved in Admin → Settings gates administrator accounts; staff are gated only when the server `ADMIN_PASSWORD` environment secret is set. It is a screen-lock after Google sign-in, not a substitute for Firestore/Storage rules.
- Security specification & Dirty Dozen test suite: `security_spec.md`, `firestore.rules.test.ts`
- Validate rules with ESLint:
  ```bash
  bunx eslint firestore.rules
  ```
- Before uploads, downloads or the stored admin passcode work live, in the Firebase console for this project:
  1. **Enable Firebase Storage** (Build → Storage → Get started) if it is not enabled yet, and check the current Firebase Storage pricing/plan requirements for the project.
  2. **Deploy `storage.rules`** (Storage → Rules, paste the file, Publish; or `bunx firebase-tools deploy --only storage`).
  3. **Deploy the updated `firestore.rules`** (Firestore Database → Rules, paste the file, Publish; or the command below). The `admin_lock` rules and the 5 MB document-size validation are part of this update.
  ```bash
  bunx firebase-tools deploy --only firestore:rules,storage
  ```
- Documents uploaded before the Storage move point at old server-disk paths (`client_documents/...`, `media/{file}`) and cannot be downloaded from Storage; re-upload them from Admin so they land under the new `client-documents/...` / `media/{mediaId}/` paths.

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
