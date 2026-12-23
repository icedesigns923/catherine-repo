'use client';

import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  startAfter,
  updateDoc,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { Loader2, Search, Check } from 'lucide-react';
import { db } from '@/lib/firebase';
import { handleFirestoreError, OperationType } from '@/lib/firestore-errors';
import { recordAuditLog } from '@/lib/audit';
import { useFirebase } from '../FirebaseProvider';

interface EnquiryRecord {
  id: string;
  name: string;
  businessName: string;
  email: string;
  phone: string;
  serviceInterest: string;
  message: string;
  source: string;
  preferredDate: string;
  status: 'new' | 'contacted' | 'scheduled' | 'qualified' | 'closed';
  assignedTo: string;
  internalNotes: string;
}

const PAGE_SIZE = 50;

function toEnquiryRecord(d: QueryDocumentSnapshot): EnquiryRecord {
  const data = d.data();
  return {
    id: d.id,
    name: String(data.name || ''),
    businessName: String(data.businessName || ''),
    email: String(data.email || ''),
    phone: String(data.phone || ''),
    serviceInterest: String(data.serviceInterest || ''),
    message: String(data.message || ''),
    source: String(data.source || ''),
    preferredDate: String(data.preferredDate || ''),
    status: (data.status || 'new') as EnquiryRecord['status'],
    assignedTo: String(data.assignedTo || ''),
    internalNotes: String(data.internalNotes || ''),
  };
}

export function AdminEnquiries() {
  const { user } = useFirebase();
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const cursorRef = useRef<QueryDocumentSnapshot | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<EnquiryRecord | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');

  const loadEnquiries = useCallback(async () => {
    try {
      const q = query(collection(db, 'enquiries'), orderBy('createdAt', 'desc'), limit(PAGE_SIZE));
      const snap = await getDocs(q);
      cursorRef.current = snap.docs[snap.docs.length - 1] ?? null;
      setHasMore(snap.docs.length === PAGE_SIZE);
      setEnquiries(snap.docs.map(toEnquiryRecord));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'enquiries');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadMoreEnquiries = useCallback(async () => {
    if (!cursorRef.current || loadingMore) return;
    setLoadingMore(true);
    try {
      const q = query(
        collection(db, 'enquiries'),
        orderBy('createdAt', 'desc'),
        startAfter(cursorRef.current),
        limit(PAGE_SIZE),
      );
      const snap = await getDocs(q);
      cursorRef.current = snap.docs[snap.docs.length - 1] ?? cursorRef.current;
      setHasMore(snap.docs.length === PAGE_SIZE);
      setEnquiries((prev) => [...prev, ...snap.docs.map(toEnquiryRecord)]);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'enquiries');
    } finally {
      setLoadingMore(false);
    }
  }, [loadingMore]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadEnquiries();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadEnquiries]);

  async function handleUpdateEnquiry(e: React.FormEvent) {
    e.preventDefault();
    if (!selected || !user) return;
    setSaving(true);
    setSavedNotice('');
    try {
      await updateDoc(doc(db, 'enquiries', selected.id), {
        status: selected.status,
        assignedTo: selected.assignedTo.slice(0, 120),
        internalNotes: selected.internalNotes.slice(0, 2000),
        updatedAt: serverTimestamp(),
      });

      await recordAuditLog({
        actorId: user.uid,
        actorEmail: user.email || '',
        action: 'update_enquiry',
        entityType: 'enquiries',
        entityId: selected.id,
        summary: `Updated enquiry for ${selected.businessName} to status ${selected.status}`,
      });

      setEnquiries((prev) => prev.map((item) => (item.id === selected.id ? selected : item)));
      setSavedNotice('Enquiry updated.');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `enquiries/${selected.id}`);
    } finally {
      setSaving(false);
    }
  }

  const filtered = enquiries.filter((item) => {
    const matchesStatus = filterStatus === 'all' || item.status === filterStatus;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.businessName.toLowerCase().includes(q) ||
      item.email.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#042F5E]">Enquiry Inbox</h2>
        <p className="text-sm text-slate-600 mt-0.5">
          Triage consultation requests, assign staff owners, and track lead qualification.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
        <div className="relative max-w-sm w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by contact, business, or email..."
            className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm text-[#042F5E]"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {['all', 'new', 'contacted', 'scheduled', 'qualified', 'closed'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                filterStatus === st
                  ? 'bg-[#042F5E] text-white'
                  : 'bg-[#F3F6F9] text-[#042F5E] hover:bg-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-sm text-slate-500">Loading enquiries...</div>
          ) : filtered.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-600">
              No enquiries match this filter.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filtered.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelected(item);
                    setSavedNotice('');
                  }}
                  className={`w-full text-left p-4 hover:bg-[#F3F6F9] transition-colors cursor-pointer ${
                    selected?.id === item.id ? 'bg-[#F3F6F9]' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-[#042F5E]">
                      {item.businessName} · <span className="font-normal text-slate-600">{item.name}</span>
                    </p>
                    <span className="font-mono text-xs uppercase font-semibold text-[#0CA42D]">
                      {item.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    {item.serviceInterest} · Source: {item.source}
                  </p>
                </button>
              ))}
            </div>
          )}
          {hasMore && (
            <div className="border-t border-slate-100 p-3 text-center">
              <button
                type="button"
                onClick={() => void loadMoreEnquiries()}
                disabled={loadingMore}
                className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-[#042F5E] hover:bg-[#F3F6F9] cursor-pointer disabled:opacity-60"
              >
                {loadingMore ? 'Loading...' : `Load more enquiries (showing ${enquiries.length})`}
              </button>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-[#F3F6F9] p-6">
          {!selected ? (
            <p className="text-sm text-slate-600">
              Select an enquiry from the list to inspect full details, assign ownership, and update status.
            </p>
          ) : (
            <form onSubmit={handleUpdateEnquiry} className="space-y-4">
              <div>
                <h3 className="text-lg font-bold text-[#042F5E]">{selected.businessName}</h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  {selected.name} · {selected.email} · {selected.phone}
                </p>
              </div>

              <div className="rounded-lg border border-slate-200 bg-white p-3.5 text-xs text-slate-700 space-y-1.5">
                <p>
                  <span className="font-semibold text-[#042F5E]">Service:</span> {selected.serviceInterest}
                </p>
                <p>
                  <span className="font-semibold text-[#042F5E]">Preferred Slot:</span>{' '}
                  {selected.preferredDate || 'Not specified'}
                </p>
                <p>
                  <span className="font-semibold text-[#042F5E]">Source:</span> {selected.source}
                </p>
                <p className="pt-1 border-t border-slate-100 whitespace-pre-wrap">{selected.message}</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#042F5E] mb-1">Status</label>
                <select
                  value={selected.status}
                  onChange={(e) =>
                    setSelected({ ...selected, status: e.target.value as EnquiryRecord['status'] })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#042F5E]"
                >
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="scheduled">Scheduled</option>
                  <option value="qualified">Qualified</option>
                  <option value="closed">Closed</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#042F5E] mb-1">Assigned Team Member</label>
                <input
                  type="text"
                  maxLength={120}
                  value={selected.assignedTo}
                  onChange={(e) => setSelected({ ...selected, assignedTo: e.target.value })}
                  placeholder="e.g. Consultant Name"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#042F5E]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#042F5E] mb-1">Internal Notes</label>
                <textarea
                  rows={3}
                  maxLength={2000}
                  value={selected.internalNotes}
                  onChange={(e) => setSelected({ ...selected, internalNotes: e.target.value })}
                  placeholder="Call outcome, next step, or qualification notes..."
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#042F5E]"
                />
              </div>

              {savedNotice && (
                <p className="text-xs font-semibold text-[#0CA42D] flex items-center gap-1.5">
                  <Check className="w-4 h-4" />
                  <span>{savedNotice}</span>
                </p>
              )}

              <button
                type="submit"
                disabled={saving}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0CA42D] hover:bg-[#098924] text-white text-sm font-semibold cursor-pointer"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Save Enquiry Updates</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
