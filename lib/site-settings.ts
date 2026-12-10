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
}

export const LEGACY_DEFAULT_HERO_HEADLINE =
  "Running a Business Shouldn't Mean Losing Control of It.";
export const LEGACY_DEFAULT_HERO_COPY =
  'We help Nigerian SMEs organise their finances, manage inventory, streamline operations and implement the right business technology.';

export const DEFAULT_SITE_SETTINGS: SiteSettingsData = {
  businessPhone: process.env.NEXT_PUBLIC_BUSINESS_PHONE || '',
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '',
  businessEmail: process.env.NEXT_PUBLIC_BUSINESS_EMAIL || '',
  officeLocation: '',
  bookingCalendarUrl: process.env.NEXT_PUBLIC_GOOGLE_CALENDAR_URL || '',
  heroHeadline: 'Better Systems. Smarter Business. Sustainable Growth.',
  heroSupportingCopy:
    'We help Nigerian businesses organise their finances, control inventory, improve operations and implement the right business technology to grow with confidence.',
  primaryCtaLabel: 'Book a Consultation',
  secondaryCtaLabel: 'Explore Our Services',
  aboutStory:
    'ICE Digital Services is a Nigerian business systems and digital solutions partner. Rather than simply installing software and walking away, we work directly with founders, finance clerks, storekeepers, and production leads to build practical bookkeeping routines, reliable physical stock controls, clear batch costing, and sustainable daily procedures.',
  approvedTestimonialsJson: '[]',
};

export function parseTestimonials(jsonStr: string): ApprovedTestimonial[] {
  try {
    const parsed = JSON.parse(jsonStr);
    if (Array.isArray(parsed)) {
      return parsed.filter(
        (item) =>
          item &&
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
