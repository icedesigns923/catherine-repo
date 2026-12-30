import crypto from 'node:crypto';
import firebaseConfig from '@/firebase-applet-config.json';

const BOOTSTRAPPED_ADMIN_EMAILS = new Set([
  'icedigitalhub.com@gmail.com',
  'bizbooste@gmail.com',
]);
// Phase 2: the passcode hash lives in Firestore at admin_lock/passcode,
// not on the web server's local disk (.data/), which is wiped on
// redeploy. firestore.rules restricts that document to admins only,
// so every read/write below uses the signed-in admin's own ID token.
// Consequence: a Firestore-stored passcode can only gate admins;
// staff cannot read the hash to verify against. The ADMIN_PASSWORD
// environment option still gates all staff, as before. The passcode
// remains a UI screen-lock either way (Phase 3 decides its future).
const PASSCODE_DOC_PATH = 'admin_lock/passcode';
const UNLOCK_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours
const RATE_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_FAILED_ATTEMPTS = 5;

interface StoredPasscodeRecord {
  salt: string;
  hash: string;
  updatedAt: string;
  updatedBy: string;
}

interface VerifiedFirebaseIdentity {
  uid: string;
  email: string;
  emailVerified: boolean;
  isAdmin: boolean;
  isStaff: boolean;
}

interface RateLimitState {
  attempts: number;
  resetAt: number;
}

declare global {
  var __iceAdminPasscodeSecret: Buffer | undefined;
  var __iceAdminUnlockRateLimit: Map<string, RateLimitState> | undefined;
}

function getHmacSecret(): Buffer {
  const configured = (process.env.ADMIN_SESSION_SECRET || '').trim();
  if (configured.length >= 16) {
    return crypto.createHash('sha256').update(configured, 'utf8').digest();
  }
  if (!globalThis.__iceAdminPasscodeSecret) {
    globalThis.__iceAdminPasscodeSecret = crypto.randomBytes(32);
  }
  return globalThis.__iceAdminPasscodeSecret;
}

function getRateLimitMap(): Map<string, RateLimitState> {
  if (!globalThis.__iceAdminUnlockRateLimit) {
    globalThis.__iceAdminUnlockRateLimit = new Map();
  }
  return globalThis.__iceAdminUnlockRateLimit;
}

export function getEnvAdminPassword(): string {
  return (process.env.ADMIN_PASSWORD || '').trim();
}

function passcodeDocUrl(): string {
  return `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/${firebaseConfig.firestoreDatabaseId}/documents/${PASSCODE_DOC_PATH}`;
}

export async function readStoredPasscode(idToken: string): Promise<StoredPasscodeRecord | null> {
  try {
    const res = await fetch(passcodeDocUrl(), {
      headers: { Authorization: `Bearer ${idToken}` },
    });
    if (!res.ok) return null;
    const doc = await res.json();
    const fields = doc?.fields;
    const salt = fields?.salt?.stringValue;
    const hash = fields?.hash?.stringValue;
    if (
      typeof salt === 'string' &&
      /^[a-f0-9]+$/i.test(salt) &&
      typeof hash === 'string' &&
      /^[a-f0-9]+$/i.test(hash)
    ) {
      return {
        salt,
        hash,
        updatedAt: typeof fields?.updatedAt?.stringValue === 'string' ? fields.updatedAt.stringValue : '',
        updatedBy: typeof fields?.updatedBy?.stringValue === 'string' ? fields.updatedBy.stringValue : '',
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function writeStoredPasscode(
  password: string,
  actorEmail: string,
  idToken: string,
): Promise<void> {
  const salt = crypto.randomBytes(16);
  const derived = crypto.scryptSync(password, salt, 64);
  const payload: StoredPasscodeRecord = {
    salt: salt.toString('hex'),
    hash: derived.toString('hex'),
    updatedAt: new Date().toISOString(),
    updatedBy: actorEmail.slice(0, 180),
  };
  const mask = ['salt', 'hash', 'updatedAt', 'updatedBy']
    .map((f) => `updateMask.fieldPaths=${f}`)
    .join('&');
  const res = await fetch(`${passcodeDocUrl()}?${mask}`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${idToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      fields: {
        salt: { stringValue: payload.salt },
        hash: { stringValue: payload.hash },
        updatedAt: { stringValue: payload.updatedAt },
        updatedBy: { stringValue: payload.updatedBy },
      },
    }),
  });
  if (!res.ok) {
    throw new Error(
      'Could not save the passcode. Only a bootstrapped admin or an admins-collection admin can manage it, and the updated firestore.rules must be deployed.',
    );
  }
}

export async function deleteStoredPasscode(idToken: string): Promise<void> {
  const res = await fetch(passcodeDocUrl(), {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${idToken}` },
  });
  if (!res.ok && res.status !== 404) {
    throw new Error('Could not remove the stored passcode.');
  }
}

export async function verifyAdminPasscode(
  submittedPassword: string,
  idToken: string,
): Promise<boolean> {
  const envPassword = getEnvAdminPassword();
  if (envPassword.length > 0) {
    const submittedDigest = crypto.createHash('sha256').update(submittedPassword, 'utf8').digest();
    const expectedDigest = crypto.createHash('sha256').update(envPassword, 'utf8').digest();
    return crypto.timingSafeEqual(submittedDigest, expectedDigest);
  }

  const stored = await readStoredPasscode(idToken);
  if (!stored) return false;
  const expectedBuf = Buffer.from(stored.hash, 'hex');
  const derivedBuf = crypto.scryptSync(submittedPassword, Buffer.from(stored.salt, 'hex'), 64);
  if (derivedBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(derivedBuf, expectedBuf);
}

export function createUnlockToken(uid: string): string {
  const payload = {
    uid,
    exp: Date.now() + UNLOCK_TTL_MS,
    nonce: crypto.randomBytes(12).toString('hex'),
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', getHmacSecret()).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyUnlockToken(token: string, expectedUid: string): boolean {
  if (!token || token.length > 1024) return false;
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return false;
  const encoded = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!encoded || !sig) return false;

  try {
    const expectedSig = crypto.createHmac('sha256', getHmacSecret()).update(encoded).digest();
    const providedSig = Buffer.from(sig, 'base64url');
    if (expectedSig.length !== providedSig.length) return false;
    if (!crypto.timingSafeEqual(expectedSig, providedSig)) return false;

    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
      uid?: unknown;
      exp?: unknown;
    };
    if (payload.uid !== expectedUid) return false;
    if (typeof payload.exp !== 'number' || payload.exp <= Date.now()) return false;
    return true;
  } catch {
    return false;
  }
}

export function checkUnlockRateLimit(rateKey: string): { allowed: boolean; retryAfterSec: number } {
  const store = getRateLimitMap();
  const now = Date.now();
  if (store.size > 500) {
    for (const [k, v] of store.entries()) {
      if (v.resetAt <= now) store.delete(k);
    }
  }
  const entry = store.get(rateKey);
  if (!entry || entry.resetAt <= now) {
    return { allowed: true, retryAfterSec: 0 };
  }
  if (entry.attempts >= MAX_FAILED_ATTEMPTS) {
    return { allowed: false, retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)) };
  }
  return { allowed: true, retryAfterSec: 0 };
}

export function recordUnlockFailure(rateKey: string): void {
  const store = getRateLimitMap();
  const now = Date.now();
  const entry = store.get(rateKey);
  if (!entry || entry.resetAt <= now) {
    store.set(rateKey, { attempts: 1, resetAt: now + RATE_WINDOW_MS });
  } else {
    entry.attempts += 1;
  }
}

export function clearUnlockFailures(rateKey: string): void {
  getRateLimitMap().delete(rateKey);
}

async function fetchFirestoreDocWithToken(docPath: string, idToken: string) {
  const url = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/${firebaseConfig.firestoreDatabaseId}/documents/${docPath}`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${idToken}` },
  });
  if (!res.ok) return null;
  return res.json();
}

export async function verifyCallerFirebaseIdentity(
  idToken: string,
): Promise<VerifiedFirebaseIdentity | null> {
  if (!idToken || idToken.length > 4096) return null;
  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${firebaseConfig.apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      },
    );
    if (!res.ok) return null;
    const data = await res.json();
    const user = data?.users?.[0];
    if (!user || !user.localId || !user.emailVerified) return null;

    const uid = String(user.localId);
    const email = String(user.email || '');
    const emailVerified = Boolean(user.emailVerified);

    let isAdmin = BOOTSTRAPPED_ADMIN_EMAILS.has(email.toLowerCase()) && emailVerified;
    if (!isAdmin) {
      const adminDoc = await fetchFirestoreDocWithToken(`admins/${uid}`, idToken);
      if (adminDoc && adminDoc.fields) {
        isAdmin = true;
      }
    }

    let isStaff = isAdmin;
    if (!isStaff) {
      const userDoc = await fetchFirestoreDocWithToken(`users/${uid}`, idToken);
      const role = userDoc?.fields?.role?.stringValue;
      const status = userDoc?.fields?.status?.stringValue;
      if ((role === 'admin' || role === 'staff') && status === 'active') {
        // Align with firestore.rules: users.role alone never grants admin;
        // admin requires a bootstrapped email or an admins/{uid} marker.
        isStaff = true;
      }
    }

    return { uid, email, emailVerified, isAdmin, isStaff };
  } catch {
    return null;
  }
}
