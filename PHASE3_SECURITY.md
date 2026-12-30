# Phase 3 Security — audit, fixes, decisions

Branch `phase-3-security` (from merged Phase 2 content). Catherine approved defaults + preview push 2026-12-30.
No real client data until preview test + rules publish + merge approval.

## Audit findings

1. **Hardcoded super-admins** — two Gmail addresses in `firestore.rules`,
   `lib/firebase.ts`, `lib/server-admin-passcode.ts` (public repo). Verified-email
   required, so not spoofable, but permanent and public. Removing them before an
   `admins/{uid}` marker exists for Catherine would lock her out.
2. **Staff nearly admin** — staff could delete media/client documents, rewrite
   public site settings, read audit logs, rewrite enquiry/support content and
   relink a client record to another user.
3. **Role-definition drift** — server passcode/files treated `users.role == 'admin'`
   as admin; Firestore rules require bootstrapped email or `admins/{uid}` marker.
4. **Rules untested** — Dirty Dozen was spec only (`firestore.rules.test.ts`).
5. **Enquiry spam** — form calls rate-limited `/api/enquiries`, then writes
   Firestore directly; anyone can bypass the API and write enquiries (and
   analytics events) straight to Firestore within rule validation. Honeypot +
   API rate limit do not bind direct writes. Real fix: Firebase App Check
   enforcement (reCAPTCHA v3) in console, or server-side write with a service
   account (new secret to manage).
6. **Passcode** — scrypt hash in Firestore, admin-only rules, rate-limited unlock,
   8-hour unlock token. It is a screen lock: it does not gate direct Firestore
   access with a stolen admin Google session, and staff are gated only if
   `ADMIN_PASSWORD` env is set. Keep as screen lock or drop — Catherine's call.

## Safe fixes built locally

- Rules: media + client-document delete admin-only; site-settings write
  admin-only; audit-log read admin-only; enquiry staff update triage fields
  only; support staff update reply fields only; client `userId` immutable for
  staff; appointment identity fields immutable; media/document `uploadedBy`
  immutable; user profile `uid` bound to doc id; admin marker bound to doc id
  + granter; no deleting your own admin marker.
- Server: `users.role` alone no longer grants admin (aligns with rules).
- App Check: optional client init when
  `NEXT_PUBLIC_FIREBASE_APPCHECK_SITE_KEY` is set; no enforcement yet.
- Tests: `scripts/security-guards.mjs` (static, runnable now);
  `tests/dirty-dozen.rules.test.mjs` (executable emulator harness, needs
  `@firebase/rules-unit-testing` + Java/emulator — not run locally).

## Decisions approved by Catherine (2026-12-30)

1. Keep both hardcoded admin emails for now (avoid lockout).
2. Staff narrowing accepted: staff cannot delete media/client documents,
   change site settings, or read audit logs; Admin only.
3. App Check later; honeypot/rate-limit for now.
4. Keep admin passcode screen lock.
5. Remove Admin footer link, keep Client Portal footer link. Direct /admin
   URL still works for Catherine/staff bookmark.
