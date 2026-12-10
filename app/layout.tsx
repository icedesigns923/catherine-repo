import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, DM_Sans, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';
import { FirebaseProvider } from '@/components/FirebaseProvider';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { FloatingWhatsAppButton } from '@/components/FloatingWhatsAppButton';
import { MotionProvider, PageTransition } from '@/components/MotionPrimitives';
import { BrandIntroProvider } from '@/components/BrandIntroOverlay';
import { getPublicBootstrapData } from '@/lib/public-firestore';

export const dynamic = 'force-dynamic';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-dm-sans',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-ibm-plex-mono',
  display: 'swap',
});

const appBaseUrl = process.env.APP_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(appBaseUrl),
  title: {
    default: 'ICE Digital Services | Business Systems & SME Operations Partner',
    template: '%s | ICE Digital Services',
  },
  description:
    'We help Nigerian SMEs organise their finances, manage inventory, improve operations, and implement suitable business technology.',
  openGraph: {
    title: 'ICE Digital Services | Business Systems & SME Operations Partner',
    description:
      'Helping Nigerian SMEs organise finances, control stock, manage production costs, and implement practical business software.',
    type: 'website',
    siteName: 'ICE Digital Services',
    images: [{ url: '/images/ice-logo.png', width: 1254, height: 1254, alt: 'ICE Digital Services' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ICE Digital Services | Business Systems & SME Operations Partner',
    description:
      'Helping Nigerian SMEs organise finances, control stock, manage production costs, and implement practical business software.',
    images: ['/images/ice-logo.png'],
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { siteSettings, services } = await getPublicBootstrapData();

  const orgJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'ICE Digital Services',
    description:
      'Business systems, bookkeeping, inventory management, production costing, software implementation, and SME operational controls partner in Nigeria.',
    url: appBaseUrl,
    logo: `${appBaseUrl}/images/ice-logo.png`,
    slogan: 'SYSTEMS | SUPPORT | GROWTH',
    areaServed: 'Nigeria',
  };

  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${dmSans.variable} ${ibmPlexMono.variable}`}
    >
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
