# Phase 4 launch content — approved defaults (2026-12-30)

Branch: `phase-4-launch-content` (local only until Catherine approves push).
Site now on Vercel subdomain `icedigitalservices.vercel.app`; custom domain later.

## Built
1. Illustrative SME scenarios removed from homepage. Client Feedback section
   renders only when approved testimonials exist in Admin Settings, and any
   testimonial flagged illustrative is filtered out.
2. Office-address placeholder removed from Contact. Address card shows only
   when Catherine saves a verified office location in Admin Settings.
3. Founder-led About: default story names Catherine Eziamaka Igboanugo,
   Lagos, Business Operations and Records Officer, business analysis and
   product/project management background, record-keeper/workbook-stress angle.
   Previous default stories resolve to the new founder story; a custom story
   Catherine saves in Admin still wins. "Leadership & Team Profile" replaced
   with "Founder-Led in Lagos"; no team/credential claims beyond evidence.
4. No prices: Services overview, service detail and About state scope and
   fee are confirmed after discovery; no standard prices published.
   (Software-directory pricing notes describe third-party licences, not ICE fees.)
5. Contact/home wording no longer implies a team ("Contact ICE").

## Still Catherine / external
- Verified WhatsApp/email already showing on live site — confirm in Admin
  Settings they are the ones to publish; hide office address unless verified.
- Calendar link later (form + WhatsApp first) — Admin Settings field exists.
- NDPA/legal review before real client data; privacy/terms draft notices stay
  until review. App Check still deferred from Phase 3.
- Testimonials only with written permission, entered in Admin Settings.

## Resend enquiry notifications — setup instructions (Catherine, in Vercel)
Code already sends via Resend only when ALL THREE server env vars are set
(`app/api/enquiries/route.ts`); otherwise enquiries still save to Admin with
no email. No code change needed.

1. Create a Resend account (resend.com) with Catherine's own email.
2. Verify a sending domain in Resend (Domains → Add Domain, add the DNS
   records Resend shows at the domain registrar). Until a custom domain
   exists, Resend's test sender `onboarding@resend.dev` can send only to
   Catherine's own Resend account email — enough to test notifications to
   herself, not a launch sender.
3. Resend → API Keys → create a key (sending access). Never paste it in chat
   or screenshots.
4. Vercel project `icedigitalservices` → Settings → Environment Variables,
   add NEW entries (do not edit other environments' entries), scope
   Production + Preview:
   - `RESEND_API_KEY` = the Resend key
   - `NOTIFICATION_RECIPIENT_EMAIL` = Catherine's inbox for enquiry alerts
   - `NOTIFICATION_FROM_EMAIL` = verified sender, e.g.
     `ICE Digital Services <enquiries@your-domain>` (or the Resend test
     sender while testing)
5. Redeploy the Production deployment (env vars apply to new deployments).
6. Test: submit the consultation form on the live site; email should arrive
   and the enquiry should appear in Admin. If no email, check all three
   names are exact and the deployment was created after saving them.
7. Billing: Resend free tier exists; any paid upgrade/card is Catherine's
   separate decision — do not assume.
