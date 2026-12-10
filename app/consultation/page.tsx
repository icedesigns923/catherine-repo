import type { Metadata } from 'next';
import React, { Suspense } from 'react';
import { Check } from 'lucide-react';
import { ConsultationClient } from '@/components/ConsultationClient';
import { WhatsAppCallBar } from '@/components/WhatsAppCallBar';
import { HeroFade, RevealSection } from '@/components/MotionPrimitives';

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
              <span>Consultation Booking</span>
            </div>
            <h1
              className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-white max-w-3xl leading-[1.15]"
              style={{ textWrap: 'balance' }}
            >
              Schedule a practical business systems consultation.
            </h1>
          </HeroFade>
          <HeroFade delayStep={1}>
            <p className="mt-3 text-base sm:text-lg text-slate-200 max-w-2xl leading-relaxed">
              Share your current setup and operational challenges below. Our team reviews every enquiry carefully before proposing next steps.
            </p>
          </HeroFade>
        </div>
      </section>

      <section className="ice-ambient py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <RevealSection className="lg:col-span-7">
            <div className="glass-panel rounded-2xl p-6 sm:p-8">
              <h2 className="text-xl font-bold text-[#042F5E] mb-1">Consultation Request Form</h2>
              <p className="text-xs text-slate-500 mb-6">
                All fields marked * are required. Your details are stored securely and used only to respond to your enquiry.
              </p>
              <Suspense fallback={<div className="h-96 rounded-lg bg-[#F3F6F9] animate-pulse" />}>
                <ConsultationClient />
              </Suspense>
            </div>
          </RevealSection>

          <RevealSection delay={0.12} className="lg:col-span-5 space-y-6">
            <div className="glass-subtle rounded-2xl p-6">
              <h2 className="text-lg font-bold text-[#042F5E]">What the Discovery Session Covers</h2>
              <ul className="mt-4 space-y-3 text-sm text-slate-700">
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#0CA42D] shrink-0 mt-0.5" />
                  <span>Review of your current sales, cash, POS, and bank reconciliation workflow.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#0CA42D] shrink-0 mt-0.5" />
                  <span>Assessment of stock control, physical count frequency, and production tracking gaps.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#0CA42D] shrink-0 mt-0.5" />
                  <span>Honest guidance on whether existing tools can be fixed or new software is warranted.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#0CA42D] shrink-0 mt-0.5" />
                  <span>Recommended implementation scope, staff training needs, and practical timeline.</span>
                </li>
              </ul>
            </div>

            <WhatsAppCallBar prefillMessage="Hello ICE Digital Services, I would like to schedule a business systems consultation." />
          </RevealSection>
        </div>
      </section>
    </div>
  );
}
