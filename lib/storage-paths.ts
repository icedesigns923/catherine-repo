// Shared, dependency-free file-storage constants and path validation.
// Used by the browser helper (lib/storage-files.ts) and the server route
// (app/api/files/route.ts) so both sides agree on limits and path shapes.
//
// Files live in a PRIVATE Supabase Storage bucket named `ice-files`.
// Catherine chose Supabase Storage on 2026-12-23 instead of upgrading
// Firebase to the Blaze plan, which Firebase Storage now requires.
// Nothing is stored on the web server's local disk, which is wiped on
// redeploy on Vercel/Netlify.
//
// Size limit is 5 MB everywhere: the old local-disk route enforced 5 MB
// while Firestore validation allowed 10 MB. The stricter limit wins and
// firestore.rules, the server route and the browser helper all use it.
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

export const EXTENSION_MIME_TYPES: Record<string, string> = Object.fromEntries(
  Object.entries(ALLOWED_MIME_EXTENSIONS).map(([mime, ext]) => [ext, mime]),
);

// IDs come from Firebase Auth UIDs and app-generated document IDs
// (cdoc_..., media_...). Restrict them to a safe alphabet so a path
// segment can never contain '/', '..' or other traversal tricks.
const ID_SEGMENT = '[A-Za-z0-9_-]{1,128}';
const UUID_SEGMENT =
  '[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}';
const EXT_SEGMENT = '(?:pdf|png|jpg|webp|csv|xlsx|docx)';

const CLIENT_DOCUMENT_PATH = new RegExp(
  `^client-documents/(${ID_SEGMENT})/(${ID_SEGMENT})/(${UUID_SEGMENT})\\.(${EXT_SEGMENT})$`,
);
const MEDIA_PATH = new RegExp(`^media/(${ID_SEGMENT})/(${UUID_SEGMENT})\\.(${EXT_SEGMENT})$`);

export type ParsedStoragePath =
  | { kind: 'client-document'; clientUserId: string; docId: string; ext: string }
  | { kind: 'media'; mediaId: string; ext: string };

// Strictly parse a storage path. Anything that is not exactly one of the
// two shapes the server itself generates returns null, so arbitrary or
// traversing paths can never reach Supabase Storage.
export function parseStoragePath(storagePath: string): ParsedStoragePath | null {
  if (!storagePath || storagePath.length > 512) return null;
  const clientMatch = CLIENT_DOCUMENT_PATH.exec(storagePath);
  if (clientMatch) {
    return {
      kind: 'client-document',
      clientUserId: clientMatch[1],
      docId: clientMatch[2],
      ext: `.${clientMatch[4]}`,
    };
  }
  const mediaMatch = MEDIA_PATH.exec(storagePath);
  if (mediaMatch) {
    return { kind: 'media', mediaId: mediaMatch[1], ext: `.${mediaMatch[3]}` };
  }
  return null;
}

export function isValidIdSegment(value: string): boolean {
  return new RegExp(`^${ID_SEGMENT}$`).test(value);
}

// Documents uploaded before Phase 2 point at the old server disk, e.g.
// "client_documents/{uuid}.pdf" or "media/{uuid}.png". Those files were
// never moved to Supabase Storage and cannot be downloaded; the document
// must be re-uploaded. Detect them so the UI can say so plainly instead
// of failing with a generic storage error.
export function isLegacyLocalStoragePath(storagePath: string): boolean {
  return storagePath.startsWith('client_documents/') || /^media\/[^/]+$/.test(storagePath);
}
