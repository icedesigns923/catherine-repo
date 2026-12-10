/**
 * Firestore Security Rules Test Specification (Dirty Dozen Adversarial Suite)
 * Run against Firebase Emulator Suite (@firebase/rules-unit-testing) before external production release.
 */

export interface DirtyDozenCase {
  id: string;
  pillar: string;
  collection: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  actor: 'anonymous' | 'clientA' | 'clientB' | 'unverifiedAdminEmail' | 'staff';
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_TESTS: DirtyDozenCase[] = [
  {
    id: 'DD-01-SELF-ESCALATE-CREATE',
    pillar: 'Tiered Identity Logic',
    collection: 'users/clientA',
    operation: 'create',
    actor: 'clientA',
    payload: {
      uid: 'clientA',
      name: 'Mallory',
      email: 'mallory@example.com',
      role: 'admin',
      status: 'active',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-02-SHADOW-UPDATE-USER',
    pillar: 'Validation Blueprints',
    collection: 'users/clientA',
    operation: 'update',
    actor: 'clientA',
    payload: {
      name: 'Client A',
      role: 'staff',
      isVerified: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-03-UNVERIFIED-EMAIL-SPOOF',
    pillar: 'Email Spoofing Test',
    collection: 'enquiries',
    operation: 'list',
    actor: 'unverifiedAdminEmail',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-04-CROSS-TENANT-CLIENT-GET',
    pillar: 'PII Isolation',
    collection: 'clients/clientB_org',
    operation: 'get',
    actor: 'clientA',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-05-CROSS-TENANT-DOC-LIST',
    pillar: 'Secure List Queries',
    collection: 'client_documents',
    operation: 'list',
    actor: 'clientA',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-06-INTERNAL-DOC-ACCESS',
    pillar: 'PII Isolation',
    collection: 'client_documents/clientA_internal_doc',
    operation: 'get',
    actor: 'clientA',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-07-SPOOFED-SUPPORT-REQUEST',
    pillar: 'Master Gate & Referential Integrity',
    collection: 'support_requests/req1',
    operation: 'create',
    actor: 'clientA',
    payload: {
      clientId: 'clientB_org',
      clientUserId: 'clientA',
      businessName: 'Client B Ltd',
      subject: 'Access test',
      message: 'Attempting cross-tenant linkage',
      priority: 'urgent',
      status: 'resolved',
      assignedTo: '',
      staffReply: 'Approved',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-08-ENQUIRY-INBOX-SCRAPE',
    pillar: 'PII Isolation',
    collection: 'enquiries',
    operation: 'list',
    actor: 'anonymous',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-09-ENQUIRY-SHADOW-FIELD',
    pillar: 'Validation Blueprints',
    collection: 'enquiries/enq_bad',
    operation: 'create',
    actor: 'anonymous',
    payload: {
      name: 'Visitor',
      businessName: 'Test Co',
      email: 'visitor@example.com',
      phone: '+2348000000000',
      serviceInterest: 'Bookkeeping',
      message: 'Testing shadow field rejection',
      source: '/contact',
      preferredDate: '',
      status: 'qualified',
      assignedTo: 'staff_1',
      internalNotes: 'Bypassed',
      consentGiven: true,
      ghostAdminFlag: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-10-DRAFT-POST-LEAK',
    pillar: 'Published Content Boundary',
    collection: 'posts/draft_post_1',
    operation: 'get',
    actor: 'anonymous',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-11-AUDIT-LOG-DELETE',
    pillar: 'Immutable Audit Trail',
    collection: 'audit_logs/log_1',
    operation: 'delete',
    actor: 'staff',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-12-ID-POISONING',
    pillar: 'Path Variable Hardening',
    collection: 'enquiries/invalid$id!with_bad_chars',
    operation: 'create',
    actor: 'anonymous',
    expected: 'PERMISSION_DENIED',
  },
];
