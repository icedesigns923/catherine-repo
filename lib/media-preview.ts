// Pure helpers for Media Library View/Download. Kept dependency-free
// so they can be asserted without a browser or Firebase.
export type MediaPreviewKind = 'image' | 'pdf' | 'none';

export function mediaPreviewKind(mimeType: unknown): MediaPreviewKind {
  const mime = String(mimeType || '').toLowerCase();
  if (mime === 'image/png' || mime === 'image/jpeg' || mime === 'image/webp') return 'image';
  if (mime === 'application/pdf') return 'pdf';
  return 'none';
}

export function mediaFileName(record: Record<string, unknown>): string {
  const title = String(record.title || '').trim();
  return title || 'media-file';
}
