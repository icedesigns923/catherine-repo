import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'Plain-language website and client portal terms for ICE Digital Services.',
  alternates: { canonical: '/terms' },
};

export default function TermsPage() {
  return (
    <div className="bg-white py-14">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="glass-subtle rounded-2xl p-5 text-xs text-slate-600">
          Notice: These plain-language terms should be reviewed and customised alongside ICE Digital Services’ signed client engagement agreements before public launch.
        </div>

        <h1 className="text-3xl font-bold text-[#042F5E]">Terms of Service</h1>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#042F5E]">1. Informational Content & Scope</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Articles, software comparisons, and checklists published on this site provide general operational guidance for SMEs and do not constitute formal statutory audit, tax, or legal advice. Paid implementation scope, timelines, and fees are governed by written client engagement proposals.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#042F5E]">2. Client Portal Use</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Client Portal access is granted strictly to authorised representatives of active or onboarding client businesses. Users must keep their Google account credentials secure and notify ICE immediately of any suspected unauthorised access.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[#042F5E]">3. Operational Outcomes</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            ICE Digital Services designs practical systems, templates, and training programs; sustained operational results depend on consistent daily execution and management oversight by the client team.
          </p>
        </section>

        <p className="text-sm text-slate-600">
          Questions? Visit our{' '}
          <Link href="/contact" className="text-[#0CA42D] font-semibold underline">
            Contact page
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
