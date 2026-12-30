import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ChartNoAxesCombined, Users, Workflow } from 'lucide-react';
import { PROCESS_STEPS } from '@/lib/content';
import { getPublishedServices } from '@/lib/public-firestore';
import { SafeImage } from '@/components/SafeImage';
import { ServiceIcon } from '@/components/ServiceIcon';
import {
  FadeUpBlock,
  HeroFade,
  ImageFade,
  RevealSection,
  SectionHeaderReveal,
  StaggerGrid,
  StaggerItem,
} from '@/components/MotionPrimitives';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata: Metadata = {
  title: 'Business Systems & SME Services',
  description:
    'Explore ICE Digital Services across bookkeeping, inventory management, production costing, software implementation, staff training, and internal controls.',
  alternates: { canonical: '/services' },
};

export default async function ServicesOverviewPage() {
  const services = await getPublishedServices();

  return (
    <div className="bg-white">
      <section className="ice-aurora relative overflow-hidden bg-[#042F5E] text-white border-b border-[#032245] py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <HeroFade delayStep={0}>
            <div className="glass-chip-dark inline-flex items-center gap-2.5 pl-3 pr-4 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold tracking-[0.18em] text-[#5BE07F] uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-[#34D663] shadow-[0_0_8px_rgba(52,214,99,0.9)]" />
              <span>Services Overview</span>
            </div>
            <h1
              className="mt-3 text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-white max-w-3xl leading-[1.15]"
              style={{ textWrap: 'balance' }}
            >
              Practical systems and hands-on support for growing Nigerian businesses.
            </h1>
          </HeroFade>
          <HeroFade delayStep={1}>
            <p className="mt-4 text-base sm:text-lg text-slate-200 max-w-2xl leading-relaxed">
              Every engagement starts with how your business actually operates today—combining financial controls, physical stock discipline, clear SOPs, and fit-for-purpose software. Scope and fee are confirmed after discovery; no standard prices are published.
            </p>
          </HeroFade>
        </div>
      </section>

      <section className="ice-ambient py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {services.length === 0 ? (
            <RevealSection className="glass-panel rounded-2xl p-10 text-center">
              <h2 className="text-xl font-bold text-[#042F5E]">Services Currently Being Updated</h2>
              <p className="mt-2 text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
                No published service listings are active right now. Reach out directly to schedule a custom SME business systems consultation.
              </p>
              <Link
                prefetch={false}
                href="/consultation"
                className="btn-shine btn-glow btn-lift mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-b from-[#10B534] to-[#0A9628] hover:from-[#0CA42D] hover:to-[#098924] text-white text-sm font-semibold"
              >
                <span>Schedule a Consultation</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </RevealSection>
          ) : (
            services.map((service, idx) => (
              <RevealSection key={service.id || service.slug} fast>
                <div
                  id={service.slug}
                  className="group scroll-mt-24 glass-panel glass-interactive rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch"
                >
                  <ImageFade
                    priority={idx === 0}
                    fast
                    className={`lg:col-span-5 relative min-h-[240px] bg-[#F3F6F9] overflow-hidden ${
                      idx % 2 === 1 ? 'lg:order-2' : ''
                    }`}
                  >
                    <SafeImage
                      src={service.imageUrl}
                      alt={service.imageAlt}
                      fill
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </ImageFade>

                  <FadeUpBlock delay={0.08} className="lg:col-span-7 p-7 lg:p-9 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#F3F6F9] border border-slate-200 text-[#042F5E] group-hover:bg-[#0CA42D] group-hover:border-[#0CA42D] group-hover:text-white flex items-center justify-center transition-colors duration-200 shrink-0">
                          <ServiceIcon slug={service.slug} className="w-5 h-5" />
                        </div>
                        <span className="font-mono text-xs font-semibold text-[#0CA42D] tabular-nums">
                          {service.number} · Core Practice
                        </span>
                      </div>
                      <h2 className="mt-3 text-2xl font-bold text-[#042F5E]">{service.title}</h2>
                      {service.summary && (
                        <p className="mt-2 text-sm font-medium text-[#042F5E]/80 leading-relaxed">
                          {service.summary}
                        </p>
                      )}
                      <p className="mt-3 text-base text-slate-600 leading-relaxed">
                        {service.description}
                      </p>
                      {service.deliverables.length > 0 && (
                        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                          {service.deliverables.map((del) => (
                            <div
                              key={del}
                              className="rounded-lg bg-[#F3F6F9] px-3.5 py-2.5 text-slate-700 font-medium"
                            >
                              {del}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="mt-7 pt-5 border-t border-slate-100 flex flex-wrap items-center gap-4">
                      <Link
                        prefetch={false}
                        href={`/services/${service.slug}`}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#042F5E] hover:bg-[#032245] hover:shadow-sm text-white text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] whitespace-nowrap shrink-0"
                      >
                        <span>View Full Service Details</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                      <Link
                        prefetch={false}
                        href={`/consultation?service=${encodeURIComponent(service.title)}`}
                        className="group/link inline-flex items-center gap-1.5 text-sm font-semibold text-[#0CA42D] hover:underline whitespace-nowrap shrink-0"
                      >
                        <span>{service.ctaLabel}</span>
                        <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover/link:translate-x-0.5" />
                      </Link>
                    </div>
                  </FadeUpBlock>
                </div>
              </RevealSection>
            ))
          )}
        </div>
      </section>

      <section className="ice-ambient py-14 lg:py-16 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeaderReveal className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.16em] text-[#0CA42D] uppercase">
              Specialised Digital Systems
            </p>
            <h2 className="ice-seq-title mt-2 text-2xl sm:text-3xl font-bold text-[#042F5E]">
              Sales, reporting, and custom automation capabilities
            </h2>
            <p className="ice-seq-copy mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
              Alongside our core bookkeeping, inventory, and production engagements, we design customised digital systems around your customer sales cycle, reporting cadence, and internal workflows.
            </p>
          </SectionHeaderReveal>

          <StaggerGrid fast className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            <StaggerItem className="flex">
              <div
                id="sales-customer-management"
                className="scroll-mt-24 w-full glass-panel glass-interactive rounded-2xl p-7 flex flex-col justify-between"
              >
                <div>
                  <div className="w-11 h-11 rounded-xl bg-[#0CA42D]/10 text-[#0CA42D] flex items-center justify-center">
                    <Users className="w-5 h-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-[#042F5E]">
                    Sales &amp; Customer Management
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    Structure customer records, credit limits, invoicing, receivables ageing, and order-to-cash accountability across counter, field, and wholesale channels.
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100">
                  <Link
                    prefetch={false}
                    href="/consultation?service=Sales+%26+Customer+Management"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0CA42D] hover:underline"
                  >
                    <span>Discuss Sales &amp; Customer Systems</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </StaggerItem>

            <StaggerItem className="flex">
              <div
                id="business-intelligence-reporting"
                className="scroll-mt-24 w-full glass-panel glass-interactive rounded-2xl p-7 flex flex-col justify-between"
              >
                <div>
                  <div className="w-11 h-11 rounded-xl bg-[#0CA42D]/10 text-[#0CA42D] flex items-center justify-center">
                    <ChartNoAxesCombined className="w-5 h-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-[#042F5E]">
                    Business Intelligence &amp; Reporting
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    Turn scattered spreadsheets and daily POS logs into clear weekly scorecards, margin trackers, cash-flow summaries, and executive dashboards.
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100">
                  <Link
                    prefetch={false}
                    href="/consultation?service=Business+Intelligence+%26+Reporting"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0CA42D] hover:underline"
                  >
                    <span>Explore Reporting Solutions</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </StaggerItem>

            <StaggerItem className="flex">
              <div
                id="custom-applications-automation"
                className="scroll-mt-24 w-full glass-panel glass-interactive rounded-2xl p-7 flex flex-col justify-between"
              >
                <div>
                  <div className="w-11 h-11 rounded-xl bg-[#0CA42D]/10 text-[#0CA42D] flex items-center justify-center">
                    <Workflow className="w-5 h-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-[#042F5E]">
                    Custom Applications &amp; Business Automation
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    Use practical technology and AI-assisted development to build customised internal tools, approval workflows, and software setups tailored to your operations.
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <Link
                    prefetch={false}
                    href="/services/business-software-implementation"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#042F5E] hover:text-[#0CA42D]"
                  >
                    <span>Software Setup Details</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    prefetch={false}
                    href="/consultation?service=Custom+Applications+%26+Business+Automation"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0CA42D] hover:underline"
                  >
                    <span>Consult Our Team</span>
                  </Link>
                </div>
              </div>
            </StaggerItem>
          </StaggerGrid>
        </div>
      </section>

      <section className="ice-ambient ice-ambient-flip py-14 bg-[#F3F6F9] border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeaderReveal>
            <h2 className="ice-seq-title text-2xl font-bold text-[#042F5E]">How Every Engagement Runs</h2>
          </SectionHeaderReveal>
          <StaggerGrid fast className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {PROCESS_STEPS.map((s) => (
              <StaggerItem key={s.step} className="flex">
                <div className="w-full glass-panel glass-interactive glass-spotlight rounded-2xl p-5">
                  <span className="font-mono text-xs font-semibold text-[#0CA42D] tabular-nums">{s.step}</span>
                  <h3 className="mt-1.5 text-base font-bold text-[#042F5E]">{s.title}</h3>
                  <p className="mt-2 text-xs text-slate-600 leading-relaxed">{s.detail}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>
    </div>
  );
}
