import type { Metadata } from 'next';
import { ContactContent } from '@/components/ContactContent';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata: Metadata = {
  title: 'Contact ICE Digital Services',
  description:
    'Get in touch with ICE Digital Services via enquiry form, verified phone, WhatsApp, or email.',
  alternates: { canonical: '/contact' },
};

export default function ContactPage() {
  return <ContactContent />;
}
