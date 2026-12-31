import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { verifyCallerFirebaseIdentity } from '@/lib/server-admin-passcode';
import {
  StorageConfigError,
  StorageUpstreamError,
  deletePublicImage,
  uploadPublicImage,
} from '@/lib/server-supabase-storage';
import {
  PUBLIC_IMAGE_BUCKET,
  PUBLIC_IMAGE_MIME_EXTENSIONS,
  imageContentMatchesDeclaredType,
  parsePublicImageStoragePath,
} from '@/lib/public-images';
import { MAX_FILE_BYTES } from '@/lib/storage-paths';

// Public website image upload (Portfolio, Blog, Services, hero slides).
//
// Approved defaults (2026-12-31): staff/admin upload their own image in
// Admin, a public URL is generated automatically, image-only, 5 MB cap,
// and the private Media Library is unchanged. Images land in the
// separate PUBLIC Supabase bucket `ice-public-images` (Catherine creates
// it once — see PUBLIC_IMAGE_UPLOAD.md); anything there is visible to
// anyone with the URL, so client/internal files must never use this
// route. The server generates the path; the client never chooses it.

function getBearerToken(req: NextRequest): string {
  const authHeader = req.headers.get('authorization') || '';
  return authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
}

function rejection(error: string, status: number): NextResponse {
  console.error(`[api/public-images] upload rejected (${status}): ${error}`);
  return NextResponse.json({ error }, { status });
}

export async function POST(req: NextRequest) {
  try {
    const caller = await verifyCallerFirebaseIdentity(getBearerToken(req));
    if (!caller) return rejection('Authentication required.', 401);
    if (!caller.isStaff) {
      return rejection('Staff or administrator permission required.', 403);
    }

    const form = await req.formData().catch(() => null);
    if (!form) return rejection('Invalid upload request.', 400);
    const file = form.get('file');
    if (!(file instanceof File)) return rejection('No image was uploaded.', 400);
    if (file.size <= 0 || file.size > MAX_FILE_BYTES) {
      return rejection('Image must be between 1 byte and 5 MB.', 400);
    }
    const ext = PUBLIC_IMAGE_MIME_EXTENSIONS[file.type];
    if (!ext) {
      return rejection('Unsupported image type. Allowed: PNG, JPG, WEBP.', 400);
    }

    const bytes = await file.arrayBuffer();
    if (!imageContentMatchesDeclaredType(new Uint8Array(bytes), file.type)) {
      return rejection('File contents do not match the declared image type.', 400);
    }

    const storagePath = `uploads/${crypto.randomUUID()}${ext}`;
    const publicUrl = await uploadPublicImage(storagePath, bytes, file.type);

    return NextResponse.json({
      publicUrl,
      storagePath,
      fileName: file.name.slice(0, 200),
      mimeType: file.type,
      sizeBytes: file.size,
    });
  } catch (err) {
    console.error('[api/public-images] upload failed:', err);
    if (err instanceof StorageConfigError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    if (err instanceof StorageUpstreamError) {
      const detail = err.upstreamMessage ? ` (${err.upstreamMessage})` : '';
      const bucketHint = /bucket|not found/i.test(err.upstreamMessage)
        ? ` Create the public bucket "${PUBLIC_IMAGE_BUCKET}" in Supabase Storage (Public ON) — see PUBLIC_IMAGE_UPLOAD.md.`
        : '';
      return NextResponse.json(
        {
          error: `Public image upload failed: Supabase Storage returned ${err.status}${detail}.${bucketHint}`,
        },
        { status: 502 },
      );
    }
    return NextResponse.json(
      { error: 'Public image upload failed unexpectedly. Check the Vercel runtime logs for /api/public-images.' },
      { status: 502 },
    );
  }
}

// Delete an uploaded public image. Staff/admin only. The client sends
// the image field's public URL; the server recovers the storage path
// and only accepts the exact generated shape in the public bucket, so
// presets, external URLs, and the private bucket can never be deleted
// through here. Deleting the object does not edit any saved record —
// the Admin form clears its field and Catherine saves as usual.
export async function DELETE(req: NextRequest) {
  try {
    const caller = await verifyCallerFirebaseIdentity(getBearerToken(req));
    if (!caller) return rejection('Authentication required.', 401);
    if (!caller.isStaff) {
      return rejection('Staff or administrator permission required.', 403);
    }

    const body = await req.json().catch(() => null);
    const publicUrl = typeof body?.publicUrl === 'string' ? body.publicUrl : '';
    const storagePath = parsePublicImageStoragePath(publicUrl);
    if (!storagePath) {
      return rejection('Only an uploaded public image can be deleted here.', 400);
    }

    await deletePublicImage(storagePath);
    return NextResponse.json({ deleted: true, storagePath });
  } catch (err) {
    console.error('[api/public-images] delete failed:', err);
    if (err instanceof StorageConfigError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    if (err instanceof StorageUpstreamError) {
      const detail = err.upstreamMessage ? ` (${err.upstreamMessage})` : '';
      return NextResponse.json(
        { error: `Public image delete failed: Supabase Storage returned ${err.status}${detail}.` },
        { status: 502 },
      );
    }
    return NextResponse.json(
      { error: 'Public image delete failed unexpectedly. Check the Vercel runtime logs for /api/public-images.' },
      { status: 502 },
    );
  }
}
