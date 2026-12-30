import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { getPublishedPosts, getPublishedServiceBySlug } from '@/lib/public-firestore';
import { SafeImage } from '@/components/SafeImage';
import { ConsultationForm } from '@/components/ConsultationForm';
import {
  HeroFade,
  ImageFade,
  RevealSection,
  SectionHeaderReveal,
  StaggerGrid,
  StaggerItem,
} from '@/components/MotionPrimitives';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = await getPublishedServiceBySlug(slug);
  if (!service) {
    return { title: 'Service Not Found' };
  }
  return {
    title: service.title,
    description: service.summary,
    alternates: { canonical: `/services/${service.slug}` },
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [service, publishedPosts] = await Promise.all([
    getPublishedServiceBySlug(slug),
    getPublishedPosts(),
  ]);

  if (!service) {
    notFound();
  }

  const relatedPosts = publishedPosts
    .filter(
      (p) => service.relatedPostSlugs.includes(p.slug) || p.relatedServiceSlug === service.slug,
    )
    .slice(0, 3);

  const hasDetailBlocks =
    service.whoItHelps.length > 0 ||
    service.commonProblems.length > 0 ||
    service.whatIceDoes.length > 0 ||
    service.deliverables.length > 0 ||
    service.processSteps.length > 0 ||
    service.expectedOutcomes.length > 0 ||
    service.faqs.length > 0;

  return (
    <div className="bg-white">
      {/* Service Hero */}
      <section className="ice-aurora relative overflow-hidden bg-[#042F5E] text-white border-b border-[#032245] py-14 lg:py-18">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            prefetch={false}
            href="/services"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-300 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>All Services</span>
          </Link>

          <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center">
              <HeroFade delayStep={0}>
                <span className="font-mono text-xs font-semibold text-[#0CA42D] tabular-nums">
                  {service.number} · ICE Digital Services
                </span>
                <h1
                  className="mt-2.5 text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-white leading-[1.15]"
                  style={{ textWrap: 'balance' }}
                >
                  {service.title}
                </h1>
              </HeroFade>
              <HeroFade delayStep={1}>
                {service.summary && (
                  <p className="mt-3 text-base font-medium text-slate-100 leading-relaxed">
                    {service.summary}
                  </p>
                )}
                <p className="mt-3 text-base sm:text-lg text-slate-300 leading-relaxed whitespace-pre-line">
                  {service.description}
                </p>
              </HeroFade>
              <div className="mt-7 flex flex-wrap gap-3">
                <HeroFade delayStep={2}>
                  <a
                    href="#service-enquiry"
                    className="btn-shine btn-glow btn-lift inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-gradient-to-b from-[#10B534] to-[#0A9628] hover:from-[#0CA42D] hover:to-[#098924] shadow-md text-white text-sm font-semibold whitespace-nowrap shrink-0"
                  >
                    <span>{service.ctaLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </HeroFade>
                <HeroFade delayStep={3}>
                  <Link
                    prefetch={false}
                    href="/checklist"
                    className="inline-flex items-center justify-center px-5 py-3.5 rounded-lg border border-white/30 bg-white/10 hover:bg-white text-white hover:text-[#042F5E] text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] whitespace-nowrap shrink-0"
                  >
                    SME Records Checklist
                  </Link>
                </HeroFade>
              </div>
            </div>

            <ImageFade
              priority
              delayStep={1}
              className="lg:col-span-5 relative min-h-[260px] rounded-2xl overflow-hidden border border-white/15 bg-[#032245] shadow-2xl"
            >
              <SafeImage
                src={service.imageUrl}
                alt={service.imageAlt}
                fill
                priority
                className="object-cover"
              />
            </ImageFade>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="ice-ambient py-14 lg:py-18">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-8 space-y-12">
            {(service.whoItHelps.length > 0 || service.commonProblems.length > 0) && (
              <StaggerGrid fast className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {service.whoItHelps.length > 0 && (
                  <StaggerItem className="flex">
                    <div className="w-full glass-subtle rounded-2xl p-6">
                      <h2 className="text-lg font-bold text-[#042F5E]">Who This Service Helps</h2>
                      <ul className="mt-4 space-y-3 text-sm text-slate-700">
                        {service.whoItHelps.map((item) => (
                          <li key={item} className="flex items-start gap-2.5">
                            <Check className="w-4 h-4 text-[#0CA42D] shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </StaggerItem>
                )}

                {service.commonProblems.length > 0 && (
                  <StaggerItem className="flex">
                    <div className="w-full glass-panel rounded-2xl p-6">
                      <h2 className="text-lg font-bold text-[#042F5E]">Common Problems Solved</h2>
                      <ul className="mt-4 space-y-3 text-sm text-slate-600">
                        {service.commonProblems.map((item) => (
                          <li key={item} className="flex items-start gap-2.5">
                            <span className="font-mono text-xs font-semibold text-[#042F5E] mt-0.5">·</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </StaggerItem>
                )}
              </StaggerGrid>
            )}

            {service.whatIceDoes.length > 0 && (
              <div>
                <SectionHeaderReveal>
                  <h2 className="ice-seq-title text-2xl font-bold text-[#042F5E]">What ICE Digital Services Does</h2>
                </SectionHeaderReveal>
                <StaggerGrid fast className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {service.whatIceDoes.map((step, i) => (
                    <StaggerItem key={step} className="flex">
                      <div className="w-full glass-panel glass-interactive glass-spotlight rounded-2xl p-5">
                        <span className="font-mono text-xs font-semibold text-[#0CA42D] tabular-nums">
                          0{i + 1}
                        </span>
                        <p className="mt-1.5 text-sm font-medium text-[#042F5E] leading-relaxed">{step}</p>
                      </div>
                    </StaggerItem>
                  ))}
                </StaggerGrid>
              </div>
            )}

            {service.deliverables.length > 0 && (
              <RevealSection fast className="glass-subtle rounded-2xl p-6 lg:p-8">
                <SectionHeaderReveal>
                  <h2 className="ice-seq-title text-xl font-bold text-[#042F5E]">Practical Deliverables</h2>
                </SectionHeaderReveal>
                <StaggerGrid fast className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {service.deliverables.map((del) => (
                    <StaggerItem key={del} className="flex">
                      <div className="w-full flex items-start gap-2.5 bg-white rounded-lg border border-slate-200 p-4 text-sm font-medium text-[#042F5E] transition-colors duration-200 hover:border-slate-300">
                        <Check className="w-4 h-4 text-[#0CA42D] shrink-0 mt-0.5" />
                        <span>{del}</span>
                      </div>
                    </StaggerItem>
                  ))}
                </StaggerGrid>
              </RevealSection>
            )}

            {service.processSteps.length > 0 && (
              <div>
                <SectionHeaderReveal>
                  <h2 className="ice-seq-title text-2xl font-bold text-[#042F5E]">Implementation Process</h2>
                </SectionHeaderReveal>
                <StaggerGrid fast className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {service.processSteps.map((ps) => (
                    <StaggerItem key={ps.step} className="flex">
                      <div className="w-full glass-panel glass-interactive glass-spotlight rounded-2xl p-5">
                        <p className="text-xs font-semibold text-[#0CA42D] uppercase tracking-wider">{ps.step}</p>
                        <p className="mt-2 text-sm text-slate-700 leading-relaxed">{ps.detail}</p>
                      </div>
                    </StaggerItem>
                  ))}
                </StaggerGrid>
              </div>
            )}

            {service.expectedOutcomes.length > 0 && (
              <div>
                <SectionHeaderReveal>
                  <h2 className="ice-seq-title text-xl font-bold text-[#042F5E]">Expected Operational Outcomes</h2>
                  <p className="ice-seq-copy mt-1 text-xs text-slate-500">
                    Actual outcomes depend on team consistency and leadership follow-through.
                  </p>
                </SectionHeaderReveal>
                <RevealSection delay={0.1}>
                  <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
                    {service.expectedOutcomes.map((out) => (
                      <li key={out} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-[#0CA42D] shrink-0 mt-0.5" />
                        <span>{out}</span>
                      </li>
                    ))}
                  </ul>
                </RevealSection>
              </div>
            )}

            {service.faqs.length > 0 && (
              <div>
                <SectionHeaderReveal>
                  <h2 className="ice-seq-title text-xl font-bold text-[#042F5E]">Frequently Asked Questions</h2>
                </SectionHeaderReveal>
                <StaggerGrid fast className="mt-4 space-y-4">
                  {service.faqs.map((faq) => (
                    <StaggerItem key={faq.question}>
                      <div className="glass-subtle rounded-2xl p-5">
                        <h3 className="text-base font-bold text-[#042F5E]">{faq.question}</h3>
                        <p className="mt-2 text-sm text-slate-600 leading-relaxed">{faq.answer}</p>
                      </div>
                    </StaggerItem>
                  ))}
                </StaggerGrid>
              </div>
            )}

            {!hasDetailBlocks && (
              <RevealSection fast className="glass-subtle rounded-2xl p-6 lg:p-8">
                <h2 className="text-xl font-bold text-[#042F5E]">How ICE Delivers This Engagement</h2>
                <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                  Every implementation is tailored to your current sales, inventory, and accounting routines. Request a discovery consultation using the form on this page so ICE can prepare a practical rollout plan for your business.
                </p>
              </RevealSection>
            )}
          </div>

          <RevealSection delay={0.1} className="lg:col-span-4 space-y-8">
            <div id="service-enquiry" className="glass-panel rounded-2xl p-6">
              <h2 className="text-lg font-bold text-[#042F5E]">Request a Service Consultation</h2>
              <p className="mt-1 text-xs text-slate-600 mb-5">
                Tell us about your current workflow and we will schedule a discovery session. Scope and fee are confirmed after discovery; no standard price is published for this service.
              </p>
              <ConsultationForm
                defaultService={service.title}
                showPreferredDate={false}
                sourceLabel={`/services/${service.slug}`}
                submitLabel="Request Consultation"
              />
            </div>

            {relatedPosts.length > 0 && (
              <div className="glass-subtle rounded-2xl p-6">
                <h2 className="text-base font-bold text-[#042F5E]">Related Guides</h2>
                <div className="mt-4 space-y-4">
                  {relatedPosts.map((post) => (
                    <Link
                      prefetch={false}
                      key={post.slug}
                      href={`/blog/${post.slug}`}
                      className="block rounded-lg border border-slate-200 bg-white p-4 hover:border-[#042F5E]/40 md:hover:-translate-y-0.5 hover:shadow-sm transition-all duration-200"
                    >
                      <p className="text-xs font-medium text-[#0CA42D]">{post.categoryName}</p>
                      <p className="mt-1 text-sm font-bold text-[#042F5E] leading-snug">{post.title}</p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </RevealSection>
        </div>
      </section>
    </div>
  );
}
