'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MessageCircle } from 'lucide-react';
import { formatWhatsAppUrl } from '@/lib/site-settings';
import { trackConversionEvent } from '@/lib/analytics';
import { useFirebase } from './FirebaseProvider';

export function FloatingWhatsAppButton() {
  const pathname = usePathname();
  const { siteSettings } = useFirebase();

  const isDashboardRoute = pathname?.startsWith('/admin') || pathname?.startsWith('/portal');
  if (isDashboardRoute) {
    return null;
  }

  const waUrl = formatWhatsAppUrl(
    siteSettings.whatsappNumber,
    'Hello ICE Digital Services, I would like to discuss business systems support for my SME.',
  );

  const buttonClasses =
    'ice-fab-enter ice-pulse group fixed bottom-5 right-4 sm:bottom-6 sm:right-6 z-40 inline-flex items-center justify-center w-12 h-12 sm:w-auto sm:h-12 sm:px-4 sm:gap-2 rounded-full bg-gradient-to-b from-[#0BA02C] to-[#077A1F] hover:from-[#098924] hover:to-[#066A1B] text-white ring-1 ring-white/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_14px_32px_-10px_rgba(9,137,36,0.75),0_0_0_4px_rgba(255,255,255,0.55)] transition-[scale,background-color,box-shadow] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:scale-[1.06] active:scale-[0.95] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#042F5E]';

  if (waUrl) {
    return (
      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with ICE Digital Services on WhatsApp"
        title="Chat on WhatsApp"
        onClick={() => trackConversionEvent('whatsapp_click', pathname || '/', 'Floating WhatsApp')}
        className={buttonClasses}
      >
        <MessageCircle className="relative w-6 h-6 sm:w-5 sm:h-5 shrink-0 transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:-rotate-12" aria-hidden="true" />
        <span className="relative hidden sm:inline text-sm font-semibold whitespace-nowrap">WhatsApp</span>
      </a>
    );
  }

  return (
    <Link
      prefetch={false}
      href="/contact"
      aria-label="Contact ICE Digital Services on WhatsApp or direct enquiry"
      title="Chat / Contact ICE Digital Services"
      onClick={() =>
        trackConversionEvent('whatsapp_click', pathname || '/', 'Floating WhatsApp Contact')
      }
      className={buttonClasses}
    >
      <MessageCircle className="relative w-6 h-6 sm:w-5 sm:h-5 shrink-0 transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:-rotate-12" aria-hidden="true" />
      <span className="relative hidden sm:inline text-sm font-semibold whitespace-nowrap">WhatsApp</span>
    </Link>
  );
}
