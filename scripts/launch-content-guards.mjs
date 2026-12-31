// Static Phase 4 guards: launch-content defaults must not regress.
// Run: node scripts/launch-content-guards.mjs
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const home = read('components/HomeContent.tsx');
const contact = read('components/ContactContent.tsx');
const pageCopy = readFileSync(new URL('../lib/page-copy.ts', import.meta.url), 'utf8');
const about = read('components/AboutContent.tsx');
const settings = read('lib/site-settings.ts');
const services = read('app/services/page.tsx');
const serviceDetail = read('app/services/[slug]/page.tsx');

const checks = [
  ['no illustrative scenarios on homepage', !home.includes('ILLUSTRATIVE_SCENARIOS') && !home.includes('Illustrative SME Scenarios')],
  ['testimonials section only when approved testimonials exist', home.includes('{approvedTestimonials.length > 0 && (')],
  ['illustrative testimonials filtered out', settings.includes('item.isIllustrative !== true')],
  ['no office-address placeholder', !contact.includes('address will appear') && contact.includes('{siteSettings.officeLocation && (')],
  ['founder-led About default', settings.includes('founder-led by Catherine Eziamaka Igboanugo in Lagos, Nigeria')],
  ['record-keeper angle in About default', settings.includes('Building as a record keeper to remove workbook stress')],
  ['no team-profile claim on About', !about.includes('Leadership & Team Profile') && pageCopy.includes('Founder-Led in Lagos')],
  ['services: scope and fee after discovery, no prices', pageCopy.includes('Scope and fee are confirmed after discovery; no standard prices are published')],
  ['service detail: scope and fee after discovery, no price', serviceDetail.includes('Scope and fee are confirmed after discovery; no standard price is published')],
];
let failed = 0;
for (const [name, ok] of checks) {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`);
  if (!ok) failed += 1;
}
if (failed) process.exit(1);
console.log(`${checks.length}/${checks.length} launch-content guards pass`);
