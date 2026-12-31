// Portfolio guards: permission gate, staff edit / admin delete, public published-only.
// Run: node scripts/portfolio-guards.mjs
import { readFileSync } from 'node:fs';
const rules = readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8');
const admin = readFileSync(new URL('../components/admin/AdminPortfolio.tsx', import.meta.url), 'utf8');
const pub = readFileSync(new URL('../lib/public-firestore.ts', import.meta.url), 'utf8');
const home = readFileSync(new URL('../components/HomeContent.tsx', import.meta.url), 'utf8');
const routes = readFileSync(new URL('../lib/routes.ts', import.meta.url), 'utf8');
const checks = [
  ['rules: portfolio match present', rules.includes('match /portfolio_projects/{projectId}')],
  ['rules: public published-only', rules.includes("allow list: if resource.data.status == 'published' || isStaff();\n      allow create: if isValidId(projectId) && isStaff() && isValidPortfolioProject")],
  ['rules: client name needs permission', rules.includes('data.clientName.size() == 0 || data.permissionConfirmed == true')],
  ['rules: delete admin-only', rules.includes('allow delete: if isValidId(projectId) && isAdmin();')],
  ['rules: staff create/update', rules.includes('isStaff() && isValidPortfolioProject(incoming())')],
  ['admin: delete hidden for staff', admin.includes('{isAdmin && (')],
  ['admin: draft/archived hidden note', admin.includes('Draft and Archived are hidden')],
  ['public: client name stripped without permission', pub.includes('clientName: publicClientName(raw)')],
  ['homepage: portfolio cards link detail + view all', home.includes('href={`/portfolio/${project.slug}`}') && home.includes('href="/portfolio"')],
  ['nav: /portfolio not anchor', routes.includes("href: '/portfolio'") && !routes.includes('/#portfolio')],
];
let failed = 0;
for (const [name, ok] of checks) { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`); if (!ok) failed += 1; }
if (failed) process.exit(1);
console.log(`${checks.length}/${checks.length} portfolio guards pass`);
