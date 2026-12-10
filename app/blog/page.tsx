import type { Metadata } from 'next';
import { BlogHub } from '@/components/BlogHub';
import { getPublishedCategories, getPublishedPosts } from '@/lib/public-firestore';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata: Metadata = {
  title: 'Blog & SME Operations Resources',
  description:
    'Searchable guides on bookkeeping, profitability, inventory control, production costing, food business systems, and business software.',
  alternates: { canonical: '/blog' },
};

export default async function BlogPage() {
  const [posts, categories] = await Promise.all([
    getPublishedPosts(),
    getPublishedCategories(),
  ]);

  return <BlogHub initialPosts={posts} initialCategories={categories} />;
}
