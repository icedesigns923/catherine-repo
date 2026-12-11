import type { Metadata } from 'next';
import { AboutContent } from '@/components/AboutContent';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata: Metadata = {
  title: 'About ICE Digital Services',
  description:
    'Learn how ICE Digital Services combines operational understanding, practical technology, and AI-assisted development to deliver customised digital systems, training, and ongoing support for SMEs.',
  alternates: { canonical: '/about' },
};

export default function AboutPage() {
  return <AboutContent />;
}
