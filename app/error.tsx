'use client';

import React from 'react';
import Link from 'next/link';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-[70vh] bg-white flex items-center justify-center px-4 py-16">
      <div className="max-w-lg w-full glass-panel rounded-2xl p-8">
        <p className="font-mono text-xs font-semibold text-red-700 uppercase">Application Error</p>
        <h1 className="mt-2 text-2xl font-bold text-[#042F5E]">Something interrupted this view.</h1>
        <p className="mt-2 text-sm text-slate-600 leading-relaxed">
          {error.message || 'An unexpected error occurred while loading this page.'}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="px-4 py-2.5 rounded-lg bg-[#0CA42D] text-white text-sm font-semibold hover:bg-[#098924] transition-colors cursor-pointer"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-[#042F5E] text-sm font-semibold hover:bg-slate-50 transition-colors"
          >
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
}
