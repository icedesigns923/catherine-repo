export interface ApprovedTestimonial {
  id: string;
  quote: string;
  authorName: string;
  role: string;
  organization: string;
  outcome: string;
  isIllustrative?: boolean;
}

export interface SiteSettingsData {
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

export const LEGACY_DEFAULT_HERO_HEADLINE =
  "Running a Business Shouldn't Mean Losing Control of It.";
export const LEGACY_DEFAULT_HERO_HEADLINE_V2 =
  'Better Systems. Smarter Business. Sustainable Growth.';
export const LEGACY_DEFAULT_HERO_COPY =
  'We help Nigerian SMEs organise their finances, manage inventory, streamline operations and implement the right business technology.';
export const LEGACY_DEFAULT_HERO_COPY_V2 =
  'We help Nigerian businesses organise their finances, control inventory, improve operations and implement the right business technology to grow with confidence.';
export const LEGACY_DEFAULT_ABOUT_STORY =
  'ICE Digital Services is a Nigerian business systems and digital solutions partner. Rather than simply installing software and walking away, we work directly with founders, finance clerks, storekeepers, and production leads to build practical bookkeeping routines, reliable physical stock controls, clear batch costing, and sustainable daily procedures.';
export const LEGACY_DEFAULT_ABOUT_STORY_V2 =
  'ICE Digital Services is an AI-powered business systems and digital solutions partner for small and medium-sized businesses. We combine operational understanding, practical technology and AI-assisted development to design, customise and implement digital systems built around how each client actually operates—improving recordkeeping, accountability, staff training and ongoing support.';

export const DEFAULT_SITE_SETTINGS: SiteSettingsData = {
  businessPhone: process.env.NEXT_PUBLIC_BUSINESS_PHONE || '',
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '',
  businessEmail: process.env.NEXT_PUBLIC_BUSINESS_EMAIL || '',
  officeLocation: '',
  bookingCalendarUrl: process.env.NEXT_PUBLIC_GOOGLE_CALENDAR_URL || '',
  heroHeadline: 'Intelligent Business Systems for Growing Businesses.',
  heroSupportingCopy:
    'ICE Digital Services helps small and medium-sized businesses design, implement and manage customised digital systems that organise their records, improve operational accountability and simplify business management.',
  primaryCtaLabel: 'Book a Consultation',
  secondaryCtaLabel: 'Explore Our Services',
  aboutStory:
    'ICE Digital Services is founder-led by Catherine Eziamaka Igboanugo in Lagos, Nigeria. Catherine works as a Business Operations and Records Officer and brings a background in business analysis and product and project management. Building as a record keeper to remove workbook stress, she customises systems around how a business actually operates—its records, stock, sales, approvals and daily routines—rather than forcing the business into generic software.',
  approvedTestimonialsJson: '[]',
  pageCopyJson: '',
  heroSlidesJson: '',
};

export function resolveSiteSettingString(
  raw: unknown,
  legacyValues: readonly string[],
  nextDefault: string,
): string {
  if (typeof raw !== 'string') return nextDefault;
  const trimmed = raw.trim();
  if (!trimmed || legacyValues.includes(trimmed)) {
    return nextDefault;
  }
  return raw;
}

export function parseTestimonials(jsonStr: string): ApprovedTestimonial[] {
  try {
    const parsed = JSON.parse(jsonStr);
    if (Array.isArray(parsed)) {
      return parsed.filter(
        (item) =>
          item &&
          item.isIllustrative !== true &&
          typeof item.quote === 'string' &&
          typeof item.authorName === 'string' &&
          typeof item.organization === 'string',
      );
    }
    return [];
  } catch {
    return [];
  }
}

export function formatWhatsAppUrl(rawNumber: string, prefillText: string): string {
  const digits = rawNumber.replace(/[^\d]/g, '');
  if (!digits) return '';
  return `https://wa.me/${digits}?text=${encodeURIComponent(prefillText)}`;
}

export function formatTelUrl(rawPhone: string): string {
  const cleaned = rawPhone.replace(/[^\d+]/g, '');
  if (!cleaned) return '';
  return `tel:${cleaned}`;
}
