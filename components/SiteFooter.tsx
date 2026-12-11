'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Phone, Mail, MessageSquare, ArrowUpRight, ArrowRight } from 'lucide-react';
import { formatTelUrl, formatWhatsAppUrl } from '@/lib/site-settings';
import { trackConversionEvent } from '@/lib/analytics';
import { useFirebase } from './FirebaseProvider';
import { RevealSection } from './MotionPrimitives';

export function SiteFooter() {
  const pathname = usePathname();
  const { siteSettings, publishedServices } = useFirebase();

  const isDashboardRoute = pathname?.startsWith('/admin') || pathname?.startsWith('/portal');
  if (isDashboardRoute) {
    return null;
  }

  const telUrl = formatTelUrl(siteSettings.businessPhone);
  const waUrl = formatWhatsAppUrl(
    siteSettings.whatsappNumber,
    'Hello ICE Digital Services, I would like to discuss business systems support for my SME.',
  );

  return (
    <footer className="ice-aurora bg-[#042F5E] text-white border-t border-white/10">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#34D663]/50 to-transparent"
      />
      <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/15">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-white p-1.5 shrink-0 flex items-center justify-center shadow-[0_0_0_4px_rgba(255,255,255,0.06),0_12px_30px_-10px_rgba(12,164,45,0.55)]">
                <Image
                  src="/images/ice-logo.png"
                  alt="ICE Digital Services Logo"
                  width={44}
                  height={44}
                  className="w-full h-full aspect-square object-contain"
                />
              </div>
              <div>
                <p className="font-[family-name:var(--font-plus-jakarta)] font-bold text-lg text-white tracking-tight">
                  ICE Digital Services
                </p>
                <p className="text-[11px] font-semibold text-[#0CA42D] tracking-[0.16em] uppercase">
                  SYSTEMS | SUPPORT | GROWTH
                </p>
              </div>
            </div>
            <p className="mt-5 text-sm text-slate-300 leading-relaxed max-w-sm">
              ICE Digital Services helps small and medium-sized businesses design, implement and manage customised digital systems that organise records, strengthen accountability and simplify business management.
            </p>
            <div className="mt-6 space-y-2.5 text-sm">
              {telUrl ? (
                <a
                  href={telUrl}
                  onClick={() => trackConversionEvent('phone_click', pathname || '/', 'Footer Phone')}
                  className="group flex items-center gap-3 text-slate-200 hover:text-white transition-colors"
                >
                  <span className="glass-chip-dark inline-flex items-center justify-center w-8 h-8 rounded-lg shrink-0 transition-colors duration-300 group-hover:bg-[#0CA42D]/25 group-hover:border-[#34D663]/40">
                    <Phone className="w-4 h-4 text-[#34D663]" />
                  </span>
                  <span className="tabular-nums">{siteSettings.businessPhone}</span>
                </a>
              ) : null}
              {waUrl ? (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackConversionEvent('whatsapp_click', pathname || '/', 'Footer WhatsApp')}
                  className="group flex items-center gap-3 text-slate-200 hover:text-white transition-colors"
                >
                  <span className="glass-chip-dark inline-flex items-center justify-center w-8 h-8 rounded-lg shrink-0 transition-colors duration-300 group-hover:bg-[#0CA42D]/25 group-hover:border-[#34D663]/40">
                    <MessageSquare className="w-4 h-4 text-[#34D663]" />
                  </span>
                  <span>WhatsApp Business Desk</span>
                </a>
              ) : null}
              {siteSettings.businessEmail ? (
                <a
                  href={`mailto:${siteSettings.businessEmail}`}
                  className="group flex items-center gap-3 text-slate-200 hover:text-white transition-colors"
                >
                  <span className="glass-chip-dark inline-flex items-center justify-center w-8 h-8 rounded-lg shrink-0 transition-colors duration-300 group-hover:bg-[#0CA42D]/25 group-hover:border-[#34D663]/40">
                    <Mail className="w-4 h-4 text-[#34D663]" />
                  </span>
                  <span>{siteSettings.businessEmail}</span>
                </a>
              ) : null}
              {!telUrl && !waUrl && !siteSettings.businessEmail && (
                <Link
                  prefetch={false}
                  href="/consultation"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0CA42D] hover:underline"
                >
                  <span>Request a callback via Consultation Form</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              )}
              {siteSettings.officeLocation ? (
                <p className="text-xs text-slate-300/90 pt-1">{siteSettings.officeLocation}</p>
              ) : null}
            </div>
          </div>

          {/* Services Column */}
          <div className="lg:col-span-3">
            <h2 className="flex items-center gap-2 text-xs font-semibold tracking-[0.16em] text-white/90 uppercase mb-5">
              <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#34D663] shadow-[0_0_8px_rgba(52,214,99,0.9)]" />
              Core Services
            </h2>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>
                <Link prefetch={false} href="/services" className="link-underline hover:text-white">
                  All Services Overview
                </Link>
              </li>
              {publishedServices.map((service) => (
                <li key={service.slug}>
                  <Link
                    prefetch={false}
                    href={`/services/${service.slug}`}
                    className="link-underline hover:text-white"
                  >
                    {service.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Explore & Solutions Column */}
          <div className="lg:col-span-2">
            <h2 className="flex items-center gap-2 text-xs font-semibold tracking-[0.16em] text-white/90 uppercase mb-5">
              <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#34D663] shadow-[0_0_8px_rgba(52,214,99,0.9)]" />
              Explore
            </h2>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>
                <Link prefetch={false} href="/" className="link-underline hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <Link prefetch={false} href="/about" className="link-underline hover:text-white">
                  About Us
                </Link>
              </li>
              <li>
                <Link prefetch={false} href="/software" className="link-underline hover:text-white">
                  Solutions
                </Link>
              </li>
              <li>
                <Link prefetch={false} href="/blog" className="link-underline hover:text-white">
                  Blog
                </Link>
              </li>
              <li>
                <Link prefetch={false} href="/checklist" className="link-underline hover:text-white">
                  SME Records Checklist
                </Link>
              </li>
              <li>
                <Link prefetch={false} href="/contact" className="link-underline hover:text-white">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Consultation & Governance Column */}
          <div className="lg:col-span-3">
            <h2 className="flex items-center gap-2 text-xs font-semibold tracking-[0.16em] text-white/90 uppercase mb-5">
              <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#34D663] shadow-[0_0_8px_rgba(52,214,99,0.9)]" />
              Start a Conversation
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed mb-4">
              Ready to bring daily structure to your finances, physical stock, and team routines?
            </p>
            <Link
              prefetch={false}
              href="/consultation"
              onClick={() => trackConversionEvent('consultation_cta', pathname || '/', 'Footer CTA')}
              className="btn-shine btn-glow btn-lift group inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-b from-[#10B534] to-[#0A9628] hover:from-[#0CA42D] hover:to-[#098924] text-white text-sm font-semibold"
            >
              <span>{siteSettings.primaryCtaLabel || 'Book a Consultation'}</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>

            <ul className="mt-6 space-y-2 text-xs text-slate-300">
              <li>
                <Link prefetch={false} href="/portal" className="link-underline hover:text-white">
                  Client Portal Sign In
                </Link>
              </li>
              <li>
                <Link prefetch={false} href="/admin" className="link-underline hover:text-white">
                  Staff & Admin Console
                </Link>
              </li>
              <li className="flex items-center gap-4 pt-1">
                <Link prefetch={false} href="/privacy" className="link-underline hover:text-white">
                  Privacy Notice
                </Link>
                <Link prefetch={false} href="/terms" className="link-underline hover:text-white">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-300">
          <p>© {new Date().getFullYear()} ICE Digital Services. All rights reserved.</p>
          <p>Intelligent Business Systems for Growing Businesses · Nigeria</p>
        </div>
      </RevealSection>
    </footer>
  );
}
