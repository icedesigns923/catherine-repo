import type { MetadataRoute } from 'next';
import { ROUTE_INVENTORY } from '@/lib/routes';
import { getPublishedPosts, getPublishedServices } from '@/lib/public-firestore';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.APP_URL || 'http://localhost:3000').replace(/\/$/, '');
  const now = new Date();

  const [publishedServices, publishedPosts] = await Promise.all([
    getPublishedServices(),
    getPublishedPosts(),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = ROUTE_INVENTORY.filter(
    (r) => r.includeInSitemap && r.category !== 'service',
  ).map((route) => ({
    url: `${baseUrl}${route.path}`,
    lastModified: now,
    changeFrequency: route.path === '/' ? 'weekly' : 'monthly',
    priority: route.path === '/' ? 1 : 0.7,
  }));

  const serviceRoutes: MetadataRoute.Sitemap = publishedServices.map((svc) => ({
    url: `${baseUrl}/services/${svc.slug}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.9,
  }));

  const postRoutes: MetadataRoute.Sitemap = publishedPosts.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: new Date(post.publishedAt || now),
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  return [...staticRoutes, ...serviceRoutes, ...postRoutes];
}
