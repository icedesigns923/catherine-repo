'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Check, GraduationCap, Layers, TrendingUp } from 'lucide-react';
import { useFirebase } from './FirebaseProvider';
import { SafeImage } from './SafeImage';
import { PROCESS_STEPS } from '@/lib/content';
import {
  HeroFade,
  ImageFade,
  RevealSection,
  SectionHeaderReveal,
  StaggerGrid,
  StaggerItem,
} from './MotionPrimitives';

export function AboutContent() {
  const { siteSettings } = useFirebase();

  return (
    <div className="bg-white">
      <section className="ice-aurora relative overflow-hidden bg-[#042F5E] text-white border-b border-[#032245] py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 flex flex-col justify-center">
            <HeroFade delayStep={0}>
              <div className="glass-chip-dark inline-flex items-center gap-2.5 pl-3 pr-4 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold tracking-[0.18em] text-[#5BE07F] uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-[#34D663] shadow-[0_0_8px_rgba(52,214,99,0.9)]" />
                <span>About ICE Digital Services</span>
              </div>
              <h1
                className="mt-3 text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-white leading-[1.15]"
                style={{ textWrap: 'balance' }}
              >
                Intelligent business systems built for how Nigerian SMEs actually operate.
              </h1>
            </HeroFade>
            <HeroFade delayStep={1}>
              <p className="mt-4 text-base sm:text-lg text-slate-200 leading-relaxed">
                {siteSettings.aboutStory}
              </p>
              <p className="mt-4 inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#5BE07F]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#34D663]" aria-hidden="true" />
                <span>Your Business Needs More Than Software. It Needs the Right Systems.</span>
              </p>
            </HeroFade>
          </div>
          <ImageFade
            priority
            delayStep={1}
            className="lg:col-span-5 relative min-h-[280px] rounded-2xl overflow-hidden border border-white/15 bg-[#032245] shadow-2xl"
          >
            <SafeImage
              src="/images/service_finance_review_1796765481151.jpg"
              alt="Reviewing financial and operational controls"
              fill
              priority
              className="object-cover"
            />
          </ImageFade>
        </div>
      </section>

      <section className="ice-ambient py-16 lg:py-20 border-b border-slate-200">
        <StaggerGrid className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <StaggerItem className="flex">
            <div className="w-full glass-panel glass-interactive glass-spotlight rounded-2xl p-7">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-[#0CA42D]">
                  <Layers className="w-5 h-5" />
                </div>
                <span className="font-mono text-xs font-semibold text-[#0CA42D]">01 · OPERATIONS</span>
              </div>
              <h2 className="mt-4 text-xl font-bold text-[#042F5E]">Operations Before Technology</h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                We start by understanding how your sales, cash, inventory, and production actually flow—designing clean recordkeeping and approval controls before recommending or building any tool.
              </p>
            </div>
          </StaggerItem>

          <StaggerItem className="flex">
            <div className="w-full glass-panel glass-interactive glass-spotlight rounded-2xl p-7">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-[#0CA42D]">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <span className="font-mono text-xs font-semibold text-[#0CA42D]">02 · SYSTEMS &amp; SUPPORT</span>
              </div>
              <h2 className="mt-4 text-xl font-bold text-[#042F5E]">Customised Tech &amp; Staff Training</h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Combining practical business tools and AI-assisted development, we customise digital systems around your workflows, train staff in each role, and provide ongoing support.
              </p>
            </div>
          </StaggerItem>

          <StaggerItem className="flex">
            <div className="w-full glass-panel glass-interactive glass-spotlight rounded-2xl p-7">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-[#0CA42D]">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <span className="font-mono text-xs font-semibold text-[#0CA42D]">03 · ACCOUNTABILITY</span>
              </div>
              <h2 className="mt-4 text-xl font-bold text-[#042F5E]">Clarity That Simplifies Growth</h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                When records stay organised and staff routines hold steady, business owners gain dependable numbers, stronger operational accountability, and room to grow sustainably.
              </p>
            </div>
          </StaggerItem>
        </StaggerGrid>
      </section>

      <section className="ice-ambient ice-ambient-flip py-14 lg:py-18 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <RevealSection className="lg:col-span-6">
            <h2 className="text-2xl font-bold text-[#042F5E]">Operating Principles</h2>
            <ul className="mt-5 space-y-3 text-sm text-slate-700">
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#0CA42D] shrink-0 mt-0.5" />
                <span>Understand how each business operates before recommending software or designing digital systems.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#0CA42D] shrink-0 mt-0.5" />
                <span>Use AI-assisted development and practical technology to customise solutions around real client workflows, transaction volume, and budget.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#0CA42D] shrink-0 mt-0.5" />
                <span>Keep financial records, physical stock counts, and operational accountability connected rather than trapped in disconnected tools.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#0CA42D] shrink-0 mt-0.5" />
                <span>Support implementation with practical staff training, ongoing reviews, and strict protection of every client’s records.</span>
              </li>
            </ul>
          </RevealSection>

          <RevealSection delay={0.12} className="lg:col-span-6 glass-subtle rounded-2xl p-6 lg:p-8">
            <h2 className="text-xl font-bold text-[#042F5E]">Founder-Led in Lagos</h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Catherine Eziamaka Igboanugo leads ICE Digital Services. Her evidence base is operations and records work, business analysis, and product and project management—applied to practical systems for Nigerian SMEs. Scope and fee for every engagement are confirmed after discovery; no standard prices are published.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                prefetch={false}
                href="/consultation"
                className="btn-shine btn-glow btn-lift inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-b from-[#10B534] to-[#0A9628] hover:from-[#0CA42D] hover:to-[#098924] text-white text-sm font-semibold"
              >
                <span>Book a Consultation</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                prefetch={false}
                href="/services"
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg border border-slate-300 bg-white text-[#042F5E] text-sm font-semibold hover:bg-slate-50 transition-all duration-200 hover:-translate-y-0.5"
              >
                Explore Services
              </Link>
            </div>
          </RevealSection>
        </div>
      </section>

      <section className="ice-ambient py-14 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeaderReveal>
            <h2 className="ice-seq-title text-2xl font-bold text-[#042F5E]">Delivery Methodology</h2>
          </SectionHeaderReveal>
          <StaggerGrid className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {PROCESS_STEPS.map((step) => (
              <StaggerItem key={step.step} className="flex">
                <div className="w-full glass-panel glass-interactive glass-spotlight rounded-2xl p-5">
                  <span className="font-mono text-xs font-semibold text-[#0CA42D] tabular-nums">{step.step}</span>
                  <h3 className="mt-1.5 text-base font-bold text-[#042F5E]">{step.title}</h3>
                  <p className="mt-2 text-xs text-slate-600 leading-relaxed">{step.detail}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>
    </div>
  );
}
