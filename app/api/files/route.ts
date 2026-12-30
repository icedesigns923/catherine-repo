import crypto from 'node:crypto';
import { describeUpstreamFailure } from '@/lib/storage-errors';
import { NextRequest, NextResponse } from 'next/server';
import { verifyCallerFirebaseIdentity } from '@/lib/server-admin-passcode';
import {
  StorageConfigError,
  StorageUpstreamError,
  deleteFromSupabaseStorage,
  downloadFromSupabaseStorage,
  fetchClientDocumentRecord,
  uploadToSupabaseStorage,
} from '@/lib/server-supabase-storage';
import {
  ALLOWED_MIME_EXTENSIONS,
  EXTENSION_MIME_TYPES,
  MAX_FILE_BYTES,
  isLegacyLocalStoragePath,
  isValidIdSegment,
  parseStoragePath,
} from '@/lib/storage-paths';

// Phase 2 (Supabase version): client document and media files live in a
// private Supabase Storage bucket (`ice-files`), reached only through
// this route with the server-only service_role key. Catherine chose
// Supabase Storage instead of upgrading Firebase to Blaze, which
// Firebase Storage now requires. Nothing touches local disk.
//
// Authorisation, checked on every request after verifying the caller's
// Firebase ID token (same identity/role checks as the passcode route,
// mirroring firestore.rules staff identification):
// - Upload and delete: staff/admin only. The server generates the path.
// - Download: staff may download any well-formed path. A client may
//   download only a client-documents path whose clientUserId segment is
//   their own UID, and only when the matching Firestore record exists,
//   is client_visible, belongs to them, and points at exactly this path.
//   Client-supplied paths are never trusted on their own, and path shape
//   is validated strictly (see lib/storage-paths.ts), so traversal and
//   arbitrary-object access are impossible.
// Downloads stream through this route; no signed URLs are issued.

function getBearerToken(req: NextRequest): string {
  const authHeader = req.headers.get('authorization') || '';
  return authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
}

function configErrorResponse(err: unknown): NextResponse | null {
  if (err instanceof StorageConfigError) {
    return NextResponse.json({ error: err.message }, { status: 503 });
  }
  return null;
}

// Every failure is logged server-side (Vercel runtime logs) and the
// admin is shown the specific cause: config problems name the variable
// to fix, upstream failures name the Supabase status and message. The
// old generic "File upload failed. Please try again." hid both, which
// made a wrong key/bucket indistinguishable from a network fault.
function rejectionResponse(action: string, error: string, status: number): NextResponse {
  // Early auth/validation rejections previously returned JSON without a
  // server log, so Vercel showed nothing for a failed upload.
  console.error(`[api/files] ${action} rejected (${status}): ${error}`);
  return NextResponse.json({ error }, { status });
}

function failureResponse(action: string, err: unknown): NextResponse {
  console.error(`[api/files] ${action} failed:`, err);
  const config = configErrorResponse(err);
  if (config) return config;
  if (err instanceof StorageUpstreamError) {
    return NextResponse.json(
      { error: describeUpstreamFailure(action, err.status, err.upstreamMessage) },
      { status: 502 },
    );
  }
  return NextResponse.json(
    { error: `File ${action} failed unexpectedly. Check the Vercel runtime logs for /api/files.` },
    { status: 502 },
  );
}

// The browser-reported MIME type is not trusted on its own: the file's
// leading bytes must match the declared type. CSV has no signature, so
// it is checked only for NUL bytes (i.e. it must look like text); that
// is weaker than the other formats and is a known limit.
function contentMatchesDeclaredType(bytes: Uint8Array, mimeType: string): boolean {
  const startsWith = (signature: number[], offset = 0) =>
    signature.every((byte, i) => bytes[offset + i] === byte);
  switch (mimeType) {
    case 'application/pdf':
      return startsWith([0x25, 0x50, 0x44, 0x46]); // %PDF
    case 'image/png':
      return startsWith([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    case 'image/jpeg':
      return startsWith([0xff, 0xd8, 0xff]);
    case 'image/webp':
      return startsWith([0x52, 0x49, 0x46, 0x46]) && startsWith([0x57, 0x45, 0x42, 0x50], 8); // RIFF....WEBP
    case 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':
    case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
      return startsWith([0x50, 0x4b, 0x03, 0x04]); // ZIP container (XLSX/DOCX)
    case 'text/csv':
      return !bytes.subarray(0, 8192).includes(0);
    default:
      return false;
  }
}

export async function POST(req: NextRequest) {
  try {
    const idToken = getBearerToken(req);
    const caller = await verifyCallerFirebaseIdentity(idToken);
    if (!caller) {
      return rejectionResponse('upload', 'Authentication required.', 401);
    }
    if (!caller.isStaff) {
      return rejectionResponse('upload', 'Staff or administrator permission required.', 403);
    }

    const form = await req.formData().catch(() => null);
    if (!form) {
      return rejectionResponse('upload', 'Invalid upload request.', 400);
    }
    const file = form.get('file');
    const kind = String(form.get('kind') || '');
    if (!(file instanceof File)) {
      return rejectionResponse('upload', 'No file was uploaded.', 400);
    }
    if (file.size <= 0 || file.size > MAX_FILE_BYTES) {
      return rejectionResponse('upload', 'File must be between 1 byte and 5 MB.', 400);
    }
    const ext = ALLOWED_MIME_EXTENSIONS[file.type];
    if (!ext) {
return rejectionResponse('upload', 'Unsupported file type. Allowed: PDF, PNG, JPG, WEBP, CSV, XLSX, DOCX.', 400);
    }

    let storagePath: string;
    if (kind === 'client-document') {
      const clientUserId = String(form.get('clientUserId') || '');
      const docId = String(form.get('docId') || '');
      if (!isValidIdSegment(clientUserId) || !isValidIdSegment(docId)) {
        return rejectionResponse('upload', 'Invalid client or document reference.', 400);
      }
      storagePath = `client-documents/${clientUserId}/${docId}/${crypto.randomUUID()}${ext}`;
    } else if (kind === 'media') {
      const mediaId = String(form.get('mediaId') || '');
      if (!isValidIdSegment(mediaId)) {
        return rejectionResponse('upload', 'Invalid media reference.', 400);
      }
      storagePath = `media/${mediaId}/${crypto.randomUUID()}${ext}`;
    } else {
      return rejectionResponse('upload', 'Unsupported upload kind.', 400);
    }

    const bytes = await file.arrayBuffer();
    if (!contentMatchesDeclaredType(new Uint8Array(bytes), file.type)) {
return rejectionResponse('upload', 'File contents do not match the declared file type.', 400);
    }

    await uploadToSupabaseStorage(storagePath, bytes, file.type);

    return NextResponse.json({
      storagePath,
      fileName: file.name.slice(0, 200),
      mimeType: file.type,
      sizeBytes: file.size,
    });
  } catch (err) {
    return failureResponse('upload', err);
  }
}

export async function GET(req: NextRequest) {
  try {
    const idToken = getBearerToken(req);
    const caller = await verifyCallerFirebaseIdentity(idToken);
    if (!caller) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const storagePath = req.nextUrl.searchParams.get('path') || '';
    if (isLegacyLocalStoragePath(storagePath)) {
      return NextResponse.json(
        {
          error:
            'This file was uploaded before the storage move and is no longer available. Please ask ICE Digital Services to re-upload it.',
        },
        { status: 410 },
      );
    }
    const parsed = parseStoragePath(storagePath);
    if (!parsed) {
      return NextResponse.json({ error: 'Invalid file reference.' }, { status: 400 });
    }

    let downloadName = (req.nextUrl.searchParams.get('name') || 'document').slice(0, 200);
    let mimeType = EXTENSION_MIME_TYPES[parsed.ext] || 'application/octet-stream';

    if (!caller.isStaff) {
      // Client download: own client-visible document only, verified
      // against the Firestore record, not just the supplied path.
      if (parsed.kind !== 'client-document' || parsed.clientUserId !== caller.uid) {
        return NextResponse.json({ error: 'You do not have access to this file.' }, { status: 403 });
      }
      const record = await fetchClientDocumentRecord(parsed.docId, idToken);
      if (
        !record ||
        record.clientUserId !== caller.uid ||
        record.visibility !== 'client_visible' ||
        record.storagePath !== storagePath
      ) {
        return NextResponse.json({ error: 'You do not have access to this file.' }, { status: 403 });
      }
      if (record.fileName) downloadName = record.fileName.slice(0, 200);
      if (EXTENSION_MIME_TYPES[parsed.ext] && record.mimeType === EXTENSION_MIME_TYPES[parsed.ext]) {
        mimeType = record.mimeType;
      }
    }

    const upstream = await downloadFromSupabaseStorage(storagePath);
    if (!upstream.ok || !upstream.body) {
      return NextResponse.json(
        { error: 'File not found in storage. It may need to be re-uploaded.' },
        { status: 404 },
      );
    }

    const safeName = downloadName.replace(/["\r\n]/g, '').trim() || 'document';
    const headers = new Headers({
      'Content-Type': mimeType,
      'Content-Disposition': `attachment; filename="${safeName}"`,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    });
    const contentLength = upstream.headers.get('content-length');
    if (contentLength) headers.set('Content-Length', contentLength);

    return new NextResponse(upstream.body, { status: 200, headers });
  } catch (err) {
    return failureResponse('download', err);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const idToken = getBearerToken(req);
    const caller = await verifyCallerFirebaseIdentity(idToken);
    if (!caller) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }
    if (!caller.isStaff) {
      return NextResponse.json({ error: 'Staff or administrator permission required.' }, { status: 403 });
    }

    const storagePath = req.nextUrl.searchParams.get('path') || '';
    if (!parseStoragePath(storagePath)) {
      return NextResponse.json({ error: 'Invalid file reference.' }, { status: 400 });
    }

    await deleteFromSupabaseStorage(storagePath);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return failureResponse('delete', err);
  }
}
