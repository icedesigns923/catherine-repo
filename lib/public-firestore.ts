import firebaseConfig from '@/firebase-applet-config.json';
import {
  CATEGORIES_SEED,
  CategorySeed,
  POSTS_SEED,
  PostSeed,
  SERVICES_DATA,
  ServiceDetail,
  SOFTWARE_SEED,
  SoftwareSeed,
} from '@/lib/content';
import { ServiceSlug } from '@/lib/routes';
import { PortfolioProject, publicClientName } from '@/lib/portfolio';
import {
  DEFAULT_SITE_SETTINGS,
  LEGACY_DEFAULT_ABOUT_STORY,
  LEGACY_DEFAULT_ABOUT_STORY_V2,
  LEGACY_DEFAULT_HERO_COPY,
  LEGACY_DEFAULT_HERO_COPY_V2,
  LEGACY_DEFAULT_HERO_HEADLINE,
  LEGACY_DEFAULT_HERO_HEADLINE_V2,
  resolveSiteSettingString,
} from '@/lib/site-settings';

const FIRESTORE_BASE = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/${firebaseConfig.firestoreDatabaseId}/documents`;

export interface PublicService extends Omit<ServiceDetail, 'slug'> {
  slug: string;
  displayOrder: number;
  status: 'published' | 'draft' | 'archived';
}

export interface PublicPost extends Omit<PostSeed, 'relatedServiceSlug'> {
  relatedServiceSlug: ServiceSlug | string;
}

export interface PublicSiteSettings {
  businessPhone: string;
  whatsappNumber: string;
  businessEmail: string;
  officeLocation: string;
  bookingCalendarUrl: string;
  heroHeadline: string;
  heroSupportingCopy: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
  aboutStory: string;
  approvedTestimonialsJson: string;
  pageCopyJson: string;
  heroSlidesJson: string;
}

interface FirestoreRestValue {
  stringValue?: string;
  integerValue?: string | number;
  doubleValue?: number;
  booleanValue?: boolean;
  timestampValue?: string;
  nullValue?: null;
}

interface FirestoreRestDoc {
  name?: string;
  fields?: Record<string, FirestoreRestValue>;
}

function readString(fields: Record<string, FirestoreRestValue> | undefined, key: string, fallback = ''): string {
  const val = fields?.[key];
  if (!val) return fallback;
  if (typeof val.stringValue === 'string') return val.stringValue;
  if (typeof val.timestampValue === 'string') return val.timestampValue;
  return fallback;
}

function readNumber(fields: Record<string, FirestoreRestValue> | undefined, key: string, fallback = 0): number {
  const val = fields?.[key];
  if (!val) return fallback;
  if (val.integerValue !== undefined) {
    const parsed = Number(val.integerValue);
    return Number.isFinite(parsed) ? parsed : fallback;
  }
  if (typeof val.doubleValue === 'number' && Number.isFinite(val.doubleValue)) {
    return val.doubleValue;
  }
  return fallback;
}

function docIdFromName(name?: string): string {
  if (!name) return '';
  const parts = name.split('/');
  return parts[parts.length - 1] || '';
}

export function sanitizeImageUrl(raw: string, fallback = '/images/hero_sme_operations_1796765481255.jpg'): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return trimmed;
    }
  } catch {
    return fallback;
  }
  return fallback;
}

function estimateReadTime(body: string): string {
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  const mins = Math.max(2, Math.ceil(words / 200));
  return `${mins} min read`;
}

async function checkSiteSettingsDoc(): Promise<{ exists: boolean; data: Partial<PublicSiteSettings> | null }> {
  try {
    const res = await fetch(`${FIRESTORE_BASE}/site_settings/public`, {
      cache: 'no-store',
    });
    if (res.status === 404 || !res.ok) {
      return { exists: false, data: null };
    }
    const doc = (await res.json()) as FirestoreRestDoc;
    const f = doc.fields;
    if (!f) return { exists: true, data: {} };
    return {
      exists: true,
      data: {
        businessPhone: readString(f, 'businessPhone'),
        whatsappNumber: readString(f, 'whatsappNumber'),
        businessEmail: readString(f, 'businessEmail'),
        officeLocation: readString(f, 'officeLocation'),
        bookingCalendarUrl: readString(f, 'bookingCalendarUrl'),
        heroHeadline: resolveSiteSettingString(
          readString(f, 'heroHeadline'),
          [LEGACY_DEFAULT_HERO_HEADLINE, LEGACY_DEFAULT_HERO_HEADLINE_V2],
          DEFAULT_SITE_SETTINGS.heroHeadline,
        ),
        heroSupportingCopy: resolveSiteSettingString(
          readString(f, 'heroSupportingCopy'),
          [LEGACY_DEFAULT_HERO_COPY, LEGACY_DEFAULT_HERO_COPY_V2],
          DEFAULT_SITE_SETTINGS.heroSupportingCopy,
        ),
        primaryCtaLabel: readString(f, 'primaryCtaLabel'),
        secondaryCtaLabel: readString(f, 'secondaryCtaLabel'),
        aboutStory: resolveSiteSettingString(
          readString(f, 'aboutStory'),
          [LEGACY_DEFAULT_ABOUT_STORY, LEGACY_DEFAULT_ABOUT_STORY_V2],
          DEFAULT_SITE_SETTINGS.aboutStory,
        ),
        approvedTestimonialsJson: readString(f, 'approvedTestimonialsJson', '[]'),
        pageCopyJson: readString(f, 'pageCopyJson', ''),
        heroSlidesJson: readString(f, 'heroSlidesJson', ''),
      },
    };
  } catch {
    return { exists: false, data: null };
  }
}

async function runPublishedCollectionQuery(collectionId: string, maxDocs = 50): Promise<{ ok: boolean; docs: FirestoreRestDoc[] }> {
  try {
    const res = await fetch(`${FIRESTORE_BASE}:runQuery`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId }],
          where: {
            fieldFilter: {
              field: { fieldPath: 'status' },
              op: 'EQUAL',
              value: { stringValue: 'published' },
            },
          },
          limit: maxDocs,
        },
      }),
    });
    if (!res.ok) {
      return { ok: false, docs: [] };
    }
    const rows = (await res.json()) as Array<{ document?: FirestoreRestDoc }>;
    const docs = rows.map((r) => r.document).filter((d): d is FirestoreRestDoc => Boolean(d));
    return { ok: true, docs };
  } catch {
    return { ok: false, docs: [] };
  }
}

async function listCollectionDocs(collectionId: string, maxDocs = 50): Promise<{ ok: boolean; docs: FirestoreRestDoc[] }> {
  try {
    const res = await fetch(`${FIRESTORE_BASE}:runQuery`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId }],
          limit: maxDocs,
        },
      }),
    });
    if (!res.ok) {
      return { ok: false, docs: [] };
    }
    const rows = (await res.json()) as Array<{ document?: FirestoreRestDoc }>;
    const docs = rows.map((r) => r.document).filter((d): d is FirestoreRestDoc => Boolean(d));
    return { ok: true, docs };
  } catch {
    return { ok: false, docs: [] };
  }
}

function mapFirestoreService(doc: FirestoreRestDoc, idx: number): PublicService {
  const f = doc.fields;
  const id = docIdFromName(doc.name);
  const slug = readString(f, 'slug', id).toLowerCase();
  const seedMatch = SERVICES_DATA.find((s) => s.id === id || s.slug === slug);
  const title = readString(f, 'title', seedMatch?.title || 'Business Service');
  const displayOrder = readNumber(f, 'displayOrder', idx + 1);
  const paddedNumber = String(displayOrder > 0 ? displayOrder : idx + 1).padStart(2, '0');

  return {
    id: id || seedMatch?.id || `svc-${slug}`,
    number: paddedNumber,
    slug,
    title,
    shortTitle: seedMatch?.shortTitle || title,
    summary: readString(f, 'summary', seedMatch?.summary || ''),
    description: readString(f, 'description', seedMatch?.description || ''),
    imageUrl: sanitizeImageUrl(readString(f, 'imageUrl', seedMatch?.imageUrl || '')),
    imageAlt: seedMatch?.imageAlt || `${title} — ICE Digital Services`,
    ctaLabel: readString(f, 'ctaLabel', seedMatch?.ctaLabel || 'Book a Consultation'),
    whoItHelps: seedMatch?.whoItHelps || [],
    commonProblems: seedMatch?.commonProblems || [],
    whatIceDoes: seedMatch?.whatIceDoes || [],
    deliverables: seedMatch?.deliverables || [],
    processSteps: seedMatch?.processSteps || [],
    expectedOutcomes: seedMatch?.expectedOutcomes || [],
    faqs: seedMatch?.faqs || [],
    relatedPostSlugs: seedMatch?.relatedPostSlugs || [],
    displayOrder,
    status: 'published',
  };
}

function mapFirestorePost(doc: FirestoreRestDoc): PublicPost {
  const f = doc.fields;
  const id = docIdFromName(doc.name);
  const slug = readString(f, 'slug', id).toLowerCase();
  const body = readString(f, 'body', '');
  const title = readString(f, 'title', '');
  const excerpt = readString(f, 'excerpt', '');

  return {
    id: id || slug,
    title,
    slug,
    excerpt,
    body,
    categoryId: readString(f, 'categoryId', 'cat-ops'),
    categoryName: readString(f, 'categoryName', 'Business Operations'),
    authorName: readString(f, 'authorName', 'ICE Editorial Team'),
    featuredImage: sanitizeImageUrl(
      readString(f, 'featuredImage', '/images/hero_sme_operations_1796765481255.jpg'),
    ),
    featuredImageAlt: readString(f, 'featuredImageAlt', title || 'ICE Digital Services Resource'),
    videoUrl: readString(f, 'videoUrl', ''),
    seoTitle: readString(f, 'seoTitle', title),
    metaDescription: readString(f, 'metaDescription', excerpt),
    relatedServiceSlug: readString(f, 'relatedServiceSlug', 'business-process-improvement'),
    readTime: estimateReadTime(body),
    publishedAt: readString(f, 'publishedAt', '2026-12-01'),
    status: 'published',
  };
}

function mapFirestoreSoftware(doc: FirestoreRestDoc, idx: number): SoftwareSeed {
  const f = doc.fields;
  const id = docIdFromName(doc.name);
  return {
    id: id || `sw-${idx}`,
    name: readString(f, 'name', ''),
    slug: readString(f, 'slug', id).toLowerCase(),
    category: readString(f, 'category', 'Business Software'),
    summary: readString(f, 'summary', ''),
    bestFor: readString(f, 'bestFor', ''),
    strengths: readString(f, 'strengths', ''),
    limitations: readString(f, 'limitations', ''),
    pricingNote: readString(f, 'pricingNote', ''),
    status: 'published',
    displayOrder: readNumber(f, 'displayOrder', idx + 1),
  };
}

function mapFirestoreCategory(doc: FirestoreRestDoc, idx: number): CategorySeed {
  const f = doc.fields;
  const id = docIdFromName(doc.name);
  return {
    id: id || `cat-${idx}`,
    name: readString(f, 'name', ''),
    slug: readString(f, 'slug', id).toLowerCase(),
    description: readString(f, 'description', ''),
    displayOrder: readNumber(f, 'displayOrder', idx + 1),
  };
}

function deduplicateBySlug<T extends { slug: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const item of items) {
    const key = item.slug.trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

export async function getPublishedServices(): Promise<PublicService[]> {
  const [settingsCheck, queryRes] = await Promise.all([
    checkSiteSettingsDoc(),
    runPublishedCollectionQuery('services', 50),
  ]);

  if (queryRes.ok && queryRes.docs.length > 0) {
    const mapped = queryRes.docs.map((d, i) => mapFirestoreService(d, i));
    mapped.sort((a, b) => a.displayOrder - b.displayOrder || a.title.localeCompare(b.title));
    return deduplicateBySlug(mapped);
  }

  if (settingsCheck.exists && queryRes.ok) {
    return [];
  }

  return SERVICES_DATA.map((s, idx) => ({
    ...s,
    displayOrder: idx + 1,
    status: 'published' as const,
  }));
}

export async function getPublishedServiceBySlug(slug: string): Promise<PublicService | null> {
  const services = await getPublishedServices();
  const normalized = slug.trim().toLowerCase();
  return services.find((s) => s.slug.toLowerCase() === normalized) || null;
}

export async function getPublishedPosts(): Promise<PublicPost[]> {
  const [settingsCheck, queryRes] = await Promise.all([
    checkSiteSettingsDoc(),
    runPublishedCollectionQuery('posts', 80),
  ]);

  if (queryRes.ok && queryRes.docs.length > 0) {
    const mapped = queryRes.docs.map(mapFirestorePost);
    mapped.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || a.title.localeCompare(b.title));
    return deduplicateBySlug(mapped);
  }

  if (settingsCheck.exists && queryRes.ok) {
    return [];
  }

  return POSTS_SEED;
}

export async function getPublishedPostBySlug(slug: string): Promise<PublicPost | null> {
  const posts = await getPublishedPosts();
  const normalized = slug.trim().toLowerCase();
  return posts.find((p) => p.slug.toLowerCase() === normalized) || null;
}

export async function getPublishedCategories(): Promise<CategorySeed[]> {
  const [settingsCheck, listRes] = await Promise.all([
    checkSiteSettingsDoc(),
    listCollectionDocs('categories', 50),
  ]);

  if (listRes.ok && listRes.docs.length > 0) {
    const mapped = listRes.docs.map((d, i) => mapFirestoreCategory(d, i));
    mapped.sort((a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name));
    return deduplicateBySlug(mapped);
  }

  if (settingsCheck.exists && listRes.ok) {
    return [];
  }

  return CATEGORIES_SEED;
}

export async function getPublishedSoftware(): Promise<SoftwareSeed[]> {
  const [settingsCheck, queryRes] = await Promise.all([
    checkSiteSettingsDoc(),
    runPublishedCollectionQuery('software_listings', 50),
  ]);

  if (queryRes.ok && queryRes.docs.length > 0) {
    const mapped = queryRes.docs.map((d, i) => mapFirestoreSoftware(d, i));
    mapped.sort((a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name));
    return deduplicateBySlug(mapped);
  }

  if (settingsCheck.exists && queryRes.ok) {
    return [];
  }

  return SOFTWARE_SEED;
}

function mapFirestorePortfolio(doc: FirestoreRestDoc, idx: number): PortfolioProject {
  const f = doc.fields;
  const permissionConfirmed = f?.permissionConfirmed?.booleanValue === true;
  const raw = {
    clientName: readString(f, 'clientName', ''),
    permissionConfirmed,
  };
  return {
    id: docIdFromName(doc.name),
    title: readString(f, 'title', ''),
    slug: readString(f, 'slug', '').toLowerCase(),
    summary: readString(f, 'summary', ''),
    body: readString(f, 'body', ''),
    sector: readString(f, 'sector', ''),
    // Defence in depth: never expose a client name publicly without permission.
    clientName: publicClientName(raw),
    permissionConfirmed,
    imageUrl: readString(f, 'imageUrl', '') ? sanitizeImageUrl(readString(f, 'imageUrl', '')) : '',
    imageAlt: readString(f, 'imageAlt', ''),
    videoUrl: readString(f, 'videoUrl', ''),
    relatedServiceSlug: readString(f, 'relatedServiceSlug', ''),
    displayOrder: readNumber(f, 'displayOrder', idx + 1),
    status: 'published',
  };
}

export async function getPublishedPortfolio(): Promise<PortfolioProject[]> {
  const queryRes = await runPublishedCollectionQuery('portfolio_projects', 50);
  if (!queryRes.ok) return [];
  const mapped = queryRes.docs.map(mapFirestorePortfolio).filter((p) => p.slug && p.title);
  mapped.sort((a, b) => a.displayOrder - b.displayOrder || a.title.localeCompare(b.title));
  return deduplicateBySlug(mapped);
}

export async function getPublishedPortfolioBySlug(slug: string): Promise<PortfolioProject | null> {
  const projects = await getPublishedPortfolio();
  return projects.find((p) => p.slug === slug.trim().toLowerCase()) || null;
}

export async function getPublicBootstrapData(): Promise<{
  siteSettings: Partial<PublicSiteSettings> | null;
  services: PublicService[];
}> {
  const [settingsCheck, services] = await Promise.all([
    checkSiteSettingsDoc(),
    getPublishedServices(),
  ]);
  return {
    siteSettings: settingsCheck.data,
    services,
  };
}
