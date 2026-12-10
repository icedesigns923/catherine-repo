'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Download, Printer, CheckSquare, Square, ArrowRight } from 'lucide-react';
import { SME_CHECKLIST_SECTIONS } from '@/lib/content';
import { trackConversionEvent } from '@/lib/analytics';
import { HeroFade, RevealSection } from '@/components/MotionPrimitives';

export default function ChecklistPage() {
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const [privacyAcknowledged, setPrivacyAcknowledged] = useState(true);

  const totalItems = SME_CHECKLIST_SECTIONS.reduce((sum, s) => sum + s.items.length, 0);
  const completedCount = Object.values(checkedItems).filter(Boolean).length;

  function toggleItem(key: string) {
    setCheckedItems((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function handleDownloadTxt() {
    if (!privacyAcknowledged) return;
    trackConversionEvent('checklist_download', '/checklist', 'Download SME Checklist TXT');

    const lines: string[] = [
      'ICE DIGITAL SERVICES | SYSTEMS | SUPPORT | GROWTH',
      'NIGERIAN SME BUSINESS RECORDS & CONTROL CHECKLIST (20-POINT SELF-AUDIT)',
      '========================================================================',
      '',
    ];
    SME_CHECKLIST_SECTIONS.forEach((section) => {
      lines.push(section.title);
      section.items.forEach((item, idx) => {
        const key = `${section.title}-${idx}`;
        const mark = checkedItems[key] ? '[x]' : '[ ]';
        lines.push(`  ${mark} ${item}`);
      });
      lines.push('');
    });
    lines.push('Need help implementing these controls? Book a consultation at /consultation.');

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ICE-Nigerian-SME-Business-Records-Checklist.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="bg-white">
      <section className="ice-aurora relative overflow-hidden bg-[#042F5E] text-white border-b border-[#032245] py-14">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <HeroFade delayStep={0}>
            <div className="glass-chip-dark inline-flex items-center gap-2.5 pl-3 pr-4 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold tracking-[0.18em] text-[#5BE07F] uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-[#34D663] shadow-[0_0_8px_rgba(52,214,99,0.9)]" />
              <span>Lead Resource · Self-Audit Tool</span>
            </div>
            <h1 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Nigerian SME Business Records Checklist
            </h1>
          </HeroFade>
          <HeroFade delayStep={1}>
            <p className="mt-3 text-base text-slate-200 max-w-2xl leading-relaxed">
              Use this 20-point operational checklist to spot gaps across daily POS reconciliations, physical stock counts, food/beverage production costing, and staff approvals.
            </p>
          </HeroFade>

          <HeroFade delayStep={2} className="mt-6 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={handleDownloadTxt}
              disabled={!privacyAcknowledged}
              className="btn-shine btn-glow btn-lift inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-b from-[#10B534] to-[#0A9628] hover:from-[#0CA42D] hover:to-[#098924] disabled:opacity-50 text-white text-sm font-semibold cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download Checklist (.txt)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                trackConversionEvent('checklist_download', '/checklist', 'Print SME Checklist');
                window.print();
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-white/30 bg-white/10 hover:bg-white text-white hover:text-[#042F5E] text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save as PDF</span>
            </button>

            <span className="text-xs font-mono font-semibold text-slate-200 tabular-nums">
              {completedCount} / {totalItems} checked
            </span>
          </HeroFade>

          <div className="mt-4 flex items-start gap-2">
            <input
              id="checklist-privacy"
              type="checkbox"
              checked={privacyAcknowledged}
              onChange={(e) => setPrivacyAcknowledged(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-white/40 text-[#0CA42D]"
            />
            <label htmlFor="checklist-privacy" className="text-xs text-slate-300">
              I acknowledge the{' '}
              <Link href="/privacy" className="text-white font-medium underline">
                Privacy Notice
              </Link>{' '}
              (your checklist ticks stay locally in your browser unless you submit a consultation request).
            </label>
          </div>
        </div>
      </section>

      <section className="ice-ambient py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {SME_CHECKLIST_SECTIONS.map((section, sectionIdx) => (
            <RevealSection key={section.title} delay={sectionIdx * 0.04} className="glass-panel rounded-2xl p-6">
              <h2 className="text-lg font-bold text-[#042F5E]">{section.title}</h2>
              <div className="mt-4 space-y-3">
                {section.items.map((item, idx) => {
                  const key = `${section.title}-${idx}`;
                  const checked = Boolean(checkedItems[key]);
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => toggleItem(key)}
                      className="w-full text-left flex items-start gap-3 p-3 rounded-lg hover:bg-[#F3F6F9] transition-colors duration-200 cursor-pointer"
                    >
                      {checked ? (
                        <CheckSquare className="w-5 h-5 text-[#0CA42D] shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                      )}
                      <span className={`text-sm leading-relaxed transition-colors duration-200 ${checked ? 'text-slate-500 line-through' : 'text-slate-700'}`}>
                        {item}
                      </span>
                    </button>
                  );
                })}
              </div>
            </RevealSection>
          ))}

          <RevealSection className="ice-aurora rounded-2xl border border-white/10 bg-[#042F5E] text-white p-8 shadow-[0_30px_60px_-30px_rgba(4,47,94,0.6)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <h2 className="text-xl font-bold text-white">Found gaps on this checklist?</h2>
              <p className="mt-1 text-sm text-slate-300">
                Book a consultation and we will help you put clean daily controls in place.
              </p>
            </div>
            <Link
              href="/consultation"
              className="btn-shine btn-glow btn-lift inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-gradient-to-b from-[#10B534] to-[#0A9628] hover:from-[#0CA42D] hover:to-[#098924] text-white text-sm font-semibold whitespace-nowrap shrink-0"
            >
              <span>Book a Consultation</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </RevealSection>
        </div>
      </section>
    </div>
  );
}
