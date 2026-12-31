// Public website images (Portfolio, Blog, Services, hero slides).
//
// These live in a SEPARATE, PUBLIC Supabase Storage bucket so public
// visitors can load them by URL. The private Media Library / client
// documents bucket (`ice-files`) is unchanged and stays private behind
// /api/files. Never put client or internal files in this bucket:
// anything uploaded here is visible to anyone with the URL, by design.
//
// Uploads go through app/api/public-images/route.ts, which verifies the
// caller's Firebase ID token and staff/admin role, enforces image-only
// types and the 5 MB cap, checks the file signature, and generates the
// storage path server-side. Catherine creates the bucket once in
// Supabase (see PUBLIC_IMAGE_UPLOAD.md); no new env vars are needed —
// the same server-only SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY pair is
// reused, and the public URL is derived from SUPABASE_URL.

export const PUBLIC_IMAGE_BUCKET = 'ice-public-images';

export const PUBLIC_IMAGE_MIME_EXTENSIONS: Record<string, string> = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/webp': '.webp',
};

export const PUBLIC_IMAGE_ACCEPT = Object.keys(PUBLIC_IMAGE_MIME_EXTENSIONS).join(',');

// Server-generated shape only: uploads/{uuid}.{png|jpg|webp}
const PUBLIC_IMAGE_PATH =
  /^uploads\/[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}\.(?:png|jpg|webp)$/;

export function isValidPublicImagePath(storagePath: string): boolean {
  return PUBLIC_IMAGE_PATH.test(storagePath);
}

export function publicImageUrl(supabaseUrl: string, storagePath: string): string {
  const base = supabaseUrl.trim().replace(/\/+$/, '');
  const encodedPath = storagePath.split('/').map(encodeURIComponent).join('/');
  return `${base}/storage/v1/object/public/${PUBLIC_IMAGE_BUCKET}/${encodedPath}`;
}

// The browser-reported MIME type is not trusted on its own: the file's
// leading bytes must match the declared image type (same check the
// private /api/files route applies).
export function imageContentMatchesDeclaredType(bytes: Uint8Array, mimeType: string): boolean {
  const startsWith = (signature: number[], offset = 0) =>
    signature.every((byte, i) => bytes[offset + i] === byte);
  switch (mimeType) {
    case 'image/png':
      return startsWith([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    case 'image/jpeg':
      return startsWith([0xff, 0xd8, 0xff]);
    case 'image/webp':
      return startsWith([0x52, 0x49, 0x46, 0x46]) && startsWith([0x57, 0x45, 0x42, 0x50], 8); // RIFF....WEBP
    default:
      return false;
  }
}
