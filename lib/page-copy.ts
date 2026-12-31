import { PROCESS_STEPS, SME_CHECKLIST_SECTIONS, SME_PROBLEMS, WHO_WE_HELP } from './content';

export interface HeroSlideCopy {
  id: string;
  visible: boolean;
  pillar: string;
  shortLabel: string;
  headline: string;
  headlineAccent: string;
  description: string;
  serviceLabels: string[];
  imageSrc: string;
  imageAlt: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
}

export const DEFAULT_HERO_SLIDES: HeroSlideCopy[] = [
  {
    id: 'financial-management', visible: true, pillar: 'Financial Management', shortLabel: 'Financial Management',
    headline: 'Know Your Numbers. Grow With Confidence.', headlineAccent: 'Grow With Confidence.',
    description: 'We help Nigerian businesses organise their finances, maintain accurate records and understand where their money goes.',
    serviceLabels: ['Bookkeeping', 'Financial Reporting', 'Reconciliation'],
    imageSrc: '/images/hero_slide_financial_1796841979109.jpg',
    imageAlt: 'Nigerian business owner and accountant reviewing financial reports and accounting analytics on a laptop',
    primaryCtaLabel: 'Explore Our Services', primaryCtaHref: '/services',
    secondaryCtaLabel: 'Book a Consultation', secondaryCtaHref: '/consultation',
  },
  {
    id: 'inventory-operations', visible: true, pillar: 'Inventory & Operations', shortLabel: 'Inventory & Operations',
    headline: 'Take Control of Your Stock and Operations.', headlineAccent: 'Stock and Operations.',
    description: 'From inventory tracking to production management, we help businesses reduce waste, improve accountability and operate more efficiently.',
    serviceLabels: ['Inventory', 'Production', 'Internal Controls'],
    imageSrc: '/images/hero_slide_inventory_1796841978226.jpg',
    imageAlt: 'Operations manager auditing neatly organised stock pallets in a modern Nigerian distribution warehouse',
    primaryCtaLabel: 'Explore Our Services', primaryCtaHref: '/services',
    secondaryCtaLabel: 'Book a Consultation', secondaryCtaHref: '/consultation',
  },
  {
    id: 'business-technology-growth', visible: true, pillar: 'Business Technology & Growth', shortLabel: 'Technology & Growth',
    headline: 'The Right Technology. The Right Support. Better Growth.', headlineAccent: 'Better Growth.',
    description: 'We help businesses choose, implement and use the right digital systems, with practical training and ongoing support.',
    serviceLabels: ['Digital Systems', 'Implementation', 'Staff Training'],
    imageSrc: '/images/hero_slide_technology_1796841978824.jpg',
    imageAlt: 'African entrepreneurs and business professionals collaborating around a laptop in a modern office',
    primaryCtaLabel: 'Explore Our Services', primaryCtaHref: '/services',
    secondaryCtaLabel: 'Book a Consultation', secondaryCtaHref: '/consultation',
  },
];

const process = PROCESS_STEPS.map((s) => ({ step: s.step, title: s.title, detail: s.detail }));

export const DEFAULT_PAGE_COPY = {
  home: {
    positioningEyebrow: 'Your Business Needs More Than Software. It Needs the Right Systems.',
    credibility: [
      { title: 'Operations Before Technology', detail: 'We understand how your business operates before recommending or building systems.' },
      { title: 'AI-Assisted & Practical', detail: 'Customised digital systems combining AI-assisted development with practical workflows.' },
      { title: 'Records & Accountability', detail: 'Organised bookkeeping, stock controls, production logs, and staff accountability.' },
      { title: 'Training & Ongoing Support', detail: 'Hands-on implementation, staff coaching, ongoing support, and a dedicated Client Portal.' },
    ],
    services: {
      eyebrow: 'Core Services', heading: 'Integrated systems to stabilise', headingAccent: 'finances, inventory, and operations.',
      intro: 'From daily bookkeeping and physical warehouse counts to software rollout and staff coaching, every service connects cleanly to your bottom line.',
      viewAll: 'View all services', empty: 'No published services are currently active. Visit our consultation page to discuss custom SME support.', explore: 'Explore service details',
    },
    problems: {
      eyebrow: 'Operational Pain Points', heading: 'Growing revenue means little when', headingAccent: 'daily records and stock cannot be trusted.',
      intro: 'Most operational leaks happen between the counter, the storeroom, the production floor, and the bank statement.',
      items: SME_PROBLEMS.map((p) => ({ number: p.number, title: p.title, detail: p.detail })),
    },
    who: {
      eyebrow: 'Who We Help', heading: 'Built for growing Nigerian SMEs across', headingAccent: 'retail, food, distribution, and services.',
      intro: 'From retail, wholesale, and distribution businesses to food and beverage makers, small-scale manufacturers, restaurants, hospitality outfits, and professional service firms—we build digital systems around how you operate.',
      image: '/images/service_beverage_production_1796765480898.jpg',
      imageAlt: 'Nigerian beverage manufacturing facility recording batch yield and production controls',
      caption: 'Batch yield · Production controls',
      items: WHO_WE_HELP.map((i) => ({ sector: i.sector, examples: i.examples, focus: i.focus })),
    },
    process: {
      eyebrow: 'How We Work', heading: 'A clear five-step path from scattered records to', headingAccent: 'reliable daily control.', steps: process,
    },
    software: {
      eyebrow: 'Solutions & Software Guidance', heading: 'Honest software evaluation', headingAccent: 'before you commit budget.',
      viewAll: 'Compare solutions', empty: 'Software guides are currently being updated. Explore our consultation page for tailored software advice.', link: 'See strengths & limits',
    },
    guides: {
      eyebrow: 'Practical Guides', heading: 'Recent operations & bookkeeping playbooks', viewAll: 'All articles',
      empty: 'No published guides are currently available. Visit the blog archive soon for updates.', read: 'Read guide',
    },
    checklistCard: {
      eyebrow: 'Free Operational Tool', heading: 'Nigerian SME Business Records Checklist',
      copy: 'A 20-point self-audit covering daily POS reconciliations, store counts, batch recipes, and team approval controls.',
      bullets: ['Daily cash, POS, and transfer checks', 'Inventory & packaging variance checks', 'Printable format for shift supervisors'],
      cta: 'Open & Download Checklist',
    },
    portfolio: { eyebrow: 'Portfolio', heading: 'Systems built around how the business actually operates', read: 'Read case study →', viewAll: 'View all portfolio projects' },
    feedback: { eyebrow: 'Client Feedback', heading: 'What approved client partners say about working with ICE' },
    final: {
      eyebrow: 'Next Step', heading: 'Your business needs more than software—', headingAccent: 'it needs the right systems.',
      copy: 'Book a consultation with ICE Digital Services. We will review how your business operates today, identify where records or stock break down, and map out practical digital systems with staff training and ongoing support.',
      primary: 'Book a Consultation', secondary: 'Contact Our Team',
    },
  },
  about: {
    eyebrow: 'About ICE Digital Services',
    heading: 'Intelligent business systems built for how Nigerian SMEs actually operate.',
    tagline: 'Your Business Needs More Than Software. It Needs the Right Systems.',
    image: '/images/service_finance_review_1796765481151.jpg', imageAlt: 'Reviewing financial and operational controls',
    cards: [
      { label: '01 · OPERATIONS', title: 'Operations Before Technology', detail: 'We start by understanding how your sales, cash, inventory, and production actually flow—designing clean recordkeeping and approval controls before recommending or building any tool.' },
      { label: '02 · SYSTEMS & SUPPORT', title: 'Customised Tech & Staff Training', detail: 'Combining practical business tools and AI-assisted development, we customise digital systems around your workflows, train staff in each role, and provide ongoing support.' },
      { label: '03 · ACCOUNTABILITY', title: 'Clarity That Simplifies Growth', detail: 'When records stay organised and staff routines hold steady, business owners gain dependable numbers, stronger operational accountability, and room to grow sustainably.' },
    ],
    principlesHeading: 'Operating Principles',
    principles: [
      'Understand how each business operates before recommending software or designing digital systems.',
      'Use AI-assisted development and practical technology to customise solutions around real client workflows, transaction volume, and budget.',
      'Keep financial records, physical stock counts, and operational accountability connected rather than trapped in disconnected tools.',
      'Support implementation with practical staff training, ongoing reviews, and strict protection of every client’s records.',
    ],
    founderHeading: 'Founder-Led in Lagos',
    founderCopy: 'Catherine Eziamaka Igboanugo leads ICE Digital Services. Her evidence base is operations and records work, business analysis, and product and project management—applied to practical systems for Nigerian SMEs. Scope and fee for every engagement are confirmed after discovery; no standard prices are published.',
    primary: 'Book a Consultation', secondary: 'Explore Services', methodologyHeading: 'Delivery Methodology', steps: process,
  },
  contact: {
    eyebrow: 'Contact Us', heading: 'Speak with ICE Digital Services.',
    intro: 'Have a question about our services, software implementation, or client onboarding? Send a message or reach us through our verified direct channels.',
    formHeading: 'Send an Enquiry', formNote: 'Submissions are saved for follow-up.', submit: 'Send Enquiry', officeHeading: 'Office Location',
    whatsappPrefill: 'Hello ICE Digital Services, I have an enquiry about your SME business systems services.',
  },
  consultation: {
    eyebrow: 'Consultation Booking', heading: 'Schedule a practical business systems consultation.',
    intro: 'Share your current setup and operational challenges below. Our team reviews every enquiry carefully before proposing next steps.',
    formHeading: 'Consultation Request Form',
    formNote: 'All fields marked * are required. Your details are stored securely and used only to respond to your enquiry.',
    discoveryHeading: 'What the Discovery Session Covers',
    discovery: [
      'Review of your current sales, cash, POS, and bank reconciliation workflow.',
      'Assessment of stock control, physical count frequency, and production tracking gaps.',
      'Honest guidance on whether existing tools can be fixed or new software is warranted.',
      'Recommended implementation scope, staff training needs, and practical timeline.',
    ],
    whatsappPrefill: 'Hello ICE Digital Services, I would like to schedule a business systems consultation.',
  },
  checklist: {
    eyebrow: 'Lead Resource · Self-Audit Tool', heading: 'Nigerian SME Business Records Checklist',
    intro: 'Use this 20-point operational checklist to spot gaps across daily POS reconciliations, physical stock counts, food/beverage production costing, and staff approvals.',
    download: 'Download Checklist (.txt)', print: 'Print / Save as PDF',
    privacyNote: '(your checklist ticks stay locally in your browser unless you submit a consultation request).',
    sections: SME_CHECKLIST_SECTIONS.map((s) => ({ title: s.title, items: [...s.items] })),
    ctaHeading: 'Found gaps on this checklist?', ctaCopy: 'Book a consultation and we will help you put clean daily controls in place.', cta: 'Book a Consultation',
  },
  indexes: {
    services: { eyebrow: 'Services Overview', heading: 'Practical systems and hands-on support for growing Nigerian businesses.', intro: 'Every engagement starts with how your business actually operates today—combining financial controls, physical stock discipline, clear SOPs, and fit-for-purpose software. Scope and fee are confirmed after discovery; no standard prices are published.' },
    software: { eyebrow: 'Solutions & Software Guidance', heading: 'Objective software guides, comparisons, and implementation fit.', intro: 'Every tool has clear strengths and trade-offs. We help Nigerian SMEs choose and configure systems that match their real budget, internet reliability, and staff skills.' },
    blog: { eyebrow: 'Blog & SME Resources', heading: 'Practical guides on bookkeeping, inventory, production, and business controls.', intro: 'Written specifically for Nigerian SME owners, finance clerks, storekeepers, and production leads.' },
    portfolio: {
      heading: 'Portfolio Projects',
      intro: 'Real systems, honestly described. Client names appear only with written permission; otherwise projects are anonymised.',
      empty: 'Portfolio projects are being prepared. Please check back soon.', read: 'Read case study →',
    },
  },
  footer: {
    tagline: 'SYSTEMS | SUPPORT | GROWTH',
    description: 'ICE Digital Services helps small and medium-sized businesses design, implement and manage customised digital systems that organise records, strengthen accountability and simplify business management.',
    servicesHeading: 'Core Services', exploreHeading: 'Explore', contactHeading: 'Start a Conversation',
    contactCopy: 'Ready to bring daily structure to your finances, physical stock, and team routines?',
    bottomLine: 'Intelligent Business Systems for Growing Businesses · Nigeria',
  },
};

export type PageCopy = typeof DEFAULT_PAGE_COPY;

function mergeValue<T>(fallback: T, raw: unknown): T {
  if (Array.isArray(fallback)) {
    if (!Array.isArray(raw)) return fallback;
    if (fallback.length === 0) return raw as T;
    return raw.map((item, i) => mergeValue(fallback[Math.min(i, fallback.length - 1)], item)) as T;
  }
  if (fallback && typeof fallback === 'object') {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return fallback;
    const out: Record<string, unknown> = { ...(fallback as Record<string, unknown>) };
    for (const [key, value] of Object.entries(fallback as Record<string, unknown>)) {
      out[key] = mergeValue(value, (raw as Record<string, unknown>)[key]);
    }
    return out as T;
  }
  if (typeof fallback === 'string') return (typeof raw === 'string' && raw.trim() ? raw : fallback) as T;
  if (typeof fallback === 'boolean') return (typeof raw === 'boolean' ? raw : fallback) as T;
  return fallback;
}

export function parsePageCopy(json: string | undefined | null): PageCopy {
  if (!json) return DEFAULT_PAGE_COPY;
  try {
    return mergeValue(DEFAULT_PAGE_COPY, JSON.parse(json));
  } catch {
    return DEFAULT_PAGE_COPY;
  }
}

export function parseHeroSlides(json: string | undefined | null): HeroSlideCopy[] {
  if (!json) return DEFAULT_HERO_SLIDES;
  try {
    const raw = JSON.parse(json);
    if (!Array.isArray(raw) || raw.length === 0) return DEFAULT_HERO_SLIDES;
    const slides = raw.map((item, i) => mergeValue(DEFAULT_HERO_SLIDES[Math.min(i, DEFAULT_HERO_SLIDES.length - 1)], item));
    const visible = slides.filter((s) => s.visible !== false && s.headline.trim());
    return visible.length > 0 ? visible : DEFAULT_HERO_SLIDES;
  } catch {
    return DEFAULT_HERO_SLIDES;
  }
}

export function parseHeroSlidesForAdmin(json: string | undefined | null): HeroSlideCopy[] {
  if (!json) return DEFAULT_HERO_SLIDES;
  try {
    const raw = JSON.parse(json);
    if (!Array.isArray(raw) || raw.length === 0) return DEFAULT_HERO_SLIDES;
    return raw.map((item, i) => mergeValue(DEFAULT_HERO_SLIDES[Math.min(i, DEFAULT_HERO_SLIDES.length - 1)], item));
  } catch {
    return DEFAULT_HERO_SLIDES;
  }
}

export const PAGE_COPY_MAX = 90000;
export const HERO_SLIDES_MAX = 30000;
