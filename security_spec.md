# Security Specification — ICE Digital Services

## 1. Data Invariants
1. **Identity & Privilege Isolation**: Public registration or profile creation under `/users/{uid}` may ONLY create `role: "client"` with `status: "active"`. Only the verified bootstrapped Super Admins (`icedigitalhub.com@gmail.com`, `bizbooste@gmail.com` with `email_verified == true`) or an existing admin listed in `/admins/{uid}` may assign `staff` or `admin` roles or modify `/admins/{uid}`.
2. **Client Data Isolation**: Every document in `/clients`, `/client_documents`, `/appointments`, and `/support_requests` binds strictly to `userId` / `clientUserId`. Client A can never read, list, update, or delete Client B's records or documents, and `internal_only` documents are never readable by clients.
3. **Public Lead Capture Integrity**: Public visitors may only `create` documents in `/enquiries` with `status == "new"`, `assignedTo == ""`, `internalNotes == ""`, `consentGiven == true`, and server-enforced `createdAt == request.time`. Public visitors can never `get`, `list`, `update`, or `delete` enquiries.
4. **Published Content Boundary**: Only `status == "published"` documents in `/posts`, `/services`, and `/software_listings` are publicly readable. Drafts and archived entries are strictly restricted to verified staff/admin accounts.
5. **Immutable Audit Trail**: `/audit_logs` records can only be created by verified staff/admin with `actorId == request.auth.uid` and `createdAt == request.time`. Updates and deletes on `/audit_logs` are unconditionally denied.
6. **Support Request Referential Integrity**: A client creating a `/support_requests` entry must reference an existing `/clients/{clientId}` document whose `userId == request.auth.uid`, with initial `status == "open"` and `staffReply == ""`.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return `PERMISSION_DENIED`)
1. **Self-Escalation on User Create**: Unprivileged user creates `/users/{uid}` with `role: "admin"`.
2. **Role Elevation via Profile Update**: Client updates own `/users/{uid}` setting `role: "staff"` or injecting a shadow field `isVerified: true`.
3. **Unverified Admin Email Spoof**: User with `email: "icedigitalhub.com@gmail.com"` and `email_verified: false` attempts to read `/enquiries`.
4. **Cross-Tenant Client Read**: Client A calls `get()` on `/clients/{clientBId}` or queries `/clients` without `where("userId", "==", clientA.uid)`.
5. **Cross-Tenant Document Exfiltration**: Client A attempts `get()` or `list()` on `/client_documents` belonging to Client B.
6. **Internal-Only Document Leak**: Client A attempts `get()` on their own `/client_documents/{docId}` where `visibility == "internal_only"`.
7. **Orphaned / Spoofed Support Request**: Client A creates `/support_requests` referencing Client B's `clientId` or setting `status: "resolved"`.
8. **Enquiry Inbox Scraping**: Unauthenticated visitor or Client A attempts `list()` on `/enquiries`.
9. **Enquiry Shadow Field / Pre-Triaged Injection**: Visitor submits `/enquiries` with `status: "qualified"` or `extraAdminFlag: true`.
10. **Draft Post Leak**: Unauthenticated visitor attempts `get()` on `/posts/{draftPostId}` where `status == "draft"`.
11. **Audit Log Tampering**: Staff or Admin attempts `update()` or `delete()` on `/audit_logs/{logId}`.
12. **Resource Poisoning via Oversized ID / Timestamp Forgery**: Attacker writes to `/enquiries/{200-char-invalid-id!}` or supplies a backdated `createdAt` instead of `request.time`.
