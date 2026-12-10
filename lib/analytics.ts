'use client';

import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';

export type AnalyticsEventType =
  | 'form_submit'
  | 'whatsapp_click'
  | 'phone_click'
  | 'consultation_cta'
  | 'checklist_download';

export async function trackConversionEvent(
  eventType: AnalyticsEventType,
  pagePath: string,
  label: string,
) {
  try {
    if (typeof window !== 'undefined') {
      const w = window as unknown as { gtag?: (...args: unknown[]) => void };
      if (typeof w.gtag === 'function') {
        w.gtag('event', eventType, {
          event_category: 'conversion',
          event_label: label,
          page_path: pagePath,
        });
      }
    }
    await addDoc(collection(db, 'analytics_events'), {
      eventType,
      pagePath: pagePath.slice(0, 200) || '/',
      label: label.slice(0, 120),
      createdAt: serverTimestamp(),
    });
  } catch {
    // Non-blocking telemetry: never disrupt primary user workflow
  }
}
