import firebaseConfig from '@/firebase-applet-config.json';
import { PUBLIC_IMAGE_BUCKET, publicImageUrl } from '@/lib/public-images';
import {
  describeStorageConfigProblem,
  storageAuthHeaders,
  upstreamErrorMessage,
} from '@/lib/storage-errors';

// Server-only Supabase Storage access for the private `ice-files` bucket.
//
// The secret/service_role key bypasses Supabase row-level security entirely, so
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
  constructor(message?: string) {
    super(
      message ||
        'File storage is not configured on the server. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in the hosting environment variables.',
    );
    this.name = 'StorageConfigError';
  }
}

// A non-config failure from Supabase Storage itself (wrong project,
// missing bucket, rejected key, network). Carries the upstream status
// and Supabase's own short message so the route can show Catherine the
// real cause instead of a generic failure. Never carries the key.
export class StorageUpstreamError extends Error {
  readonly status: number;
  readonly upstreamMessage: string;
  constructor(status: number, upstreamMessage: string) {
    super(`Supabase Storage request failed with status ${status}. ${upstreamMessage}`.trim());
    this.name = 'StorageUpstreamError';
    this.status = status;
    this.upstreamMessage = upstreamMessage;
  }
}

async function throwUpstream(res: Response): Promise<never> {
  const body = await res.text().catch(() => '');
  throw new StorageUpstreamError(res.status, upstreamErrorMessage(body));
}

async function storageFetch(url: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(url, init);
  } catch (err) {
    const cause = err instanceof Error ? err.message : 'network error';
    throw new StorageUpstreamError(0, cause.slice(0, 200));
  }
}

interface SupabaseStorageConfig {
  url: string;
  serviceRoleKey: string;
}

function getConfig(): SupabaseStorageConfig {
  const url = (process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const problem = describeStorageConfigProblem(url, serviceRoleKey);
  if (problem) {
    throw new StorageConfigError(problem);
  }
  return { url, serviceRoleKey };
}

function objectUrl(
  config: SupabaseStorageConfig,
  storagePath: string,
  bucket: string = SUPABASE_BUCKET,
): string {
  const encodedPath = storagePath.split('/').map(encodeURIComponent).join('/');
  return `${config.url}/storage/v1/object/${bucket}/${encodedPath}`;
}

function authHeaders(config: SupabaseStorageConfig): Record<string, string> {
  // sb_secret_ keys go on `apikey` only (not JWTs — Bearer makes
  // Storage reject with "JWS Protected Header is invalid"); legacy
  // service_role JWTs go on both. See storageAuthHeaders.
  return storageAuthHeaders(config.serviceRoleKey);
}

export async function uploadToSupabaseStorage(
  storagePath: string,
  bytes: ArrayBuffer,
  contentType: string,
  bucket: string = SUPABASE_BUCKET,
): Promise<void> {
  const config = getConfig();
  const res = await storageFetch(objectUrl(config, storagePath, bucket), {
    method: 'POST',
    headers: {
      ...authHeaders(config),
      'Content-Type': contentType,
      'x-upsert': 'false',
    },
    body: bytes,
  });
  if (!res.ok) {
    await throwUpstream(res);
  }
}

// Public website images go to the separate PUBLIC bucket and get a
// public URL anyone can load. Private files never use this path; they
// stay in SUPABASE_BUCKET behind /api/files. If the public bucket has
// not been created yet, Supabase returns an upstream error and the
// route names the bucket Catherine must create (PUBLIC_IMAGE_UPLOAD.md).
export async function uploadPublicImage(
  storagePath: string,
  bytes: ArrayBuffer,
  contentType: string,
): Promise<string> {
  const config = getConfig();
  await uploadToSupabaseStorage(storagePath, bytes, contentType, PUBLIC_IMAGE_BUCKET);
  return publicImageUrl(config.url, storagePath);
}

// Returns the upstream response so the route can stream the body through
// without buffering the whole file or issuing a signed URL.
export async function downloadFromSupabaseStorage(storagePath: string): Promise<Response> {
  const config = getConfig();
  return storageFetch(objectUrl(config, storagePath), {
    headers: authHeaders(config),
  });
}

export async function deleteFromSupabaseStorage(
  storagePath: string,
  bucket: string = SUPABASE_BUCKET,
): Promise<void> {
  const config = getConfig();
  const res = await storageFetch(`${config.url}/storage/v1/object/${bucket}`, {
    method: 'DELETE',
    headers: {
      ...authHeaders(config),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ prefixes: [storagePath] }),
  });
  if (!res.ok && res.status !== 404) {
    await throwUpstream(res);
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

// Delete an uploaded public website image from the PUBLIC bucket. The
// route validates the path shape (uploads/{uuid}.{ext}) before calling
// this; a missing object is tolerated so delete stays idempotent.
export async function deletePublicImage(storagePath: string): Promise<void> {
  await deleteFromSupabaseStorage(storagePath, PUBLIC_IMAGE_BUCKET);
}
