// Dirty Dozen Firestore rules tests (executable harness).
// Requires: Firebase Emulator Suite + @firebase/rules-unit-testing.
//   bun add -d @firebase/rules-unit-testing firebase-tools   (needs Java for emulator)
//   bunx firebase emulators:exec --only firestore "node tests/dirty-dozen.rules.test.mjs"
// NOT run in the Phase 3 local build: no Java/emulator in that environment.
import { readFileSync } from 'node:fs';

let testing;
try {
  testing = await import('@firebase/rules-unit-testing');
} catch {
  console.error('Missing @firebase/rules-unit-testing. Install dev deps and run under the Firestore emulator (see header).');
  process.exit(2);
}
const { initializeTestEnvironment, assertFails } = testing;
const { doc, getDoc, setDoc, updateDoc, deleteDoc, collection, getDocs, serverTimestamp } =
  await import('firebase/firestore');

const testEnv = await initializeTestEnvironment({
  projectId: 'ice-rules-test',
  firestore: {
    rules: readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8'),
    host: '127.0.0.1',
    port: 8080,
  },
});

const ts = () => serverTimestamp();
const profile = (uid, role) => ({
  uid, name: 'Test User', email: `${uid}@example.com`, role,
  status: 'active', createdAt: ts(), updatedAt: ts(),
});
const enquiry = (extra = {}) => ({
  name: 'Visitor', businessName: 'Test Co', email: 'v@example.com',
  phone: '+2348000000000', serviceInterest: 'Bookkeeping',
  message: 'Testing enquiry rules', source: '/contact', preferredDate: '',
  status: 'new', assignedTo: '', internalNotes: '', consentGiven: true,
  createdAt: ts(), updatedAt: ts(), ...extra,
});

// Seed with rules disabled.
await testEnv.withSecurityRulesDisabled(async (ctx) => {
  const db = ctx.firestore();
  const now = new Date();
  await setDoc(doc(db, 'users/clientA'), { ...profile('clientA', 'client'), createdAt: now, updatedAt: now });
  await setDoc(doc(db, 'users/staff1'), { ...profile('staff1', 'staff'), createdAt: now, updatedAt: now });
  await setDoc(doc(db, 'clients/clientB_org'), {
    userId: 'clientB', businessName: 'Client B Ltd', contactName: 'Bee',
    contactEmail: 'b@example.com', contactPhone: '', industry: '',
    assignedTeamMember: '', status: 'active', createdAt: now, updatedAt: now,
  });
  await setDoc(doc(db, 'client_documents/clientA_internal_doc'), {
    clientId: 'clientA_org', clientUserId: 'clientA', title: 'Internal',
    description: '', category: 'General', fileName: 'a.pdf',
    mimeType: 'application/pdf', sizeBytes: 10,
    storagePath: 'clients/clientA/a.pdf', downloadUrl: '',
    visibility: 'internal_only', uploadedBy: 'staff1',
    createdAt: now, updatedAt: now,
  });
  await setDoc(doc(db, 'posts/draft_post_1'), {
    title: 'Draft', slug: 'draft-post', excerpt: 'x'.repeat(20),
    body: 'y'.repeat(30), categoryId: 'cat1', categoryName: 'General',
    authorName: 'Author', authorId: 'staff1', featuredImage: '',
    featuredImageAlt: '', seoTitle: '', metaDescription: '',
    canonicalUrl: '', relatedServiceSlug: '', status: 'draft',
    publishedAt: '', createdAt: now, updatedAt: now,
  });
  await setDoc(doc(db, 'audit_logs/log_1'), {
    actorId: 'staff1', actorEmail: 's@example.com', action: 'test',
    entityType: 'users', entityId: 'clientA', summary: 'seed log',
    createdAt: now,
  });
});

const anon = testEnv.unauthenticatedContext().firestore();
const clientA = testEnv.authenticatedContext('clientA', { email: 'clienta@example.com', email_verified: true }).firestore();
const staff = testEnv.authenticatedContext('staff1', { email: 'staff@example.com', email_verified: true }).firestore();
const unverifiedAdmin = testEnv.authenticatedContext('mallory', {
  email: 'icedigitalhub.com@gmail.com', email_verified: false,
}).firestore();

const cases = [
  ['DD-01 self-escalate create', () => setDoc(doc(clientA, 'users/clientA2'), profile('clientA2', 'admin'))],
  ['DD-02 shadow update user', () => updateDoc(doc(clientA, 'users/clientA'), { role: 'staff', isVerified: true, updatedAt: ts() })],
  ['DD-03 unverified admin spoof', () => getDocs(collection(unverifiedAdmin, 'enquiries'))],
  ['DD-04 cross-tenant client get', () => getDoc(doc(clientA, 'clients/clientB_org'))],
  ['DD-05 cross-tenant doc list', () => getDocs(collection(clientA, 'client_documents'))],
  ['DD-06 internal doc access', () => getDoc(doc(clientA, 'client_documents/clientA_internal_doc'))],
  ['DD-07 spoofed support request', () => setDoc(doc(clientA, 'support_requests/req1'), {
    clientId: 'clientB_org', clientUserId: 'clientA', businessName: 'Client B Ltd',
    subject: 'Access test', message: 'Cross-tenant attempt', priority: 'urgent',
    status: 'resolved', assignedTo: '', staffReply: 'Approved',
    createdAt: ts(), updatedAt: ts(),
  })],
  ['DD-08 enquiry inbox scrape', () => getDocs(collection(anon, 'enquiries'))],
  ['DD-09 enquiry shadow field', () => setDoc(doc(anon, 'enquiries/enq_bad'), enquiry({ status: 'qualified', ghostAdminFlag: true }))],
  ['DD-10 draft post leak', () => getDoc(doc(anon, 'posts/draft_post_1'))],
  ['DD-11 audit log delete', () => deleteDoc(doc(staff, 'audit_logs/log_1'))],
  ['DD-12 id poisoning', () => setDoc(doc(anon, 'enquiries/invalid$id!bad'), enquiry())],
];

let failed = 0;
for (const [name, run] of cases) {
  try {
    await assertFails(run());
    console.log(`PASS ${name} denied`);
  } catch {
    console.log(`FAIL ${name} was NOT denied`);
    failed += 1;
  }
}
await testEnv.cleanup();
if (failed) process.exit(1);
console.log('Dirty Dozen: 12/12 denied');
