import firebaseConfig from '@/firebase-applet-config.json';

// Server-only Supabase Storage access for the private `ice-files` bucket.
//
// The service_role key bypasses Supabase row-level security entirely, so
// it must only ever live in server environment variables
// (SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY in the hosting provider).
// Never prefix it with NEXT_PUBLIC_, never commit it, never send it to
// the browser. Because the key is all-powerful, the bucket must stay
// private with no public policies, and app/api/files/route.ts is the
// only door: it verifies the caller's Firebase ID token and role before
// any storage operation.
//
// If the env vars are missing this fails loudly with a 503 config error.
// There is deliberately no local-disk or mock fallback: silently writing
// client files somewhere ephemeral is how Phase 2's blocker happened.

export const SUPABASE_BUCKET = 'ice-files';

export class StorageConfigError extends Error {
  constructor() {
    super(
      'File storage is not configured on the server. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in the hosting environment variables.',
    );
    this.name = 'StorageConfigError';
  }
}

interface SupabaseStorageConfig {
  url: string;
  serviceRoleKey: string;
}

function getConfig(): SupabaseStorageConfig {
  const url = (process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (!url || serviceRoleKey.length < 20) {
    throw new StorageConfigError();
  }
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new StorageConfigError();
  }
  const isLocalhost = parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
  if (parsed.protocol !== 'https:' && !isLocalhost) {
    throw new StorageConfigError();
  }
  return { url, serviceRoleKey };
}

function objectUrl(config: SupabaseStorageConfig, storagePath: string): string {
  const encodedPath = storagePath.split('/').map(encodeURIComponent).join('/');
  return `${config.url}/storage/v1/object/${SUPABASE_BUCKET}/${encodedPath}`;
}

function authHeaders(config: SupabaseStorageConfig): Record<string, string> {
  return {
    Authorization: `Bearer ${config.serviceRoleKey}`,
    apikey: config.serviceRoleKey,
  };
}

export async function uploadToSupabaseStorage(
  storagePath: string,
  bytes: ArrayBuffer,
  contentType: string,
): Promise<void> {
  const config = getConfig();
  const res = await fetch(objectUrl(config, storagePath), {
    method: 'POST',
    headers: {
      ...authHeaders(config),
      'Content-Type': contentType,
      'x-upsert': 'false',
    },
    body: bytes,
  });
  if (!res.ok) {
    throw new Error(`Supabase Storage upload failed with status ${res.status}.`);
  }
}

// Returns the upstream response so the route can stream the body through
// without buffering the whole file or issuing a signed URL.
export async function downloadFromSupabaseStorage(storagePath: string): Promise<Response> {
  const config = getConfig();
  return fetch(objectUrl(config, storagePath), {
    headers: authHeaders(config),
  });
}

export async function deleteFromSupabaseStorage(storagePath: string): Promise<void> {
  const config = getConfig();
  const res = await fetch(`${config.url}/storage/v1/object/${SUPABASE_BUCKET}`, {
    method: 'DELETE',
    headers: {
      ...authHeaders(config),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ prefixes: [storagePath] }),
  });
  if (!res.ok && res.status !== 404) {
    throw new Error(`Supabase Storage delete failed with status ${res.status}.`);
  }
}

export interface ClientDocumentRecord {
  clientUserId: string;
  visibility: string;
  storagePath: string;
  fileName: string;
  mimeType: string;
}

// Fetch a client_documents record using the caller's own Firebase ID
// token, so Firestore rules also apply: a client can only read their own
// client_visible records, staff can read all. The route additionally
// checks the returned fields against the requested path and caller.
export async function fetchClientDocumentRecord(
  docId: string,
  idToken: string,
): Promise<ClientDocumentRecord | null> {
  const url = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/${firebaseConfig.firestoreDatabaseId}/documents/client_documents/${encodeURIComponent(docId)}`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${idToken}` },
  });
  if (!res.ok) return null;
  const doc = await res.json().catch(() => null);
  const fields = doc?.fields;
  if (!fields) return null;
  const str = (value: unknown): string =>
    value && typeof value === 'object' && 'stringValue' in value
      ? String((value as { stringValue?: unknown }).stringValue ?? '')
      : '';
  return {
    clientUserId: str(fields.clientUserId),
    visibility: str(fields.visibility),
    storagePath: str(fields.storagePath),
    fileName: str(fields.fileName),
    mimeType: str(fields.mimeType),
  };
}
