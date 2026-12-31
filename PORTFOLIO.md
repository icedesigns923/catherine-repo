# Portfolio Projects

Admin → Portfolio Projects: staff add/edit/hide (Draft/Archived), Admin-only delete.
Public: `/portfolio` cards + `/portfolio/<slug>` detail; homepage shows up to 3 published
projects with "View all portfolio projects" → `/portfolio`. Nav Portfolio → `/portfolio`.

Anonymised by default: client name is refused by validation + Firestore rules unless
"Written permission to name client confirmed" is ticked, and public rendering strips the
name without permission. No branches/prices/figures without permission.

## Before first use
Publish updated `firestore.rules` to the named database
`ai-studio-86e3de77-a3a6-4931-b5fa-22d2ddd7c3f7` (Firestore → Security → Develop & Test).
Until then Admin save/load and public portfolio reads will fail/return empty.
Images: pick an Image preset in Admin (no URL needed), or a `/images/...` path / public `https://` URL — Media Library files are private.
