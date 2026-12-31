import type { Metadata } from 'next';
import './globals.css';
import { FirebaseProvider } from '@/components/FirebaseProvider';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { FloatingWhatsAppButton } from '@/components/FloatingWhatsAppButton';
import { MotionProvider, PageTransition } from '@/components/MotionPrimitives';
import { BrandIntroProvider } from '@/components/BrandIntroOverlay';
import { getPublicBootstrapData } from '@/lib/public-firestore';

export const dynamic = 'force-dynamic';

// APP_URL overrides (e.g. a future custom domain); default is the live
// Vercel subdomain so link previews never point at localhost.
const appBaseUrl = (process.env.APP_URL || 'https://icedigitalservices.vercel.app').replace(/\/$/, '');

export const metadata: Metadata = {
  metadataBase: new URL(appBaseUrl),
  title: {
    default: 'ICE Digital Services | Intelligent Business Systems for Growing Businesses',
    template: '%s | ICE Digital Services',
  },
  description:
    'ICE Digital Services helps small and medium-sized businesses design, implement and manage customised digital systems that organise records, improve accountability and simplify business management.',
  icons: {
    icon: [{ url: '/icon', type: 'image/png', sizes: '512x512' }],
    apple: [{ url: '/apple-icon', type: 'image/png', sizes: '180x180' }],
  },
  openGraph: {
    title: 'ICE Digital Services | Intelligent Business Systems for Growing Businesses',
    description:
      'Your Business Needs More Than Software. It Needs the Right Systems. Customised digital systems, financial controls, inventory operations, and ongoing SME support.',
    type: 'website',
    siteName: 'ICE Digital Services',
    url: appBaseUrl,
    images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'ICE Digital Services — Systems | Support | Growth' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ICE Digital Services | Intelligent Business Systems for Growing Businesses',
    description:
      'Your Business Needs More Than Software. It Needs the Right Systems. Customised digital systems, financial controls, inventory operations, and ongoing SME support.',
    images: ['/twitter-image'],
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { siteSettings, services } = await getPublicBootstrapData();

  const orgJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'ICE Digital Services',
    description:
      'AI-powered business systems and digital solutions partner helping growing SMEs in Nigeria design, implement, and manage customised digital systems for bookkeeping, inventory, production controls, and operations.',
    url: appBaseUrl,
    logo: `${appBaseUrl}/images/ice-logo.png`,
    slogan: 'SYSTEMS | SUPPORT | GROWTH',
    areaServed: 'Nigeria',
  };

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@500;600;700&display=swap"
        />
      </head>
      <body suppressHydrationWarning className="min-h-screen flex flex-col bg-white text-[#042F5E]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <FirebaseProvider
          initialSiteSettings={siteSettings}
          initialServices={services.map((s) => ({
            id: s.id,
            slug: s.slug,
            title: s.title,
            summary: s.summary,
            ctaLabel: s.ctaLabel,
            imageUrl: s.imageUrl,
            displayOrder: s.displayOrder,
          }))}
        >
          <MotionProvider>
            <BrandIntroProvider>
              <SiteHeader />
              <main className="flex-1">
                <PageTransition>{children}</PageTransition>
              </main>
              <SiteFooter />
              <FloatingWhatsAppButton />
            </BrandIntroProvider>
          </MotionProvider>
        </FirebaseProvider>
      </body>
    </html>
  );
}
