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
  { path: '/portfolio', label: 'Portfolio', category: 'public', includeInSitemap: true },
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

export type ServiceDropdownIcon =
  | 'wallet'
  | 'package'
  | 'factory'
  | 'users'
  | 'chart-line'
  | 'workflow';

export interface ServiceDropdownItem {
  id: string;
  title: string;
  description: string;
  href: string;
  icon: ServiceDropdownIcon;
}

export const SERVICES_DROPDOWN_ITEMS: readonly ServiceDropdownItem[] = [
  {
    id: 'digital-recordkeeping',
    title: 'Digital Recordkeeping & Financial Management',
    description:
      'Organised daily records, POS & bank reconciliations, and clear financial visibility.',
    href: '/services/bookkeeping-financial-management',
    icon: 'wallet',
  },
  {
    id: 'inventory-stock',
    title: 'Inventory & Stock Management',
    description:
      'Clean SKU tracking, receiving controls, cycle counts, and shrinkage prevention.',
    href: '/services/inventory-stock-management',
    icon: 'package',
  },
  {
    id: 'production-operations',
    title: 'Production & Operations Management',
    description:
      'Batch recipes, raw material tracking, yield logs, and unit costing controls.',
    href: '/services/production-manufacturing-management',
    icon: 'factory',
  },
  {
    id: 'sales-customer',
    title: 'Sales & Customer Management',
    description:
      'Customer credit limits, order-to-cash workflows, and structured receivables.',
    href: '/services#sales-customer-management',
    icon: 'users',
  },
  {
    id: 'business-intelligence',
    title: 'Business Intelligence & Reporting',
    description:
      'Weekly owner scorecards, margin analysis, and decision-ready dashboards.',
    href: '/services#business-intelligence-reporting',
    icon: 'chart-line',
  },
  {
    id: 'custom-applications',
    title: 'Custom Applications & Business Automation',
    description:
      'Tailored digital tools, AI-assisted systems, and workflow automation for SMEs.',
    href: '/services#custom-applications-automation',
    icon: 'workflow',
  },
];

export interface TopNavLink {
  href: string;
  label: string;
  hasDropdown?: boolean;
}

export const TOP_NAV_LINKS: readonly TopNavLink[] = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About Us' },
  { href: '/services', label: 'Services', hasDropdown: true },
  { href: '/portfolio', label: 'Portfolio' },
  { href: '/blog', label: 'Blog' },
  { href: '/portal', label: 'Client Portal' },
];
