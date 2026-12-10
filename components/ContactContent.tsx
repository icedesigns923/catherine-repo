'use client';

import React from 'react';
import { MapPin } from 'lucide-react';
import { ConsultationForm } from './ConsultationForm';
import { WhatsAppCallBar } from './WhatsAppCallBar';
import { useFirebase } from './FirebaseProvider';
import { HeroFade, RevealSection } from './MotionPrimitives';

export function ContactContent() {
  const { siteSettings } = useFirebase();

  return (
    <div className="bg-white">
      <section className="ice-aurora relative overflow-hidden bg-[#042F5E] text-white border-b border-[#032245] py-14 lg:py-18">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <HeroFade delayStep={0}>
            <div className="glass-chip-dark inline-flex items-center gap-2.5 pl-3 pr-4 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold tracking-[0.18em] text-[#5BE07F] uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-[#34D663] shadow-[0_0_8px_rgba(52,214,99,0.9)]" />
              <span>Contact Us</span>
            </div>
            <h1 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Speak with the ICE Digital Services team.
            </h1>
          </HeroFade>
          <HeroFade delayStep={1}>
            <p className="mt-3 text-base sm:text-lg text-slate-200 max-w-2xl leading-relaxed">
              Have a question about our services, software implementation, or client onboarding? Send a message or reach us through our verified direct channels.
            </p>
          </HeroFade>
        </div>
      </section>

      <section className="ice-ambient py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <RevealSection className="lg:col-span-7 glass-panel rounded-2xl p-6 sm:p-8">
            <h2 className="text-xl font-bold text-[#042F5E] mb-1">Send an Enquiry</h2>
            <p className="text-xs text-slate-500 mb-6">
              Submissions are saved directly to our team inbox for prompt follow-up.
            </p>
            <ConsultationForm
              showPreferredDate={false}
              sourceLabel="/contact"
              submitLabel="Send Enquiry"
            />
          </RevealSection>

          <RevealSection delay={0.12} className="lg:col-span-5 space-y-6">
            <WhatsAppCallBar prefillMessage="Hello ICE Digital Services, I have an enquiry about your SME business systems services." />

            {siteSettings.officeLocation ? (
              <div className="glass-panel rounded-2xl p-6">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#0CA42D] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-bold text-[#042F5E]">Office Location</h3>
                    <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                      {siteSettings.officeLocation}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="glass-panel rounded-2xl p-6 text-xs text-slate-600">
                <p className="font-semibold text-[#042F5E]">Office Address</p>
                <p className="mt-1">
                  Office address will appear here once supplied and verified by ICE Digital Services in Admin Contact Settings.
                </p>
              </div>
            )}
          </RevealSection>
        </div>
      </section>
    </div>
  );
}
