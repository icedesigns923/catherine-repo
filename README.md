# ICE Digital Services — Website, Admin Dashboard & Client Portal

Business systems, bookkeeping, inventory management, production costing, software implementation, and SME operational controls platform built with **Next.js (App Router + TypeScript)**, **Tailwind CSS**, and **Firebase (Authentication + Firestore)**.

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
  - Protected by Google Sign-In and isolated by `userId` / `clientUserId` at both Firestore Security Rules and `/api/files` server download verification.

---

## 2. Environment Variables (`.env.example`)
Never commit `.env` or secret keys to Git. Configure these in Vercel/Netlify or AI Studio Secrets:
- `GEMINI_API_KEY` (optional server-only secret if AI features are added later)
- `APP_URL` — Canonical deployment base URL (used for SEO metadata, OpenGraph, `sitemap.xml`, `robots.txt`)
- `RESEND_API_KEY`, `NOTIFICATION_RECIPIENT_EMAIL`, `NOTIFICATION_FROM_EMAIL` — Optional server-side email alert configuration for `/api/enquiries`
- `NEXT_PUBLIC_BUSINESS_PHONE`, `NEXT_PUBLIC_WHATSAPP_NUMBER`, `NEXT_PUBLIC_BUSINESS_EMAIL`, `NEXT_PUBLIC_GOOGLE_CALENDAR_URL`, `NEXT_PUBLIC_GA_MEASUREMENT_ID` — Configurable defaults (can also be managed directly inside **Admin → Site Settings**).

---

## 3. Database Schema & Security Rules
- Data model blueprint: `firebase-blueprint.json`
- Production Firestore rules: `firestore.rules`
- Security specification & Dirty Dozen test suite: `security_spec.md`, `firestore.rules.test.ts`
- Validate rules with ESLint:
  ```bash
  bunx eslint firestore.rules
  ```
- Deploy updated rules to Firebase:
  ```bash
  bunx firebase-tools deploy --only firestore:rules
  ```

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
