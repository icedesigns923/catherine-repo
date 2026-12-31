export interface VideoEmbedInfo {
  provider: 'youtube' | 'vimeo';
  embedUrl: string;
}

/** Parse a YouTube/Vimeo page URL into a safe embed URL. Null = not supported. */
export function parseVideoUrl(raw: string): VideoEmbedInfo | null {
  const value = raw.trim();
  if (!value) return null;
  let url: URL;
  try { url = new URL(value); } catch { return null; }
  if (url.protocol !== 'https:') return null;
  const host = url.hostname.toLowerCase().replace(/^www\./, '').replace(/^m\./, '');

  if (host === 'youtu.be') {
    const id = url.pathname.split('/').filter(Boolean)[0] || '';
    return /^[A-Za-z0-9_-]{6,20}$/.test(id)
      ? { provider: 'youtube', embedUrl: `https://www.youtube-nocookie.com/embed/${id}` } : null;
  }
  if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    const parts = url.pathname.split('/').filter(Boolean);
    const id = url.searchParams.get('v') || (['embed', 'shorts', 'live'].includes(parts[0]) ? parts[1] : '') || '';
    return /^[A-Za-z0-9_-]{6,20}$/.test(id)
      ? { provider: 'youtube', embedUrl: `https://www.youtube-nocookie.com/embed/${id}` } : null;
  }
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const parts = url.pathname.split('/').filter(Boolean);
    const id = parts.find((p) => /^\d{5,15}$/.test(p)) || '';
    return id ? { provider: 'vimeo', embedUrl: `https://player.vimeo.com/video/${id}` } : null;
  }
  return null;
}

/** Blank is allowed (no video). Otherwise must be a YouTube or Vimeo link. */
export function validateVideoUrl(raw: string): string | null {
  if (!raw.trim()) return null;
  if (raw.trim().length > 500) return 'Video URL must be 500 characters or fewer.';
  return parseVideoUrl(raw)
    ? null
    : 'Video URL must be a YouTube or Vimeo link (e.g. https://www.youtube.com/watch?v=... or https://vimeo.com/123456789).';
}
