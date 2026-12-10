import type { Metadata } from 'next';
import { AboutContent } from '@/components/AboutContent';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata: Metadata = {
  title: 'About ICE Digital Services',
  description:
    'Learn how ICE Digital Services partners with Nigerian SMEs to organise finances, inventory, production controls, and business software.',
  alternates: { canonical: '/about' },
};

export default function AboutPage() {
  return <AboutContent />;
}
