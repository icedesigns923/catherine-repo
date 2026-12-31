import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPublishedPortfolioBySlug } from '@/lib/public-firestore';
import { SafeImage } from '@/components/SafeImage';
import { VideoEmbed } from '@/components/VideoEmbed';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const project = await getPublishedPortfolioBySlug(slug);
  if (!project) return { title: 'Project Not Found' };
  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: `/portfolio/${project.slug}` },
  };
}

export default async function PortfolioProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = await getPublishedPortfolioBySlug(slug);
  if (!project) notFound();
  const paragraphs = project.body.split(/\n\s*\n/).map((t) => t.trim()).filter(Boolean);
  return (
    <article className="bg-white py-14">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <Link href="/portfolio" className="text-sm font-semibold text-[#0CA42D] hover:underline">← All portfolio projects</Link>
        {project.sector && <p className="mt-6 text-xs font-semibold uppercase tracking-wide text-[#0CA42D]">{project.sector}</p>}
        <h1 className="mt-2 text-3xl sm:text-4xl font-bold text-[#042F5E]">{project.title}</h1>
        {project.clientName && <p className="mt-2 text-slate-500">{project.clientName}</p>}
        <p className="mt-4 text-lg text-slate-700 leading-relaxed">{project.summary}</p>
        {project.imageUrl && (
          <SafeImage src={project.imageUrl} alt={project.imageAlt || project.title} width={960} height={540} className="mt-6 aspect-video w-full rounded-2xl object-cover" />
        )}
        <VideoEmbed videoUrl={project.videoUrl} title={project.title} />
        <div className="mt-8 space-y-4 text-slate-700 leading-relaxed">
          {paragraphs.map((para, i) => <p key={i}>{para}</p>)}
        </div>
        <div className="mt-10 rounded-2xl bg-[#042F5E] p-6 text-white">
          <h2 className="text-lg font-bold">Want a system customised around your workflow?</h2>
          <Link href="/consultation" className="mt-3 inline-block rounded-lg bg-[#0CA42D] px-4 py-2 text-sm font-semibold text-white">Book a consultation</Link>
        </div>
      </div>
    </article>
  );
}
