// Page-copy guards: admin-only editing, fallback defaults, legal pages stay in code.
// Run: node scripts/page-copy-guards.mjs
import { readFileSync } from 'node:fs';
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const rules = read('firestore.rules');
const admin = read('components/admin/AdminPageCopy.tsx');
const lib = read('lib/page-copy.ts');
const hero = read('components/HeroCarousel.tsx');
const home = read('components/HomeContent.tsx');
const settings = read('components/admin/AdminSettingsUsers.tsx');
const checks = [
  ['rules: pageCopyJson capped', rules.includes("data.pageCopyJson.size() <= 90000")],
  ['rules: heroSlidesJson capped', rules.includes("data.heroSlidesJson.size() <= 30000")],
  ['rules: site settings admin-only write', rules.includes("match /site_settings/{settingKey}") && rules.includes('isAdmin() && isValidSiteSettings(incoming())')],
  ['admin: admin-only gate', admin.includes('if (!isAdmin)')],
  ['admin: reorder + hide + add/delete', admin.includes('↑') && admin.includes('Add item') && lib.includes('visible: true')],
  ['admin: at least one visible slide', admin.includes('At least one hero slide must be visible')],
  ['fallback: invalid JSON returns defaults', lib.includes('catch {\n    return DEFAULT_PAGE_COPY;')],
  ['fallback: blank strings keep default', lib.includes("raw.trim() ? raw : fallback")],
  ['hero: reads Admin slides', hero.includes('parseHeroSlides(siteSettings.heroSlidesJson)')],
  ['home: reads page copy', home.includes('parsePageCopy(siteSettings.pageCopyJson).home')],
  ['settings save preserves page copy', settings.includes('pageCopyJson: form.pageCopyJson')],
  ['legal: privacy/terms not in page copy', !lib.includes('privacy: {') && !lib.includes('terms: {')],
];
let failed = 0;
for (const [name, ok] of checks) { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`); if (!ok) failed += 1; }
if (failed) process.exit(1);
console.log(`${checks.length}/${checks.length} page-copy guards pass`);
