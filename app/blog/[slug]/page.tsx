import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BlogArticleView } from '@/components/BlogArticleView';
import {
  getPublishedPostBySlug,
  getPublishedPosts,
  getPublishedServices,
} from '@/lib/public-firestore';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedPostBySlug(slug);
  if (!post) {
    return {
      title: 'Article Not Found',
      description: 'Operational guidance and SME business systems articles from ICE Digital Services.',
    };
  }
  return {
    title: post.seoTitle || post.title,
    description: post.metaDescription || post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [post, allPublishedPosts, publishedServices] = await Promise.all([
    getPublishedPostBySlug(slug),
    getPublishedPosts(),
    getPublishedServices(),
  ]);

  if (!post) {
    notFound();
  }

  const relatedService =
    publishedServices.find((s) => s.slug === post.relatedServiceSlug) ||
    publishedServices[0] ||
    null;

  const relatedPosts = allPublishedPosts
    .filter((p) => p.slug !== post.slug)
    .slice(0, 3);

  return (
    <BlogArticleView
      post={post}
      relatedService={relatedService}
      relatedPosts={relatedPosts}
    />
  );
}
