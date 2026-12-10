import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] bg-white flex items-center justify-center px-4 py-16">
      <div className="max-w-lg w-full glass-panel rounded-2xl p-8 sm:p-10 text-center">
        <div className="w-16 h-16 mx-auto rounded-xl bg-white border border-slate-200 p-2 flex items-center justify-center">
          <Image
            src="/images/ice-logo.png"
            alt="ICE Digital Services"
            width={48}
            height={48}
            className="w-full h-full aspect-square object-contain"
          />
        </div>
        <p className="mt-5 font-mono text-xs font-semibold text-[#0CA42D] tracking-wider uppercase">
          404 · Page Not Found
        </p>
        <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-[#042F5E]">
          We couldn’t find that page.
        </h1>
        <p className="mt-3 text-sm text-slate-600 leading-relaxed">
          The link may have moved or is no longer active. Use one of the verified destinations below to continue.
        </p>

        <div className="mt-7 grid grid-cols-2 gap-3 text-sm font-semibold">
          <Link
            href="/"
            className="px-4 py-2.5 rounded-lg bg-[#042F5E] text-white hover:bg-[#032245] transition-colors"
          >
            Home
          </Link>
          <Link
            href="/services"
            className="px-4 py-2.5 rounded-lg bg-white border border-slate-300 text-[#042F5E] hover:bg-slate-50 transition-colors"
          >
            Services
          </Link>
          <Link
            href="/blog"
            className="px-4 py-2.5 rounded-lg bg-white border border-slate-300 text-[#042F5E] hover:bg-slate-50 transition-colors"
          >
            Resources & Blog
          </Link>
          <Link
            href="/contact"
            className="px-4 py-2.5 rounded-lg bg-white border border-slate-300 text-[#042F5E] hover:bg-slate-50 transition-colors"
          >
            Contact
          </Link>
        </div>

        <Link
          href="/consultation"
          className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0CA42D] hover:underline"
        >
          <span>Book a Consultation</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
