'use client';

import React, { useEffect, useState } from 'react';
import {
  collection,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
  type QueryConstraint,
} from 'firebase/firestore';
import { Database, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { db } from '@/lib/firebase';
import {
  CATEGORIES_SEED,
  POSTS_SEED,
  SERVICES_DATA,
  SOFTWARE_SEED,
} from '@/lib/content';
import { DEFAULT_SITE_SETTINGS } from '@/lib/site-settings';
import { recordAuditLog } from '@/lib/audit';
import { useFirebase } from '../FirebaseProvider';

interface DashboardCounts {
  enquiriesNew: number;
  enquiriesTotal: number;
  clientsActive: number;
  postsPublished: number;
  appointmentsUpcoming: number;
  supportOpen: number;
  conversionEvents: number;
}

export function AdminOverview({ onNavigate }: { onNavigate: (tab: string) => void }) {
  const { user, refreshPublicCatalog } = useFirebase();
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [seedMessage, setSeedMessage] = useState('');
  const [seedError, setSeedError] = useState('');
  const [loadError, setLoadError] = useState('');
  const [counts, setCounts] = useState<DashboardCounts>({
    enquiriesNew: 0,
    enquiriesTotal: 0,
    clientsActive: 0,
    postsPublished: 0,
    appointmentsUpcoming: 0,
    supportOpen: 0,
    conversionEvents: 0,
  });
  const [recentEnquiries, setRecentEnquiries] = useState<
    { id: string; name: string; businessName: string; serviceInterest: string; status: string }[]
  >([]);

  async function fetchSummary() {
    setLoading(true);
    setLoadError('');
    try {
      const count = async (name: string, ...constraints: QueryConstraint[]) => {
        const snap = await getCountFromServer(query(collection(db, name), ...constraints));
        return snap.data().count;
      };
      const [
        enqSnap,
        enquiriesNew,
        enquiriesTotal,
        clientsTotal,
        clientsArchived,
        postsPublished,
        apptsRequested,
        apptsConfirmed,
        supportTotal,
        supportResolved,
        conversionEvents,
      ] = await Promise.all([
        getDocs(query(collection(db, 'enquiries'), orderBy('createdAt', 'desc'), limit(5))),
        count('enquiries', where('status', '==', 'new')),
        count('enquiries'),
        count('clients'),
        count('clients', where('status', '==', 'archived')),
        count('posts', where('status', '==', 'published')),
        count('appointments', where('status', '==', 'requested')),
        count('appointments', where('status', '==', 'confirmed')),
        count('support_requests'),
        count('support_requests', where('status', '==', 'resolved')),
        count('analytics_events'),
      ]);

      setRecentEnquiries(
        enqSnap.docs.map((d) => {
          const e = d.data();
          return {
            id: d.id,
            name: String(e.name || ''),
            businessName: String(e.businessName || ''),
            serviceInterest: String(e.serviceInterest || ''),
            status: String(e.status || 'new'),
          };
        }),
      );

      setCounts({
        enquiriesNew,
        enquiriesTotal,
        clientsActive: clientsTotal - clientsArchived,
        postsPublished,
        appointmentsUpcoming: apptsRequested + apptsConfirmed,
        supportOpen: supportTotal - supportResolved,
        conversionEvents,
      });
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to load dashboard summary.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchSummary();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  async function handleSeedMissingCatalog() {
    if (!user) return;
    setSeeding(true);
    setSeedMessage('');
    setSeedError('');
    let addedCount = 0;
    try {
      for (const cat of CATEGORIES_SEED) {
        const ref = doc(db, 'categories', cat.id);
        const snap = await getDoc(ref);
        if (!snap.exists()) {
          await setDoc(ref, {
            name: cat.name,
            slug: cat.slug,
            description: cat.description,
            displayOrder: cat.displayOrder,
            updatedAt: serverTimestamp(),
          });
          addedCount += 1;
        }
      }

      for (let i = 0; i < SERVICES_DATA.length; i++) {
        const s = SERVICES_DATA[i];
        const ref = doc(db, 'services', s.id);
        const snap = await getDoc(ref);
        if (!snap.exists()) {
          await setDoc(ref, {
            title: s.title,
            slug: s.slug,
            summary: s.summary,
            description: s.description,
            ctaLabel: s.ctaLabel,
            imageUrl: s.imageUrl,
            displayOrder: i + 1,
            status: 'published',
            updatedAt: serverTimestamp(),
          });
          addedCount += 1;
        }
      }

      for (const sw of SOFTWARE_SEED) {
        const ref = doc(db, 'software_listings', sw.id);
        const snap = await getDoc(ref);
        if (!snap.exists()) {
          await setDoc(ref, {
            name: sw.name,
            slug: sw.slug,
            category: sw.category,
            summary: sw.summary,
            bestFor: sw.bestFor,
            strengths: sw.strengths,
            limitations: sw.limitations,
            pricingNote: sw.pricingNote,
            status: 'published',
            displayOrder: sw.displayOrder,
            updatedAt: serverTimestamp(),
          });
          addedCount += 1;
        }
      }

      for (const p of POSTS_SEED) {
        const ref = doc(db, 'posts', p.id);
        const snap = await getDoc(ref);
        if (!snap.exists()) {
          await setDoc(ref, {
            title: p.title,
            slug: p.slug,
            excerpt: p.excerpt,
            body: p.body,
            categoryId: p.categoryId,
            categoryName: p.categoryName,
            authorName: p.authorName,
            authorId: user.uid,
            featuredImage: p.featuredImage,
            featuredImageAlt: p.featuredImageAlt,
            seoTitle: p.seoTitle,
            metaDescription: p.metaDescription,
            canonicalUrl: `/blog/${p.slug}`,
            relatedServiceSlug: p.relatedServiceSlug,
            status: 'published',
            publishedAt: p.publishedAt,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          addedCount += 1;
        }
      }

      const settingsRef = doc(db, 'site_settings', 'public');
      const settingsSnap = await getDoc(settingsRef);
      if (!settingsSnap.exists()) {
        await setDoc(settingsRef, {
          ...DEFAULT_SITE_SETTINGS,
          updatedBy: user.uid,
          updatedAt: serverTimestamp(),
        });
        addedCount += 1;
      }

      if (addedCount > 0) {
        await recordAuditLog({
          actorId: user.uid,
          actorEmail: user.email || '',
          action: 'sync_missing_catalog',
          entityType: 'site_settings',
          entityId: 'public',
          summary: `Added ${addedCount} missing default catalog document(s) without overwriting existing records.`,
        });
      }

      await refreshPublicCatalog();
      await fetchSummary();
      setSeedMessage(
        addedCount > 0
          ? `Added ${addedCount} missing default record(s). Existing Firestore edits were preserved.`
          : 'All default services, posts, categories, software guides, and site settings already exist in Firestore. No existing edits were overwritten.',
      );
    } catch (err) {
      setSeedError(err instanceof Error ? err.message : 'Unable to sync missing catalog defaults.');
    } finally {
      setSeeding(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 rounded-xl bg-[#F3F6F9] border border-slate-200 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const statCards = [
    { label: 'New Enquiries', value: counts.enquiriesNew, sub: `${counts.enquiriesTotal} total`, tab: 'enquiries' },
    { label: 'Active Clients', value: counts.clientsActive, sub: 'Portal organisations', tab: 'clients' },
    { label: 'Open Support Tickets', value: counts.supportOpen, sub: 'Awaiting resolution', tab: 'clients' },
    { label: 'Upcoming Appointments', value: counts.appointmentsUpcoming, sub: 'Confirmed / requested', tab: 'appointments' },
    { label: 'Published Articles', value: counts.postsPublished, sub: 'Live in Firestore', tab: 'posts' },
    { label: 'Conversion Events', value: counts.conversionEvents, sub: 'Tracked CTA clicks & forms', tab: 'enquiries' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#042F5E]">Operations Overview</h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Live summary of incoming leads, client accounts, content, and appointments.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSeedMissingCatalog}
          disabled={seeding}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-[#F3F6F9] text-xs font-semibold text-[#042F5E] transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
        >
          {seeding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Database className="w-4 h-4 text-[#0CA42D]" />}
          <span>{seeding ? 'Checking Defaults...' : 'Sync Missing Defaults to Firestore'}</span>
        </button>
      </div>

      {loadError && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{loadError}</span>
        </div>
      )}

      {seedMessage && (
        <div className="flex items-center gap-2 rounded-lg border border-[#0CA42D]/30 bg-[#F3F6F9] px-4 py-3 text-xs font-medium text-[#042F5E]">
          <CheckCircle2 className="w-4 h-4 text-[#0CA42D] shrink-0" />
          <span>{seedMessage}</span>
        </div>
      )}

      {seedError && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{seedError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map((card) => (
          <button
            key={card.label}
            type="button"
            onClick={() => onNavigate(card.tab)}
            className="text-left rounded-xl border border-slate-200 bg-[#F3F6F9] p-5 hover:border-[#042F5E]/40 transition-colors cursor-pointer"
          >
            <p className="text-xs font-semibold text-slate-500">{card.label}</p>
            <p className="mt-2 text-3xl font-bold text-[#042F5E] font-mono tabular-nums">
              {card.value}
            </p>
            <p className="mt-1 text-xs text-slate-600">{card.sub}</p>
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-base font-bold text-[#042F5E]">Recent Enquiries</h3>
          <button
            type="button"
            onClick={() => onNavigate('enquiries')}
            className="text-xs font-semibold text-[#0CA42D] hover:underline cursor-pointer"
          >
            Open Enquiry Inbox
          </button>
        </div>
        {recentEnquiries.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-600">
            No enquiries submitted yet. Submissions from Consultation and Contact forms appear here immediately.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F3F6F9] text-xs font-semibold text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3">Contact</th>
                  <th className="px-6 py-3">Business</th>
                  <th className="px-6 py-3">Service Interest</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentEnquiries.map((e) => (
                  <tr key={e.id} className="hover:bg-[#F3F6F9]/50">
                    <td className="px-6 py-3 font-medium text-[#042F5E]">{e.name}</td>
                    <td className="px-6 py-3 text-slate-600">{e.businessName}</td>
                    <td className="px-6 py-3 text-slate-600">{e.serviceInterest}</td>
                    <td className="px-6 py-3 font-mono text-xs uppercase text-[#0CA42D] font-semibold">
                      {e.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
