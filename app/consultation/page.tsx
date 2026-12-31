import type { Metadata } from 'next';
import React, { Suspense } from 'react';
import { ConsultationClient } from '@/components/ConsultationClient';
import { WhatsAppCallBar } from '@/components/WhatsAppCallBar';
import { HeroFade, RevealSection } from '@/components/MotionPrimitives';
import { PageCopyList, PageCopyText } from '@/components/PageCopyText';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata: Metadata = {
  title: 'Book a Consultation',
  description:
    'Request a business systems consultation with ICE Digital Services to review bookkeeping, inventory controls, production costing, or software fit.',
  alternates: { canonical: '/consultation' },
};

export default function ConsultationPage() {
  return (
    <div className="bg-white">
      <section className="ice-aurora relative overflow-hidden bg-[#042F5E] text-white border-b border-[#032245] py-14 lg:py-18">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <HeroFade delayStep={0}>
            <div className="glass-chip-dark inline-flex items-center gap-2.5 pl-3 pr-4 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold tracking-[0.18em] text-[#5BE07F] uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-[#34D663] shadow-[0_0_8px_rgba(52,214,99,0.9)]" />
              <span><PageCopyText path="consultation.eyebrow" /></span>
            </div>
            <h1
              className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-white max-w-3xl leading-[1.15]"
              style={{ textWrap: 'balance' }}
            >
              <PageCopyText path="consultation.heading" />
            </h1>
          </HeroFade>
          <HeroFade delayStep={1}>
            <p className="mt-3 text-base sm:text-lg text-slate-200 max-w-2xl leading-relaxed">
              <PageCopyText path="consultation.intro" />
            </p>
          </HeroFade>
        </div>
      </section>

      <section className="ice-ambient py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <RevealSection className="lg:col-span-7">
            <div className="glass-panel rounded-2xl p-6 sm:p-8">
              <h2 className="text-xl font-bold text-[#042F5E] mb-1"><PageCopyText path="consultation.formHeading" /></h2>
              <p className="text-xs text-slate-500 mb-6">
                <PageCopyText path="consultation.formNote" />
              </p>
              <Suspense fallback={<div className="h-96 rounded-lg bg-[#F3F6F9] animate-pulse" />}>
                <ConsultationClient />
              </Suspense>
            </div>
          </RevealSection>

          <RevealSection delay={0.12} className="lg:col-span-5 space-y-6">
            <div className="glass-subtle rounded-2xl p-6">
              <h2 className="text-lg font-bold text-[#042F5E]"><PageCopyText path="consultation.discoveryHeading" /></h2>
              <PageCopyList path="consultation.discovery" className="mt-4 space-y-3 text-sm text-slate-700" itemClassName="flex items-start gap-2.5" />
            </div>

            <WhatsAppCallBar />
          </RevealSection>
        </div>
      </section>
    </div>
  );
}
