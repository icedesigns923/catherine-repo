export interface RouteDefinition {
  path: string;
  label: string;
  category: 'public' | 'service' | 'legal' | 'app';
  includeInSitemap: boolean;
}

export const SERVICE_SLUGS = [
  'bookkeeping-financial-management',
  'inventory-stock-management',
  'production-manufacturing-management',
  'business-software-implementation',
  'staff-training-support',
  'business-process-improvement',
] as const;

export type ServiceSlug = (typeof SERVICE_SLUGS)[number];

export const ROUTE_INVENTORY: RouteDefinition[] = [
  { path: '/', label: 'Home', category: 'public', includeInSitemap: true },
  { path: '/about', label: 'About', category: 'public', includeInSitemap: true },
  { path: '/services', label: 'Services', category: 'public', includeInSitemap: true },
  {
    path: '/services/bookkeeping-financial-management',
    label: 'Bookkeeping & Financial Management',
    category: 'service',
    includeInSitemap: true,
  },
  {
    path: '/services/inventory-stock-management',
    label: 'Inventory & Stock Management',
    category: 'service',
    includeInSitemap: true,
  },
  {
    path: '/services/production-manufacturing-management',
    label: 'Production & Manufacturing Management',
    category: 'service',
    includeInSitemap: true,
  },
  {
    path: '/services/business-software-implementation',
    label: 'Business Software Setup & Implementation',
    category: 'service',
    includeInSitemap: true,
  },
  {
    path: '/services/staff-training-support',
    label: 'Staff Training & Ongoing Support',
    category: 'service',
    includeInSitemap: true,
  },
  {
    path: '/services/business-process-improvement',
    label: 'Business Process Improvement & Internal Controls',
    category: 'service',
    includeInSitemap: true,
  },
  { path: '/software', label: 'Software', category: 'public', includeInSitemap: true },
  { path: '/blog', label: 'Resources', category: 'public', includeInSitemap: true },
  { path: '/checklist', label: 'SME Records Checklist', category: 'public', includeInSitemap: true },
  { path: '/consultation', label: 'Book a Consultation', category: 'public', includeInSitemap: true },
  { path: '/contact', label: 'Contact', category: 'public', includeInSitemap: true },
  { path: '/privacy', label: 'Privacy Policy', category: 'legal', includeInSitemap: true },
  { path: '/terms', label: 'Terms of Service', category: 'legal', includeInSitemap: true },
  { path: '/portal', label: 'Client Portal', category: 'app', includeInSitemap: false },
  { path: '/admin', label: 'Admin Dashboard', category: 'app', includeInSitemap: false },
];

export const TOP_NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About Us' },
  { href: '/services', label: 'Services' },
  { href: '/software', label: 'Solutions' },
  { href: '/blog', label: 'Blog' },
  { href: '/contact', label: 'Contact' },
];
