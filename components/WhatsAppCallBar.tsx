'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { Phone, MessageSquare, Mail, Calendar } from 'lucide-react';
import { formatTelUrl, formatWhatsAppUrl } from '@/lib/site-settings';
import { trackConversionEvent } from '@/lib/analytics';
import { useFirebase } from './FirebaseProvider';
import { parsePageCopy } from '@/lib/page-copy';

interface WhatsAppCallBarProps {
  prefillMessage?: string;
  /** `dark` renders a frosted-navy variant for use on navy / aurora backgrounds. */
  tone?: 'light' | 'dark';
}

const TONES = {
  light: {
    panel: 'glass-panel',
    heading: 'text-[#042F5E]',
    secondaryBtn:
      'border border-[#042F5E]/10 bg-white/70 hover:bg-white hover:border-[#042F5E]/25 text-[#042F5E]',
    pending: 'border border-[#042F5E]/10 bg-white/60 text-slate-600',
    pendingLabel: 'text-[#042F5E]',
    calendarBtn:
      'bg-gradient-to-b from-[#0A3D78] to-[#042F5E] hover:to-[#032245] text-white shadow-[0_10px_24px_-12px_rgba(4,47,94,0.7)]',
  },
  dark: {
    panel: 'glass-panel-dark',
    heading: 'text-white',
    secondaryBtn:
      'border border-white/15 bg-white/[0.06] hover:bg-white/[0.14] hover:border-white/25 text-white',
    pending: 'border border-white/12 bg-white/[0.05] text-slate-300',
    pendingLabel: 'text-white',
    calendarBtn:
      'border border-white/15 bg-white/[0.06] hover:bg-white/[0.14] hover:border-white/25 text-white',
  },
} as const;

export function WhatsAppCallBar({
  prefillMessage,
  tone = 'light',
}: WhatsAppCallBarProps) {
  const pathname = usePathname();
  const { siteSettings } = useFirebase();
  const t = TONES[tone];

  const waUrl = formatWhatsAppUrl(siteSettings.whatsappNumber, prefillMessage ?? parsePageCopy(siteSettings.pageCopyJson).consultation.whatsappPrefill);
  const telUrl = formatTelUrl(siteSettings.businessPhone);

  const rowBase =
    'btn-lift flex items-center w-full px-4 py-3 rounded-xl font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0CA42D]';

  return (
    <div className={`${t.panel} rounded-2xl p-6 space-y-4`}>
      <h3 className={`text-base font-bold ${t.heading}`}>Direct Contact Channels</h3>
      <div className="space-y-3 text-sm">
        {waUrl ? (
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackConversionEvent('whatsapp_click', pathname || '/', 'Direct WhatsApp')}
            className={`${rowBase} btn-shine btn-glow justify-between bg-gradient-to-b from-[#10B534] to-[#0A9628] hover:from-[#0CA42D] hover:to-[#098924] text-white font-semibold`}
          >
            <span className="flex items-center gap-2.5">
              <MessageSquare className="w-4 h-4" />
              <span>Chat on WhatsApp</span>
            </span>
            <span className="text-xs opacity-90">Prefilled Message</span>
          </a>
        ) : (
          <div className={`rounded-xl px-4 py-3 text-xs ${t.pending}`}>
            <span className={`font-semibold ${t.pendingLabel}`}>WhatsApp Number:</span> Pending verification in Admin Contact Settings.
          </div>
        )}

        {telUrl ? (
          <a
            href={telUrl}
            onClick={() => trackConversionEvent('phone_click', pathname || '/', 'Direct Phone')}
            className={`${rowBase} justify-between ${t.secondaryBtn}`}
          >
            <span className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-[#0CA42D]" />
              <span>Call ICE Digital Services</span>
            </span>
            <span className="font-mono text-xs tabular-nums">{siteSettings.businessPhone}</span>
          </a>
        ) : (
          <div className={`rounded-xl px-4 py-3 text-xs ${t.pending}`}>
            <span className={`font-semibold ${t.pendingLabel}`}>Telephone:</span> Pending verification in Admin Contact Settings.
          </div>
        )}

        {siteSettings.businessEmail ? (
          <a
            href={`mailto:${siteSettings.businessEmail}`}
            className={`${rowBase} gap-2.5 ${t.secondaryBtn}`}
          >
            <Mail className="w-4 h-4 text-[#0CA42D]" />
            <span>{siteSettings.businessEmail}</span>
          </a>
        ) : (
          <div className={`rounded-xl px-4 py-3 text-xs ${t.pending}`}>
            <span className={`font-semibold ${t.pendingLabel}`}>Email:</span> Pending verification in Admin Contact Settings.
          </div>
        )}

        {siteSettings.bookingCalendarUrl ? (
          <a
            href={siteSettings.bookingCalendarUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackConversionEvent('consultation_cta', pathname || '/', 'Google Calendar Booking')}
            className={`${rowBase} gap-2.5 ${t.calendarBtn}`}
          >
            <Calendar className="w-4 h-4 text-[#0CA42D]" />
            <span>Schedule via Google Calendar</span>
          </a>
        ) : null}
      </div>
    </div>
  );
}
