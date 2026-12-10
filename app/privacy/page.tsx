import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Privacy Notice',
  description: 'How ICE Digital Services collects, stores, and protects enquiry and client portal data.',
  alternates: { canonical: '/privacy' },
};

export default function PrivacyPage() {
  return (
    <div className="bg-white py-14">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="glass-subtle rounded-2xl p-5 text-xs text-slate-600">
          Notice: This plain-language privacy notice reflects the current application data flows and must be reviewed and approved by ICE Digital Services against applicable Nigerian data protection requirements (NDPA) before public launch.
        </div>

        <h1 className="text-3xl font-bold text-[#042F5E]">Privacy Notice</h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          ICE Digital Services respects the confidentiality of prospective and active business clients. This notice explains what information we collect through this website and client portal and how it is used.
        </p>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#042F5E]">1. Information We Collect</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            When you submit a consultation or contact form, we collect your name, business name, email address, phone/WhatsApp number, selected service interest, and the operational notes you share. When you sign into the Client Portal, we store your authenticated account identifier, name, email, and assigned client engagement records.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#042F5E]">2. How We Use Information</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Enquiry details are used solely to review your request, contact you about a consultation, and coordinate agreed services. Client Portal documents and reports are strictly isolated to the client account they are assigned to and authorised ICE staff supporting that engagement.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#042F5E]">3. Data Security & Access Control</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Private client records and uploaded documents are protected by server-verified authentication and database access rules so one client cannot view or download another client’s files. We do not sell client information to third parties.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#042F5E]">4. Contact & Requests</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            To request updates or deletion of your enquiry or account details, please reach out via our{' '}
            <Link href="/contact" className="text-[#0CA42D] font-semibold underline">
              Contact page
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
