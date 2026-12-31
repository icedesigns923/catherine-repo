import type { Metadata } from 'next';
import { HomeContent } from '@/components/HomeContent';
import {
  getPublishedPortfolio,
  getPublishedPosts,
  getPublishedServices,
  getPublishedSoftware,
} from '@/lib/public-firestore';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata: Metadata = {
  title: 'ICE Digital Services | Intelligent Business Systems for Growing Businesses',
  description:
    'ICE Digital Services helps small and medium-sized businesses design, implement and manage customised digital systems that organise their records, improve operational accountability and simplify business management.',
  alternates: { canonical: '/' },
};

export default async function HomePage() {
  const [services, software, posts, portfolio] = await Promise.all([
    getPublishedServices(),
    getPublishedSoftware(),
    getPublishedPosts(),
    getPublishedPortfolio(),
  ]);

  return (
    <HomeContent
      initialServices={services}
      initialSoftware={software}
      initialPosts={posts}
      initialPortfolio={portfolio}
    />
  );
}
