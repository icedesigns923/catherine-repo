import { validateVideoUrl } from './video-link';

export type PortfolioStatus = 'draft' | 'published' | 'archived';

export interface PortfolioProject {
  id: string;
  title: string;
  slug: string;
  summary: string;
  body: string;
  sector: string;
  clientName: string;
  permissionConfirmed: boolean;
  imageUrl: string;
  imageAlt: string;
  videoUrl: string;
  relatedServiceSlug: string;
  displayOrder: number;
  status: PortfolioStatus;
}

export function slugifyPortfolio(value: string): string {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 120);
}

/** Client name is public only with recorded permission; otherwise anonymised. */
export function publicClientName(p: Pick<PortfolioProject, 'clientName' | 'permissionConfirmed'>): string {
  return p.permissionConfirmed ? p.clientName.trim() : '';
}

export function validatePortfolioInput(p: Omit<PortfolioProject, 'id'>): string | null {
  if (p.title.trim().length < 3 || p.title.trim().length > 200) return 'Title must be 3–200 characters.';
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.slug)) return 'Slug must be lowercase words separated by hyphens.';
  if (p.summary.trim().length < 10 || p.summary.trim().length > 500) return 'Summary must be 10–500 characters.';
  if (p.body.trim().length < 20 || p.body.trim().length > 30000) return 'Body must be 20–30,000 characters.';
  if (p.clientName.trim() && !p.permissionConfirmed) {
    return 'Client name needs permission confirmed — clear the name to publish anonymised.';
  }
  if (p.imageUrl.trim() && !p.imageUrl.trim().startsWith('/') && !p.imageUrl.trim().startsWith('https://')) {
    return 'Image must be a /images/... path or public https:// URL (Media Library files are private).';
  }
  const videoError = validateVideoUrl(p.videoUrl || '');
  if (videoError) return videoError;
  return null;
}
