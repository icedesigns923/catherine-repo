'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ArrowRight,
  BookOpen,
  Check,
  ClipboardList,
  FileCheck2,
  Layers,
  Quote,
  ShieldCheck,
} from 'lucide-react';
import {
  PROCESS_STEPS,
  SME_PROBLEMS,
  SoftwareSeed,
  WHO_WE_HELP,
} from '@/lib/content';
import { PublicPost, PublicService } from '@/lib/public-firestore';
import { PortfolioProject } from '@/lib/portfolio';
import { parseTestimonials } from '@/lib/site-settings';
import { trackConversionEvent } from '@/lib/analytics';
import { useFirebase } from './FirebaseProvider';
import { HeroCarousel } from './HeroCarousel';
import { SafeImage } from './SafeImage';
import { ServiceIcon } from './ServiceIcon';
import { WhatsAppCallBar } from './WhatsAppCallBar';
import {
  ImageFade,
  RevealSection,
  SectionHeaderReveal,
  StaggerGrid,
  StaggerItem,
} from './MotionPrimitives';

const CREDIBILITY_POINTS = [
  {
    icon: ShieldCheck,
    title: 'Operations Before Technology',
    detail: 'We understand how your business operates before recommending or building systems.',
  },
  {
    icon: Layers,
    title: 'AI-Assisted & Practical',
    detail: 'Customised digital systems combining AI-assisted development with practical workflows.',
  },
  {
    icon: ClipboardList,
    title: 'Records & Accountability',
    detail: 'Organised bookkeeping, stock controls, production logs, and staff accountability.',
  },
  {
    icon: FileCheck2,
    title: 'Training & Ongoing Support',
    detail: 'Hands-on implementation, staff coaching, ongoing support, and a dedicated Client Portal.',
  },
] as const;

/** Shared glass card recipe for light sections. */
const GLASS_CARD = 'glass-panel glass-interactive glass-spotlight w-full rounded-2xl';

/** Eyebrow label with a glowing lead-in rule. */
function Eyebrow({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <p
      className={`ice-seq-eyebrow inline-flex items-center gap-2.5 text-xs font-semibold tracking-[0.16em] text-[#0CA42D] uppercase ${className}`.trim()}
    >
      <span
        aria-hidden="true"
        className="w-6 h-0.5 rounded-full bg-gradient-to-r from-[#0CA42D] to-[#34D663] shadow-[0_0_8px_rgba(12,164,45,0.6)]"
      />
      <span>{children}</span>
    </p>
  );
}

export function HomeContent({
  initialServices,
  initialSoftware = [],
  initialPosts = [],
  initialPortfolio = [],
}: {
  initialServices?: PublicService[];
  initialSoftware?: SoftwareSeed[];
  initialPosts?: PublicPost[];
  initialPortfolio?: PortfolioProject[];
}) {
  const pathname = usePathname();
  const { siteSettings, publishedServices } = useFirebase();
  const approvedTestimonials = parseTestimonials(siteSettings.approvedTestimonialsJson);

  const servicesList =
    initialServices !== undefined
      ? initialServices
      : publishedServices.map((s, idx) => ({
          ...s,
          number: String(s.displayOrder || idx + 1).padStart(2, '0'),
        }));
  const softwareList = initialSoftware.slice(0, 4);
  const postsList = initialPosts.slice(0, 4);
  const portfolioList = initialPortfolio.slice(0, 3);

  return (
    <div className="bg-white">
      {/* 1. Three-Slide Animated Hero Carousel */}
      <HeroCarousel />

      {/* 2. Positioning & Credibility Strip */}
      <section className="ice-ambient bg-[#F3F6F9] border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14 space-y-8">
          <SectionHeaderReveal className="max-w-3xl">
            <Eyebrow>Your Business Needs More Than Software. It Needs the Right Systems.</Eyebrow>
            <h2
              className="ice-seq-title mt-3 text-2xl sm:text-3xl lg:text-[38px] font-bold tracking-[-0.02em] leading-[1.14] text-[#042F5E]"
              style={{ textWrap: 'balance' }}
            >
              {siteSettings.heroHeadline}
            </h2>
            <p className="ice-seq-copy mt-3.5 text-base sm:text-lg text-slate-600 leading-relaxed">
              {siteSettings.heroSupportingCopy}
            </p>
          </SectionHeaderReveal>

          <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
            {CREDIBILITY_POINTS.map(({ icon: Icon, title, detail }) => (
              <StaggerItem key={title} className="flex">
                <div className={`${GLASS_CARD} group flex items-start gap-3.5 p-4`}>
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0CA42D]/15 to-[#38BDF8]/10 ring-1 ring-inset ring-[#0CA42D]/20 flex items-center justify-center shrink-0 transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-110 group-hover:-rotate-6">
                    <Icon className="w-5 h-5 text-[#0CA42D]" />
                  </div>
                  <div>
                    <p className="font-semibold text-[#042F5E]">{title}</p>
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{detail}</p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* 3. Core Services Showcase */}
      <section className="ice-ambient py-18 lg:py-24 bg-white border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeaderReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <Eyebrow>Core Services</Eyebrow>
              <h2
                className="ice-seq-title mt-3 text-2xl sm:text-3xl lg:text-[42px] font-bold tracking-[-0.02em] leading-[1.12] text-[#042F5E]"
                style={{ textWrap: 'balance' }}
              >
                Integrated systems to stabilise{' '}
                <span className="text-gradient-navy">finances, inventory, and operations.</span>
              </h2>
              <p className="ice-seq-copy mt-4 text-base text-slate-600 leading-relaxed">
                From daily bookkeeping and physical warehouse counts to software rollout and staff coaching, every service connects cleanly to your bottom line.
              </p>
            </div>
            <Link
              prefetch={false}
              href="/services"
              className="ice-seq-action glass-chip btn-lift group inline-flex items-center gap-2 px-5 py-2.5 rounded-full hover:bg-white hover:border-[#0CA42D]/30 text-sm font-semibold text-[#042F5E] whitespace-nowrap shrink-0"
            >
              <span>View all services</span>
              <ArrowRight className="w-4 h-4 text-[#0CA42D] transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </SectionHeaderReveal>

          {servicesList.length === 0 ? (
            <RevealSection fast className="glass-panel mt-10 rounded-2xl p-8 text-center text-sm text-slate-600">
              No published services are currently active. Visit our consultation page to discuss custom SME support.
            </RevealSection>
          ) : (
            <StaggerGrid fast className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {servicesList.map((service, idx) => (
                <StaggerItem fast key={service.slug} className="flex">
                  <Link
                    prefetch={false}
                    href={`/services/${service.slug}`}
                    className={`${GLASS_CARD} group flex flex-col justify-between p-7`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-4">
                        <div className="glass-chip w-12 h-12 rounded-xl text-[#042F5E] flex items-center justify-center transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:bg-gradient-to-br group-hover:from-[#10B534] group-hover:to-[#0A8F27] group-hover:border-transparent group-hover:text-white group-hover:shadow-[0_10px_24px_-8px_rgba(12,164,45,0.65)] group-hover:scale-105 group-hover:-rotate-3">
                          <ServiceIcon slug={service.slug} className="w-5 h-5" />
                        </div>
                        <span className="font-mono text-xs font-semibold text-slate-400 group-hover:text-[#0CA42D] transition-colors duration-300 tabular-nums">
                          {service.number || String(idx + 1).padStart(2, '0')}
                        </span>
                      </div>
                      <h3 className="mt-6 text-lg font-bold text-[#042F5E] group-hover:text-[#0A8F27] transition-colors duration-300 leading-snug">
                        {service.title}
                      </h3>
                      <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                        {service.summary}
                      </p>
                    </div>
                    <div className="mt-7 pt-4 border-t border-[#042F5E]/8 flex items-center justify-between text-sm font-semibold text-[#042F5E] group-hover:text-[#0A8F27] transition-colors duration-300">
                      <span>Explore service details</span>
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#042F5E]/5 group-hover:bg-[#0CA42D]/12 transition-colors duration-300">
                        <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-rotate-45" />
                      </span>
                    </div>
                  </Link>
                </StaggerItem>
              ))}
            </StaggerGrid>
          )}
        </div>
      </section>

      {/* 4. Operational Pain Points Section */}
      <section className="ice-ambient ice-ambient-flip py-18 lg:py-24 bg-[#F3F6F9] border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeaderReveal className="max-w-2xl">
            <Eyebrow>Operational Pain Points</Eyebrow>
            <h2
              className="ice-seq-title mt-3 text-2xl sm:text-3xl lg:text-[38px] font-bold tracking-[-0.02em] leading-[1.15] text-[#042F5E]"
              style={{ textWrap: 'balance' }}
            >
              Growing revenue means little when{' '}
              <span className="text-gradient-navy">daily records and stock cannot be trusted.</span>
            </h2>
            <p className="ice-seq-copy mt-4 text-base text-slate-600 leading-relaxed">
              Most operational leaks happen between the counter, the storeroom, the production floor, and the bank statement.
            </p>
          </SectionHeaderReveal>

          <StaggerGrid className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {SME_PROBLEMS.map((problem) => (
              <StaggerItem key={problem.number} className="flex">
                <div className={`${GLASS_CARD} group p-6`}>
                  <div className="inline-flex items-center justify-center px-2.5 py-1 rounded-full bg-[#0CA42D]/10 ring-1 ring-inset ring-[#0CA42D]/20 font-mono text-xs font-semibold text-[#0A8F27] tabular-nums transition-colors duration-300 group-hover:bg-[#0CA42D] group-hover:text-white group-hover:ring-transparent">
                    {problem.number}
                  </div>
                  <h3 className="mt-4 text-base font-bold text-[#042F5E]">{problem.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{problem.detail}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* 5. Sectors & Operational Implementations */}
      <section
        id="industries"
        className="ice-ambient scroll-mt-20 py-18 lg:py-24 bg-white border-b border-slate-200/70"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-between">
              <SectionHeaderReveal>
                <Eyebrow>Who We Help</Eyebrow>
                <h2
                  className="ice-seq-title mt-3 text-2xl sm:text-3xl lg:text-[36px] font-bold tracking-[-0.02em] leading-[1.15] text-[#042F5E]"
                  style={{ textWrap: 'balance' }}
                >
                  Built for growing Nigerian SMEs across{' '}
                  <span className="text-gradient-navy">retail, food, distribution, and services.</span>
                </h2>
                <p className="ice-seq-copy mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
                  From retail, wholesale, and distribution businesses to food and beverage makers, small-scale manufacturers, restaurants, hospitality outfits, and professional service firms—we build digital systems around how you operate.
                </p>
              </SectionHeaderReveal>
              <ImageFade
                delay={0.12}
                className="group mt-8 relative h-68 rounded-2xl overflow-hidden ring-1 ring-[#042F5E]/10 bg-[#F3F6F9] shadow-[0_30px_60px_-30px_rgba(4,47,94,0.45)]"
              >
                <SafeImage
                  src="/images/service_beverage_production_1796765480898.jpg"
                  alt="Nigerian beverage manufacturing facility recording batch yield and production controls"
                  fill
                  className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#042F5E]/55 via-transparent to-transparent"
                />
                <div className="glass-chip-dark absolute left-4 bottom-4 inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold text-white">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#34D663] shadow-[0_0_8px_rgba(52,214,99,0.9)]" />
                  <span>Batch yield · Production controls</span>
                </div>
              </ImageFade>
            </div>

            <StaggerGrid className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {WHO_WE_HELP.map((item) => (
                <StaggerItem key={item.sector} className="flex">
                  <div className={`${GLASS_CARD} p-6 flex flex-col justify-between`}>
                    <div>
                      <h3 className="text-base font-bold text-[#042F5E]">{item.sector}</h3>
                      <p className="mt-1.5 text-xs font-semibold text-[#0A8F27]">{item.examples}</p>
                      <p className="mt-3 text-sm text-slate-600 leading-relaxed">{item.focus}</p>
                    </div>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </div>
      </section>

      {/* 6. How We Work — Aurora Navy Process Band */}
      <section className="ice-aurora py-18 lg:py-24 bg-[#042F5E] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeaderReveal className="max-w-2xl">
            <Eyebrow>How We Work</Eyebrow>
            <h2
              className="ice-seq-title mt-3 text-2xl sm:text-3xl lg:text-[38px] font-bold tracking-[-0.02em] leading-[1.15] text-white"
              style={{ textWrap: 'balance' }}
            >
              A clear five-step path from scattered records to{' '}
              <span className="text-gradient-brand">reliable daily control.</span>
            </h2>
          </SectionHeaderReveal>

          <div className="relative mt-12">
            {/* Connector line refracted through the glass step cards */}
            <div
              aria-hidden="true"
              className="hidden lg:block absolute left-0 right-0 top-[2.35rem] h-px bg-gradient-to-r from-transparent via-[#34D663]/60 to-transparent"
            />
            <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-5">
              {PROCESS_STEPS.map((step) => (
                <StaggerItem key={step.step} className="flex">
                  <div className="glass-panel-dark glass-interactive glass-spotlight group w-full rounded-2xl p-6">
                    <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-full bg-[#0CA42D]/20 ring-1 ring-inset ring-[#34D663]/35 font-mono text-xs font-semibold text-[#5BE07F] tabular-nums shadow-[0_0_18px_-4px_rgba(52,214,99,0.6)] transition-colors duration-300 group-hover:bg-[#0CA42D] group-hover:text-white">
                      {step.step}
                    </span>
                    <h3 className="mt-4 text-base font-bold text-white">{step.title}</h3>
                    <p className="mt-2 text-sm text-slate-300 leading-relaxed">{step.detail}</p>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </div>
      </section>

      {/* 7. Software Solutions & Blog Playbooks + Checklist */}
      <section className="ice-ambient ice-ambient-flip py-18 lg:py-24 bg-white border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div>
            <SectionHeaderReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <Eyebrow>Solutions &amp; Software Guidance</Eyebrow>
                <h2 className="ice-seq-title mt-3 text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#042F5E]">
                  Honest software evaluation{' '}
                  <span className="text-gradient-navy">before you commit budget.</span>
                </h2>
              </div>
              <Link
                prefetch={false}
                href="/software"
                className="ice-seq-action group inline-flex items-center gap-1.5 text-sm font-semibold text-[#042F5E] hover:text-[#0A8F27] transition-colors duration-200 whitespace-nowrap shrink-0"
              >
                <span className="link-underline">Compare solutions</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </SectionHeaderReveal>

            {softwareList.length === 0 ? (
              <RevealSection className="glass-panel mt-6 rounded-2xl p-6 text-sm text-slate-600">
                Software guides are currently being updated. Explore our consultation page for tailored software advice.
              </RevealSection>
            ) : (
              <StaggerGrid className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                {softwareList.map((sw) => (
                  <StaggerItem key={sw.id} className="flex">
                    <div className={`${GLASS_CARD} p-5 flex flex-col justify-between`}>
                      <div>
                        <p className="inline-flex px-2 py-0.5 rounded-full bg-[#0CA42D]/10 text-[11px] font-semibold text-[#0A8F27]">
                          {sw.category}
                        </p>
                        <h3 className="mt-2.5 text-base font-bold text-[#042F5E] leading-snug">
                          {sw.name}
                        </h3>
                        <p className="mt-2 text-xs text-slate-600 leading-relaxed">{sw.summary}</p>
                      </div>
                      <Link
                        prefetch={false}
                        href="/software"
                        className="group/link mt-5 text-xs font-semibold text-[#042F5E] hover:text-[#0A8F27] inline-flex items-center gap-1 transition-colors"
                      >
                        <span>See strengths &amp; limits</span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover/link:translate-x-1" />
                      </Link>
                    </div>
                  </StaggerItem>
                ))}
              </StaggerGrid>
            )}
          </div>

          {/* Featured Blog Articles & Downloadable Checklist */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-12 border-t border-[#042F5E]/8">
            <div className="lg:col-span-8">
              <SectionHeaderReveal className="flex items-center justify-between gap-4 mb-6">
                <div>
                  <Eyebrow>Practical Guides</Eyebrow>
                  <h2 className="ice-seq-title mt-2 text-2xl font-bold tracking-[-0.02em] text-[#042F5E]">
                    Recent operations &amp; bookkeeping playbooks
                  </h2>
                </div>
                <Link
                  prefetch={false}
                  href="/blog"
                  className="ice-seq-action group inline-flex items-center gap-1.5 text-sm font-semibold text-[#042F5E] hover:text-[#0A8F27] transition-colors duration-200 whitespace-nowrap shrink-0"
                >
                  <span className="link-underline">All articles</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </SectionHeaderReveal>

              {postsList.length === 0 ? (
                <RevealSection fast className="glass-panel rounded-2xl p-6 text-sm text-slate-600">
                  No published guides are currently available. Visit the blog archive soon for updates.
                </RevealSection>
              ) : (
                <StaggerGrid fast className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {postsList.map((post) => (
                    <StaggerItem fast key={post.id} className="flex">
                      <Link
                        prefetch={false}
                        href={`/blog/${post.slug}`}
                        className={`${GLASS_CARD} group flex flex-col justify-between`}
                      >
                        <div>
                          <div className="relative h-40 bg-[#F3F6F9] overflow-hidden rounded-t-[15px]">
                            <SafeImage
                              src={post.featuredImage}
                              alt={post.featuredImageAlt}
                              fill
                              className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
                            />
                            <div
                              aria-hidden="true"
                              className="absolute inset-0 bg-gradient-to-t from-[#042F5E]/45 via-transparent to-transparent opacity-60 group-hover:opacity-100 transition-opacity duration-500"
                            />
                            <span className="glass-chip absolute left-3 top-3 px-2.5 py-1 rounded-full text-[11px] font-semibold text-[#042F5E]">
                              {post.categoryName}
                            </span>
                          </div>
                          <div className="p-5">
                            <div className="text-xs text-slate-500">
                              <span>{post.readTime}</span>
                            </div>
                            <h3 className="mt-1.5 text-base font-bold text-[#042F5E] group-hover:text-[#0A8F27] transition-colors duration-300 leading-snug">
                              {post.title}
                            </h3>
                            <p className="mt-2 text-sm text-slate-600 line-clamp-2">{post.excerpt}</p>
                          </div>
                        </div>
                        <div className="px-5 pb-5 flex items-center gap-1.5 text-xs font-semibold text-[#042F5E] group-hover:text-[#0A8F27] transition-colors">
                          <span>Read guide</span>
                          <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                        </div>
                      </Link>
                    </StaggerItem>
                  ))}
                </StaggerGrid>
              )}
            </div>

            {/* Downloadable Lead Magnet Card */}
            <RevealSection delay={0.12} className="glass-panel glass-beam lg:col-span-4 rounded-2xl p-7">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#0CA42D] uppercase tracking-wider">
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#0CA42D]/12 ring-1 ring-inset ring-[#0CA42D]/20">
                  <BookOpen className="w-4 h-4" />
                </span>
                <span>Free Operational Tool</span>
              </div>
              <h3 className="mt-3.5 text-xl font-bold text-[#042F5E]">
                Nigerian SME Business Records Checklist
              </h3>
              <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                A 20-point self-audit covering daily POS reconciliations, store counts, batch recipes, and team approval controls.
              </p>
              <ul className="mt-5 space-y-2.5 text-xs text-slate-700">
                {[
                  'Daily cash, POS, and transfer checks',
                  'Inventory & packaging variance checks',
                  'Printable format for shift supervisors',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="inline-flex items-center justify-center w-4 h-4 mt-0.5 rounded-full bg-[#0CA42D]/15 text-[#0A8F27] shrink-0">
                      <Check className="w-3 h-3" strokeWidth={3} />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <Link
                prefetch={false}
                href="/checklist"
                onClick={() =>
                  trackConversionEvent('checklist_download', pathname || '/', 'Homepage Checklist CTA')
                }
                className="btn-shine btn-lift group mt-6 inline-flex items-center justify-center gap-2 w-full px-4 py-3 rounded-xl bg-gradient-to-b from-[#0A3D78] to-[#042F5E] hover:to-[#032245] text-white text-sm font-semibold shadow-[0_12px_28px_-12px_rgba(4,47,94,0.7)]"
              >
                <span>Open &amp; Download Checklist</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </RevealSection>
          </div>
        </div>
      </section>

      {/* 8. Portfolio projects — published only, anonymised unless permission confirmed */}
      {portfolioList.length > 0 && (
        <section id="portfolio" className="ice-ambient scroll-mt-20 py-18 lg:py-24 bg-white border-b border-slate-200/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeaderReveal className="max-w-2xl">
              <Eyebrow>Portfolio</Eyebrow>
              <h2 className="ice-seq-title mt-3 text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#042F5E]">
                Systems built around how the business actually operates
              </h2>
            </SectionHeaderReveal>
            <StaggerGrid className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
              {portfolioList.map((project) => (
                <StaggerItem key={project.id} className="flex">
                  <Link href={`/portfolio/${project.slug}`} className={`${GLASS_CARD} p-6 flex flex-col`}>
                    {project.imageUrl && (
                      <SafeImage src={project.imageUrl} alt={project.imageAlt || project.title} width={640} height={360} className="mb-4 aspect-video w-full rounded-xl object-cover" />
                    )}
                    {project.sector && <p className="text-xs font-semibold uppercase tracking-wide text-[#0CA42D]">{project.sector}</p>}
                    <h3 className="mt-1 text-base font-bold text-[#042F5E]">{project.title}</h3>
                    {project.clientName && <p className="text-sm text-slate-500">{project.clientName}</p>}
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">{project.summary}</p>
                    <span className="mt-3 text-sm font-semibold text-[#0CA42D]">Read case study →</span>
                  </Link>
                </StaggerItem>
              ))}
            </StaggerGrid>
            <div className="mt-8">
              <Link href="/portfolio" className="inline-flex items-center gap-2 text-sm font-semibold text-[#0CA42D] hover:underline">
                View all portfolio projects <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* 9. Approved client feedback only — no illustrative scenarios */}
      {approvedTestimonials.length > 0 && (
        <section
          id="client-feedback"
          className="ice-ambient scroll-mt-20 py-18 lg:py-24 bg-[#F3F6F9] border-b border-slate-200/70"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeaderReveal className="max-w-2xl">
              <Eyebrow>Client Feedback</Eyebrow>
              <h2 className="ice-seq-title mt-3 text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#042F5E]">
                What approved client partners say about working with ICE
              </h2>
            </SectionHeaderReveal>
            <StaggerGrid className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
              {approvedTestimonials.map((t) => (
                <StaggerItem key={t.id} className="flex">
                  <div className={`${GLASS_CARD} p-6 flex flex-col justify-between`}>
                    <div>
                      <span className="inline-flex items-center justify-center w-9 h-9 mb-4 rounded-xl bg-gradient-to-br from-[#0CA42D]/15 to-[#38BDF8]/10 ring-1 ring-inset ring-[#0CA42D]/20">
                        <Quote className="w-4 h-4 text-[#0CA42D]" />
                      </span>
                      <p className="text-sm text-slate-700 leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
                    </div>
                    <div className="mt-5 pt-4 border-t border-[#042F5E]/8">
                      <p className="text-sm font-bold text-[#042F5E]">{t.authorName}</p>
                      <p className="text-xs text-slate-500">{t.role} · {t.organization}</p>
                      {t.outcome && <p className="mt-1.5 text-xs font-semibold text-[#0A8F27]">{t.outcome}</p>}
                    </div>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </section>
      )}

      {/* 10. Final Aurora Consultation Banner */}
      <section className="ice-ambient py-18 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <RevealSection className="ice-aurora rounded-3xl border border-white/10 bg-[#042F5E] text-white p-8 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-[0_40px_80px_-32px_rgba(4,47,94,0.6)]">
            <SectionHeaderReveal className="lg:col-span-7">
              <Eyebrow>Next Step</Eyebrow>
              <h2
                className="ice-seq-title mt-3 text-2xl sm:text-3xl lg:text-[38px] font-bold tracking-[-0.02em] leading-[1.15] text-white"
                style={{ textWrap: 'balance' }}
              >
                Your business needs more than software—{' '}
                <span className="text-gradient-brand">it needs the right systems.</span>
              </h2>
              <p className="ice-seq-copy mt-4 text-base text-slate-200 leading-relaxed">
                Book a consultation with ICE Digital Services. We will review how your business operates today, identify where records or stock break down, and map out practical digital systems with staff training and ongoing support.
              </p>
              <div className="ice-seq-action mt-7 flex flex-wrap gap-3">
                <Link
                  prefetch={false}
                  href="/consultation"
                  onClick={() =>
                    trackConversionEvent('consultation_cta', pathname || '/', 'Bottom CTA')
                  }
                  className="btn-shine btn-glow btn-lift group inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-b from-[#10B534] to-[#0A9628] hover:from-[#0CA42D] hover:to-[#098924] text-white text-sm font-semibold whitespace-nowrap shrink-0"
                >
                  <span>Book a Consultation</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
                <Link
                  prefetch={false}
                  href="/contact"
                  className="glass-chip-dark btn-lift inline-flex items-center justify-center px-6 py-3.5 rounded-full hover:bg-white text-white hover:text-[#042F5E] text-sm font-semibold whitespace-nowrap shrink-0"
                >
                  Contact Our Team
                </Link>
              </div>
            </SectionHeaderReveal>

            <RevealSection delay={0.14} className="lg:col-span-5">
              <WhatsAppCallBar tone="dark" />
            </RevealSection>
          </RevealSection>
        </div>
      </section>
    </div>
  );
}
