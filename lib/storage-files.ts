'use client';

import { ref, uploadBytes, getBlob, deleteObject } from 'firebase/storage';
import { storage } from '@/lib/firebase';

// Phase 2: files live in Firebase Storage, not on the web server's local
// disk (.data/uploads), which is wiped on redeploy on Vercel/Netlify.
// Access is enforced by storage.rules, not by this helper.
//
// Size limit is 5 MB everywhere: the old /api/files route enforced 5 MB
// while Firestore validation allowed 10 MB. The stricter limit wins and
// firestore.rules, storage.rules and this helper all use it.
export const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

export const ALLOWED_MIME_EXTENSIONS: Record<string, string> = {
  'application/pdf': '.pdf',
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/webp': '.webp',
  'text/csv': '.csv',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': '.xlsx',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
};

export interface UploadedFileRef {
  storagePath: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
}

function validateFile(file: File): string {
  if (file.size <= 0 || file.size > MAX_FILE_BYTES) {
    throw new Error('File must be between 1 byte and 5 MB.');
  }
  const ext = ALLOWED_MIME_EXTENSIONS[file.type];
  if (!ext) {
    throw new Error('Unsupported file type. Allowed: PDF, PNG, JPG, WEBP, CSV, XLSX, DOCX.');
  }
  return ext;
}

function randomStorageName(ext: string): string {
  const uuid =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return `${uuid}${ext}`;
}

async function uploadToPath(file: File, storagePath: string): Promise<UploadedFileRef> {
  await uploadBytes(ref(storage, storagePath), file, { contentType: file.type });
  return {
    storagePath,
    fileName: file.name.slice(0, 200),
    mimeType: file.type,
    sizeBytes: file.size,
  };
}

// client-documents/{clientUserId}/{docId}/{random}.{ext}
// The clientUserId segment is what storage.rules uses to isolate clients,
// and the docId segment lets the rules check the Firestore document's
// visibility before a client may download.
export async function uploadClientDocument(
  file: File,
  clientUserId: string,
  docId: string,
): Promise<UploadedFileRef> {
  const ext = validateFile(file);
  const storagePath = `client-documents/${clientUserId}/${docId}/${randomStorageName(ext)}`;
  return uploadToPath(file, storagePath);
}

// media/{mediaId}/{random}.{ext} — staff-only in storage.rules.
export async function uploadMediaFile(file: File, mediaId: string): Promise<UploadedFileRef> {
  const ext = validateFile(file);
  const storagePath = `media/${mediaId}/${randomStorageName(ext)}`;
  return uploadToPath(file, storagePath);
}

// Documents uploaded before Phase 2 point at the old server disk, e.g.
// "client_documents/{uuid}.pdf" or "media/{uuid}.png". Those files are not
// in Firebase Storage and cannot be downloaded or deleted from here; the
// document must be re-uploaded. Detect them so the UI can say so plainly
// instead of failing with a generic storage error.
export function isLegacyLocalStoragePath(storagePath: string): boolean {
  return storagePath.startsWith('client_documents/') || /^media\/[^/]+$/.test(storagePath);
}

export async function downloadStoredFile(storagePath: string, fileName: string): Promise<void> {
  if (!storagePath || isLegacyLocalStoragePath(storagePath)) {
    throw new Error(
      'This file was uploaded before the storage move and is no longer available. Please ask ICE Digital Services to re-upload it.',
    );
  }
  const blob = await getBlob(ref(storage, storagePath));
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
    await deleteObject(ref(storage, storagePath));
  } catch {
    // Ignore: the Firestore record is the source of truth for listings.
  }
}
