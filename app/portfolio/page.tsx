import type { Metadata } from 'next';
import Link from 'next/link';
import { getPublishedPortfolio } from '@/lib/public-firestore';
import { SafeImage } from '@/components/SafeImage';
import { PageCopyText } from '@/components/PageCopyText';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata: Metadata = {
  title: 'Portfolio Projects',
  description: 'Evidence-led portfolio projects from ICE Digital Services — systems customised around how Nigerian SMEs actually operate.',
  alternates: { canonical: '/portfolio' },
};

export default async function PortfolioPage() {
  const projects = await getPublishedPortfolio();
  return (
    <div className="bg-white">
      <section className="bg-[#042F5E] text-white py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight"><PageCopyText path="indexes.portfolio.heading" /></h1>
          <p className="mt-4 text-base sm:text-lg text-slate-200 max-w-2xl leading-relaxed">
            <PageCopyText path="indexes.portfolio.intro" />
          </p>
        </div>
      </section>
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {projects.length === 0 ? (
            <p className="text-slate-600"><PageCopyText path="indexes.portfolio.empty" /></p>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((p) => (
                <Link key={p.id} href={`/portfolio/${p.slug}`} className="rounded-2xl border border-slate-200 p-5 hover:shadow-lg transition-shadow">
                  {p.imageUrl && (
                    <SafeImage src={p.imageUrl} alt={p.imageAlt || p.title} width={640} height={360} className="mb-4 aspect-video w-full rounded-xl object-cover" />
                  )}
                  {p.sector && <p className="text-xs font-semibold uppercase tracking-wide text-[#0CA42D]">{p.sector}</p>}
                  <h2 className="mt-1 text-lg font-bold text-[#042F5E]">{p.title}</h2>
                  {p.clientName && <p className="text-sm text-slate-500">{p.clientName}</p>}
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{p.summary}</p>
                  <span className="mt-3 inline-block text-sm font-semibold text-[#0CA42D]"><PageCopyText path="indexes.portfolio.read" /></span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
