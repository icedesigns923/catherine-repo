# Hero Slides & Page Copy in Admin

Approved defaults (2026-12-31):

1. **Admin → Slides & Page Copy** (Admin-only; staff cannot edit): hero slides add/edit/hide (Visible tick)/reorder (↑ ↓)/delete, with pillar, headline + accent, description, service labels, image URL/path + alt, CTA labels + links.
2. Page copy editable for Homepage sections, About, Contact, Consultation, Checklist (including checklist sections/items), index-page headings (Services/Software/Blog/Portfolio), and Footer. Lists (credibility, problems, sectors, process steps, principles, discovery items, checklist bullets) support add/delete/reorder.
3. Current wording is the fallback: blank fields and invalid/missing saved copy fall back to the defaults in `lib/page-copy.ts`; at least one visible hero slide with a headline is required.
4. **Privacy and Terms stay in code** until NDPA review.
5. Storage: `pageCopyJson` (≤90,000 chars) and `heroSlidesJson` (≤30,000 chars) on `site_settings/public`; writes remain Admin-only in Firestore rules. Site Settings saves preserve both fields.

## Before first save

Publish the updated `firestore.rules` (split parts in workspace) to the named database
`ai-studio-86e3de77-a3a6-4931-b5fa-22d2ddd7c3f7`, otherwise the first page-copy save is refused by rules.
Publishing is additive (two new optional-sized fields on the existing settings doc) and compatible
with the currently running code.

## Test (preview)

1. Admin → Slides & Page Copy: edit a slide headline, hide one slide, reorder, Save — homepage shows the change, hidden slide gone.
2. Edit a homepage section heading + an About card + a checklist item, Save — each page shows the change.
3. Blank a field, Save — default wording returns for that field.
4. Sign in as staff: Slides & Page Copy shows Admin-only message; rules refuse staff writes to `site_settings`.
5. Privacy/Terms unchanged.
