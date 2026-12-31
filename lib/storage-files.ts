'use client';

import { auth } from '@/lib/firebase';
import { describeClientError } from '@/lib/client-errors';
import { PUBLIC_IMAGE_MIME_EXTENSIONS } from '@/lib/public-images';
import {
  ALLOWED_MIME_EXTENSIONS,
  MAX_FILE_BYTES,
  isLegacyLocalStoragePath,
} from '@/lib/storage-paths';

// Phase 2 (Supabase version): files live in a private Supabase Storage
// bucket (`ice-files`), reached only through the server route
// /api/files, which verifies the caller's Firebase ID token and role
// and holds the Supabase service_role key server-side. This helper
// never sees that key. Nothing is stored on the web server's local
// disk, which is wiped on redeploy on Vercel/Netlify.
export { ALLOWED_MIME_EXTENSIONS, MAX_FILE_BYTES, isLegacyLocalStoragePath };

export interface UploadedFileRef {
  storagePath: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
}

function validateFile(file: File): void {
  if (file.size <= 0 || file.size > MAX_FILE_BYTES) {
    throw new Error('File must be between 1 byte and 5 MB.');
  }
  if (!ALLOWED_MIME_EXTENSIONS[file.type]) {
    throw new Error('Unsupported file type. Allowed: PDF, PNG, JPG, WEBP, CSV, XLSX, DOCX.');
  }
}

async function authHeaders(): Promise<Record<string, string>> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Please sign in again to continue.');
  }
  try {
    const idToken = await user.getIdToken();
    return { Authorization: `Bearer ${idToken}` };
  } catch (err) {
    throw new Error(`Could not get a fresh sign-in token: ${describeClientError(err, 'unknown error')}`);
  }
}

async function errorFromResponse(res: Response, fallback: string): Promise<Error> {
  const text = await res.text().catch(() => '');
  let data: { error?: unknown } | null = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = null; }
  const detail = text.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 200);
  const message =
    data && typeof data.error === 'string'
      ? `${data.error} (HTTP ${res.status})`
      : `${fallback} Server returned HTTP ${res.status}${detail ? `: ${detail}` : ' with no error detail.'}`;
  return new Error(message);
}

async function uploadViaApi(
  file: File,
  fields: Record<string, string>,
): Promise<UploadedFileRef> {
  validateFile(file);
  const form = new FormData();
  form.set('file', file);
  for (const [key, value] of Object.entries(fields)) {
    form.set(key, value);
  }
  let res: Response;
  try {
    res = await fetch('/api/files', {
      method: 'POST',
      headers: await authHeaders(),
      body: form,
    });
  } catch (err) {
    throw new Error(`Could not reach the file-upload server: ${describeClientError(err, 'network error')}`);
  }
  if (!res.ok) {
    throw await errorFromResponse(res, 'File upload failed.');
  }
  const data = await res.json().catch(() => {
    throw new Error(`File upload server returned HTTP ${res.status} but an unreadable response.`);
  });
  return {
    storagePath: String(data.storagePath),
    fileName: String(data.fileName || file.name.slice(0, 200)),
    mimeType: String(data.mimeType || file.type),
    sizeBytes: Number(data.sizeBytes || file.size),
  };
}

// The server stores it at client-documents/{clientUserId}/{docId}/{uuid}.{ext}
// and enforces staff-only upload; client downloads are checked against
// the Firestore record's owner and visibility on the server.
export async function uploadClientDocument(
  file: File,
  clientUserId: string,
  docId: string,
): Promise<UploadedFileRef> {
  return uploadViaApi(file, { kind: 'client-document', clientUserId, docId });
}

// The server stores it at media/{mediaId}/{uuid}.{ext}; staff-only.
export async function uploadMediaFile(file: File, mediaId: string): Promise<UploadedFileRef> {
  return uploadViaApi(file, { kind: 'media', mediaId });
}

// Fetch a stored file through the authenticated /api/files route.
// Staff may fetch any well-formed path; clients only their own
// client-visible documents (enforced server-side). Used for both
// Download and in-browser View/preview, so private media is never
// exposed through a public or signed URL.
export async function fetchStoredFileBlob(storagePath: string, fileName: string): Promise<Blob> {
  if (!storagePath || isLegacyLocalStoragePath(storagePath)) {
    throw new Error(
      'This file was uploaded before the storage move and is no longer available. Please ask ICE Digital Services to re-upload it.',
    );
  }
  const params = new URLSearchParams({ path: storagePath, name: fileName || 'document' });
  let res: Response;
  try {
    res = await fetch(`/api/files?${params.toString()}`, {
      headers: await authHeaders(),
    });
  } catch (err) {
    throw new Error(`Could not reach the file server: ${describeClientError(err, 'network error')}`);
  }
  if (!res.ok) {
    throw await errorFromResponse(res, 'File could not be loaded. Please try again.');
  }
  return res.blob();
}

export async function downloadStoredFile(storagePath: string, fileName: string): Promise<void> {
  const blob = await fetchStoredFileBlob(storagePath, fileName);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName || 'document';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

// Best-effort delete: a missing object (already deleted, or a legacy
// local-disk path) must not block removing the Firestore record.
export async function deleteStoredFile(storagePath: string): Promise<void> {
  if (!storagePath || isLegacyLocalStoragePath(storagePath)) return;
  try {
    const params = new URLSearchParams({ path: storagePath });
    await fetch(`/api/files?${params.toString()}`, {
      method: 'DELETE',
      headers: await authHeaders(),
    });
  } catch {
    // Ignore: the Firestore record is the source of truth for listings.
  }
}

// Public website image upload (Portfolio, Blog, Services, hero slides).
// Goes to the separate PUBLIC bucket via /api/public-images and returns
// the public URL to save into the image field. Private Media Library
// uploads above are unchanged. Image-only, 5 MB, staff/admin (server
// enforces role and file signature; this is the friendly pre-check).
export interface UploadedPublicImage {
  publicUrl: string;
  storagePath: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
}

export async function uploadPublicImageFile(file: File): Promise<UploadedPublicImage> {
  if (file.size <= 0 || file.size > MAX_FILE_BYTES) {
    throw new Error('Image must be between 1 byte and 5 MB.');
  }
  if (!PUBLIC_IMAGE_MIME_EXTENSIONS[file.type]) {
    throw new Error('Unsupported image type. Allowed: PNG, JPG, WEBP.');
  }
  const form = new FormData();
  form.set('file', file);
  let res: Response;
  try {
    res = await fetch('/api/public-images', {
      method: 'POST',
      headers: await authHeaders(),
      body: form,
    });
  } catch (err) {
    throw new Error(`Could not reach the image-upload server: ${describeClientError(err, 'network error')}`);
  }
  if (!res.ok) {
    throw await errorFromResponse(res, 'Public image upload failed.');
  }
  const data = await res.json().catch(() => {
    throw new Error(`Image-upload server returned HTTP ${res.status} but an unreadable response.`);
  });
  if (!data.publicUrl) {
    throw new Error('Image uploaded but the server returned no public URL. Please try again.');
  }
  return {
    publicUrl: String(data.publicUrl),
    storagePath: String(data.storagePath || ''),
    fileName: String(data.fileName || file.name.slice(0, 200)),
    mimeType: String(data.mimeType || file.type),
    sizeBytes: Number(data.sizeBytes || file.size),
  };
}

// Delete an uploaded public website image (staff/admin, server
// enforced). Unlike deleteStoredFile this is NOT best-effort: Catherine
// pressed Delete, so a failure must surface and the field stays filled.
export async function deletePublicImageFile(publicUrl: string): Promise<void> {
  let res: Response;
  try {
    res = await fetch('/api/public-images', {
      method: 'DELETE',
      headers: { ...(await authHeaders()), 'Content-Type': 'application/json' },
      body: JSON.stringify({ publicUrl }),
    });
  } catch (err) {
    throw new Error(`Could not reach the image server: ${describeClientError(err, 'network error')}`);
  }
  if (!res.ok) {
    throw await errorFromResponse(res, 'Image delete failed.');
  }
}
