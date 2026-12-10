'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { CheckCircle2, AlertCircle, Loader2, ArrowRight } from 'lucide-react';
import { db } from '@/lib/firebase';
import { trackConversionEvent } from '@/lib/analytics';
import { useFirebase } from './FirebaseProvider';

interface ConsultationFormProps {
  defaultService?: string;
  showPreferredDate?: boolean;
  sourceLabel?: string;
  submitLabel?: string;
}

export function ConsultationForm({
  defaultService = '',
  showPreferredDate = true,
  sourceLabel,
  submitLabel = 'Submit Consultation Request',
}: ConsultationFormProps) {
  const pathname = usePathname();
  const { publishedServices } = useFirebase();
  const [name, setName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [serviceInterest, setServiceInterest] = useState(
    defaultService || publishedServices[0]?.title || 'Bookkeeping & Financial Management',
  );
  const [preferredDate, setPreferredDate] = useState('');
  const [message, setMessage] = useState('');
  const [consentGiven, setConsentGiven] = useState(false);
  const [companyWebsiteHoneypot, setCompanyWebsiteHoneypot] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [submittedRef, setSubmittedRef] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage('');

    if (!consentGiven) {
      setErrorMessage('Please confirm the privacy consent notice before submitting.');
      return;
    }

    setSubmitting(true);
    const effectiveSource = sourceLabel || pathname || '/consultation';

    try {
      const apiRes = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          businessName,
          email,
          phone,
          serviceInterest,
          preferredDate,
          message,
          source: effectiveSource,
          consentGiven,
          website: companyWebsiteHoneypot,
        }),
      });

      const apiData = await apiRes.json();
      if (!apiRes.ok) {
        setErrorMessage(apiData.error || 'Please check your details and try again.');
        setSubmitting(false);
        return;
      }

      const sanitized = apiData.sanitized;
      const docRef = await addDoc(collection(db, 'enquiries'), {
        name: sanitized.name,
        businessName: sanitized.businessName,
        email: sanitized.email,
        phone: sanitized.phone,
        serviceInterest: sanitized.serviceInterest,
        message: sanitized.message,
        source: sanitized.source,
        preferredDate: sanitized.preferredDate || '',
        status: 'new',
        assignedTo: '',
        internalNotes: '',
        consentGiven: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await trackConversionEvent('form_submit', pathname || '/', sanitized.serviceInterest);

      setSubmittedRef(docRef.id);
      setName('');
      setBusinessName('');
      setEmail('');
      setPhone('');
      setPreferredDate('');
      setMessage('');
      setConsentGiven(false);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Unable to save your enquiry right now. Please try again shortly.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (submittedRef) {
    return (
      <div
        role="status"
        className="rounded-xl border border-[#0CA42D]/30 bg-[#F3F6F9] p-8"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-6 h-6 text-[#0CA42D] shrink-0 mt-0.5" />
          <div>
            <h3 className="text-lg font-bold text-[#042F5E]">
              Request Received
            </h3>
            <p className="mt-2 text-sm text-slate-700 leading-relaxed">
              Thank you. Your consultation request has been logged securely in our enquiry system
              (Reference: <span className="font-mono text-xs tabular-nums">{submittedRef}</span>).
              A member of the ICE Digital Services team will review your business context and follow up.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setSubmittedRef('')}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium text-[#042F5E] hover:bg-slate-50 transition-colors"
              >
                Submit Another Request
              </button>
              <Link
                href="/checklist"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#042F5E] text-white text-sm font-medium hover:bg-[#032245] transition-colors"
              >
                <span>Open SME Records Checklist</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {/* Honeypot anti-spam field */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="company-website-hp">Company Website</label>
        <input
          id="company-website-hp"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={companyWebsiteHoneypot}
          onChange={(e) => setCompanyWebsiteHoneypot(e.target.value)}
        />
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="enq-name" className="block text-sm font-medium text-[#042F5E] mb-1.5">
            Your Full Name <span className="text-red-600">*</span>
          </label>
          <input
            id="enq-name"
            type="text"
            required
            maxLength={120}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Adebayo Ogunleye"
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#042F5E] placeholder:text-slate-400 focus:border-[#042F5E] focus:outline-none focus:ring-2 focus:ring-[#042F5E]/15"
          />
        </div>

        <div>
          <label htmlFor="enq-business" className="block text-sm font-medium text-[#042F5E] mb-1.5">
            Business Name <span className="text-red-600">*</span>
          </label>
          <input
            id="enq-business"
            type="text"
            required
            maxLength={160}
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            placeholder="e.g. FreshPress Beverage Ltd"
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#042F5E] placeholder:text-slate-400 focus:border-[#042F5E] focus:outline-none focus:ring-2 focus:ring-[#042F5E]/15"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="enq-email" className="block text-sm font-medium text-[#042F5E] mb-1.5">
            Email Address <span className="text-red-600">*</span>
          </label>
          <input
            id="enq-email"
            type="email"
            required
            maxLength={180}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@yourbusiness.com"
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#042F5E] placeholder:text-slate-400 focus:border-[#042F5E] focus:outline-none focus:ring-2 focus:ring-[#042F5E]/15"
          />
        </div>

        <div>
          <label htmlFor="enq-phone" className="block text-sm font-medium text-[#042F5E] mb-1.5">
            Phone / WhatsApp Number <span className="text-red-600">*</span>
          </label>
          <input
            id="enq-phone"
            type="tel"
            required
            maxLength={40}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="e.g. +234 800 000 0000"
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#042F5E] placeholder:text-slate-400 focus:border-[#042F5E] focus:outline-none focus:ring-2 focus:ring-[#042F5E]/15"
          />
        </div>
      </div>

      <div className={`grid grid-cols-1 ${showPreferredDate ? 'sm:grid-cols-2' : ''} gap-4`}>
        <div>
          <label htmlFor="enq-service" className="block text-sm font-medium text-[#042F5E] mb-1.5">
            Primary Area Needed <span className="text-red-600">*</span>
          </label>
          <select
            id="enq-service"
            value={serviceInterest}
            onChange={(e) => setServiceInterest(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#042F5E] focus:border-[#042F5E] focus:outline-none focus:ring-2 focus:ring-[#042F5E]/15"
          >
            {publishedServices.map((svc) => (
              <option key={svc.slug} value={svc.title}>
                {svc.title}
              </option>
            ))}
            <option value="Full Business Systems Assessment">Full Business Systems Assessment</option>
            <option value="Software Evaluation & Advice">Software Evaluation & Advice</option>
          </select>
        </div>

        {showPreferredDate && (
          <div>
            <label htmlFor="enq-date" className="block text-sm font-medium text-[#042F5E] mb-1.5">
              Preferred Day / Time Window
            </label>
            <input
              id="enq-date"
              type="text"
              maxLength={80}
              value={preferredDate}
              onChange={(e) => setPreferredDate(e.target.value)}
              placeholder="e.g. Tuesday 10am–12pm WAT"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#042F5E] placeholder:text-slate-400 focus:border-[#042F5E] focus:outline-none focus:ring-2 focus:ring-[#042F5E]/15"
            />
          </div>
        )}
      </div>

      <div>
        <label htmlFor="enq-message" className="block text-sm font-medium text-[#042F5E] mb-1.5">
          Tell Us About Your Operations & Current Challenges <span className="text-red-600">*</span>
        </label>
        <textarea
          id="enq-message"
          rows={4}
          required
          maxLength={3000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Describe your business type (e.g. juice production, retail, restaurant), team size, and what feels hardest to control right now."
          className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#042F5E] placeholder:text-slate-400 focus:border-[#042F5E] focus:outline-none focus:ring-2 focus:ring-[#042F5E]/15"
        />
      </div>

      <div className="flex items-start gap-2.5">
        <input
          id="enq-consent"
          type="checkbox"
          checked={consentGiven}
          onChange={(e) => setConsentGiven(e.target.checked)}
          className="mt-1 h-4 w-4 rounded border-slate-300 text-[#0CA42D] focus:ring-[#0CA42D]"
        />
        <label htmlFor="enq-consent" className="text-xs text-slate-600 leading-relaxed">
          I agree that ICE Digital Services may store and use these details to respond to my business enquiry in line with the{' '}
          <Link href="/privacy" className="text-[#042F5E] font-medium underline">
            Privacy Notice
          </Link>
          .
        </label>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="btn-shine btn-glow btn-lift w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-gradient-to-b from-[#10B534] to-[#0A9628] hover:from-[#0CA42D] hover:to-[#098924] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
      >
        {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
        <span>{submitting ? 'Submitting Request...' : submitLabel}</span>
      </button>
    </form>
  );
}
