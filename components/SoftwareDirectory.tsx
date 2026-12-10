'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, AlertTriangle } from 'lucide-react';
import { SoftwareSeed } from '@/lib/content';
import { HeroFade, RevealSection, StaggerGrid, StaggerItem } from './MotionPrimitives';

export function SoftwareDirectory({ initialListings }: { initialListings: SoftwareSeed[] }) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = ['All', ...Array.from(new Set(initialListings.map((l) => l.category).filter(Boolean)))];
  const filtered =
    selectedCategory === 'All'
      ? initialListings
      : initialListings.filter((l) => l.category === selectedCategory);

  return (
    <div className="bg-white">
      <section className="ice-aurora relative overflow-hidden bg-[#042F5E] text-white border-b border-[#032245] py-14 lg:py-18">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <HeroFade delayStep={0}>
            <div className="glass-chip-dark inline-flex items-center gap-2.5 pl-3 pr-4 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold tracking-[0.18em] text-[#5BE07F] uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-[#34D663] shadow-[0_0_8px_rgba(52,214,99,0.9)]" />
              <span>Solutions &amp; Software Guidance</span>
            </div>
            <h1
              className="mt-3 text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-white max-w-3xl leading-[1.15]"
              style={{ textWrap: 'balance' }}
            >
              Objective software guides, comparisons, and implementation fit.
            </h1>
          </HeroFade>
          <HeroFade delayStep={1}>
            <p className="mt-4 text-base sm:text-lg text-slate-200 max-w-2xl leading-relaxed">
              Every tool has clear strengths and trade-offs. We help Nigerian SMEs choose and configure systems that match their real budget, internet reliability, and staff skills.
            </p>
          </HeroFade>

          <HeroFade delayStep={2} className="mt-8 flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all duration-200 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#0CA42D] text-white shadow-sm'
                    : 'bg-white/10 border border-white/20 text-slate-100 hover:bg-white/20'
                }`}
              >
                {cat}
              </button>
            ))}
          </HeroFade>
        </div>
      </section>

      <section className="ice-ambient py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {filtered.length === 0 ? (
            <RevealSection className="glass-panel rounded-2xl p-10 text-center">
              <p className="text-base font-semibold text-[#042F5E]">
                No published software evaluations available right now
              </p>
              <p className="mt-1 text-sm text-slate-600">
                Request a consultation for objective software guidance tailored to your business workflow.
              </p>
              <Link
                prefetch={false}
                href="/consultation"
                className="btn-shine btn-glow btn-lift mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-b from-[#10B534] to-[#0A9628] hover:from-[#0CA42D] hover:to-[#098924] text-white text-sm font-semibold"
              >
                <span>Request Software Guidance</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </RevealSection>
          ) : (
            <StaggerGrid key={selectedCategory} className="space-y-6">
              {filtered.map((item) => (
                <StaggerItem key={item.id}>
                  <div className="glass-panel glass-interactive glass-spotlight rounded-2xl p-6 lg:p-8 space-y-5">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                    <div>
                      <p className="text-xs font-semibold text-[#0CA42D]">{item.category}</p>
                      <h2 className="mt-1 text-xl font-bold text-[#042F5E]">{item.name}</h2>
                    </div>
                    <Link
                      prefetch={false}
                      href={`/consultation?service=${encodeURIComponent('Business Software Setup & Implementation')}`}
                      className="btn-shine btn-glow btn-lift inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-b from-[#10B534] to-[#0A9628] hover:from-[#0CA42D] hover:to-[#098924] text-white text-xs font-semibold whitespace-nowrap shrink-0 self-start"
                    >
                      <span>Assess Fit for My Business</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>

                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">{item.summary}</p>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div className="rounded-lg bg-[#F3F6F9] p-4">
                      <p className="font-semibold text-[#042F5E] mb-1.5">Best Suited For</p>
                      <p className="text-slate-600 leading-relaxed">{item.bestFor || 'Growing SME teams seeking structured controls.'}</p>
                    </div>

                    <div className="rounded-lg bg-[#F3F6F9] p-4">
                      <p className="font-semibold text-[#042F5E] mb-1.5 flex items-center gap-1.5">
                        <Check className="w-4 h-4 text-[#0CA42D]" />
                        <span>Strengths</span>
                      </p>
                      <p className="text-slate-600 leading-relaxed">{item.strengths}</p>
                    </div>

                    <div className="rounded-lg bg-[#F3F6F9] p-4">
                      <p className="font-semibold text-[#042F5E] mb-1.5 flex items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4 text-amber-600" />
                        <span>Known Limitations</span>
                      </p>
                      <p className="text-slate-600 leading-relaxed">{item.limitations}</p>
                    </div>
                  </div>

                  {item.pricingNote && (
                    <p className="text-xs text-slate-500">
                      <span className="font-semibold text-[#042F5E]">Pricing & Licensing Note:</span>{' '}
                      {item.pricingNote}
                    </p>
                  )}
                  </div>
                </StaggerItem>
              ))}
            </StaggerGrid>
          )}
        </div>
      </section>
    </div>
  );
}
