import type { Metadata } from 'next';
import { HomeContent } from '@/components/HomeContent';
import {
  getPublishedPosts,
  getPublishedServices,
  getPublishedSoftware,
} from '@/lib/public-firestore';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata: Metadata = {
  title: 'ICE Digital Services | Business Systems & SME Operations Partner',
  description:
    'We help Nigerian SMEs organise their finances, manage inventory, improve operations, and implement suitable business technology.',
  alternates: { canonical: '/' },
};

export default async function HomePage() {
  const [services, software, posts] = await Promise.all([
    getPublishedServices(),
    getPublishedSoftware(),
    getPublishedPosts(),
  ]);

  return (
    <HomeContent
      initialServices={services}
      initialSoftware={software}
      initialPosts={posts}
    />
  );
}
