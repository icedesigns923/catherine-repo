// Static Phase 3 guards: fail if narrowed rules / aligned admin logic regress.
// Run: node scripts/security-guards.mjs
import { readFileSync } from 'node:fs';

const rules = readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8');
const server = readFileSync(new URL('../lib/server-admin-passcode.ts', import.meta.url), 'utf8');
const footer = readFileSync(new URL('../components/SiteFooter.tsx', import.meta.url), 'utf8');
const checks = [
  ['media delete admin-only', rules.includes("allow delete: if isValidId(mediaId) && isAdmin();")],
  ['client doc delete admin-only', rules.includes("allow delete: if isValidId(docId) && isAdmin();")],
  ['site settings write admin-only', rules.includes("isAdmin() && isValidSiteSettings")],
  ['audit read admin-only', rules.includes("allow list: if isAdmin();\n      allow create: if isValidId(logId)")],
  ['enquiry staff update triage-only', rules.includes("hasOnly(['status', 'assignedTo', 'internalNotes', 'updatedAt'])")],
  ['support staff update reply-only', rules.includes("hasOnly(['status', 'assignedTo', 'staffReply', 'updatedAt'])")],
  ['admin marker bound to doc+granter', rules.includes("incoming().uid == adminId && incoming().grantedBy == request.auth.uid")],
  ['no self admin-marker delete', rules.includes("adminId != request.auth.uid")],
  ['client userId immutable for staff', rules.includes("isStaff() && incoming().userId == existing().userId")],
  ['server: users.role alone not admin', !server.includes("isAdmin = role === 'admin'")],
  ['default deny present', rules.includes("match /{document=**}")],
  ['footer: no Admin link, Client Portal kept', !footer.includes('href="/admin"') && footer.includes('href="/portal"')],
];
let failed = 0;
for (const [name, ok] of checks) {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`);
  if (!ok) failed += 1;
}
if (failed) process.exit(1);
console.log(`${checks.length}/${checks.length} security guards pass`);
