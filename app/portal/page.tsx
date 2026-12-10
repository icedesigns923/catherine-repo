'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  FileText,
  Download,
  Calendar,
  LifeBuoy,
  User as UserIcon,
  LogOut,
  Lock,
  Loader2,
  Check,
  ArrowLeft,
  ExternalLink,
} from 'lucide-react';
import { db } from '@/lib/firebase';
import { handleFirestoreError, OperationType } from '@/lib/firestore-errors';
import { useFirebase } from '@/components/FirebaseProvider';

interface ClientOrg {
  id: string;
  userId: string;
  businessName: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  industry: string;
  assignedTeamMember: string;
  status: string;
}

export default function ClientPortalPage() {
  const { user, authReady, profileLoading, isStaff, signInWithGoogle, logOut } = useFirebase();
  const [activeTab, setActiveTab] = useState<'overview' | 'documents' | 'support' | 'appointments' | 'profile'>('overview');
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState('');

  const [loadingData, setLoadingData] = useState(true);
  const [clientOrg, setClientOrg] = useState<ClientOrg | null>(null);
  const [documents, setDocuments] = useState<Record<string, unknown>[]>([]);
  const [appointments, setAppointments] = useState<Record<string, unknown>[]>([]);
  const [supportRequests, setSupportRequests] = useState<Record<string, unknown>[]>([]);

  // Profile edit state
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [industry, setIndustry] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSaved, setProfileSaved] = useState('');

  // Support form state
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [priority, setPriority] = useState<'normal' | 'urgent'>('normal');
  const [submittingTicket, setSubmittingTicket] = useState(false);
  const [ticketNotice, setTicketNotice] = useState('');
  const [downloadError, setDownloadError] = useState('');

  const uid = user?.uid || '';

  const loadClientPortalData = useCallback(async () => {
    if (!authReady || !uid) return;
    setLoadingData(true);
    try {
      const [clientSnap, docSnap, apptSnap, supSnap] = await Promise.all([
        getDocs(query(collection(db, 'clients'), where('userId', '==', uid), limit(1))),
        getDocs(
          query(
            collection(db, 'client_documents'),
            where('clientUserId', '==', uid),
            where('visibility', '==', 'client_visible'),
            limit(50),
          ),
        ),
        getDocs(query(collection(db, 'appointments'), where('clientUserId', '==', uid), limit(30))),
        getDocs(query(collection(db, 'support_requests'), where('clientUserId', '==', uid), limit(50))),
      ]);

      if (!clientSnap.empty) {
        const d = clientSnap.docs[0];
        const data = d.data();
        const org: ClientOrg = {
          id: d.id,
          userId: String(data.userId || ''),
          businessName: String(data.businessName || ''),
          contactName: String(data.contactName || ''),
          contactEmail: String(data.contactEmail || ''),
          contactPhone: String(data.contactPhone || ''),
          industry: String(data.industry || ''),
          assignedTeamMember: String(data.assignedTeamMember || 'Assigned ICE Advisor'),
          status: String(data.status || 'active'),
        };
        setClientOrg(org);
        setContactName(org.contactName);
        setContactPhone(org.contactPhone);
        setIndustry(org.industry);
      } else {
        setClientOrg(null);
      }

      setDocuments(docSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setAppointments(apptSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setSupportRequests(supSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'clients');
    } finally {
      setLoadingData(false);
    }
  }, [authReady, uid]);

  useEffect(() => {
    if (!authReady || !uid) return;
    const timer = setTimeout(() => {
      loadClientPortalData();
    }, 0);
    return () => clearTimeout(timer);
  }, [authReady, uid, loadClientPortalData]);

  async function handleSignIn() {
    setAuthError('');
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in cancelled or failed.');
    } finally {
      setSigningIn(false);
    }
  }

  async function handleSecureDownload(docId: string, fileName: string) {
    if (!user) return;
    setDownloadError('');
    try {
      const idToken = await user.getIdToken();
      const res = await fetch(`/api/files?scope=client_documents&docId=${encodeURIComponent(docId)}`, {
        headers: { Authorization: `Bearer ${idToken}` },
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Access denied or file unavailable.');
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName || 'document';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setDownloadError(err instanceof Error ? err.message : 'Download failed.');
    }
  }

  async function handleProfileSave(e: React.FormEvent) {
    e.preventDefault();
    if (!clientOrg) return;
    setSavingProfile(true);
    setProfileSaved('');
    try {
      await updateDoc(doc(db, 'clients', clientOrg.id), {
        contactName: contactName.trim().slice(0, 120),
        contactPhone: contactPhone.trim().slice(0, 40),
        industry: industry.trim().slice(0, 100),
        updatedAt: serverTimestamp(),
      });
      setProfileSaved('Profile details updated.');
      await loadClientPortalData();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `clients/${clientOrg.id}`);
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleSubmitTicket(e: React.FormEvent) {
    e.preventDefault();
    if (!clientOrg || !user) return;
    setSubmittingTicket(true);
    setTicketNotice('');
    try {
      const reqId = `sup_${Date.now()}`;
      await setDoc(doc(db, 'support_requests', reqId), {
        clientId: clientOrg.id,
        clientUserId: user.uid,
        businessName: clientOrg.businessName,
        subject: subject.trim().slice(0, 200),
        message: message.trim().slice(0, 3000),
        priority,
        status: 'open',
        assignedTo: '',
        staffReply: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSubject('');
      setMessage('');
      setPriority('normal');
      setTicketNotice('Support request submitted to ICE Digital Services.');
      await loadClientPortalData();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'support_requests');
    } finally {
      setSubmittingTicket(false);
    }
  }

  if (!authReady || profileLoading) {
    return (
      <div className="min-h-screen bg-[#F3F6F9] flex items-center justify-center p-6">
        <div className="flex items-center gap-3 text-sm font-medium text-[#042F5E]">
          <Loader2 className="w-5 h-5 animate-spin text-[#0CA42D]" />
          <span>Loading client portal...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#F3F6F9] flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl border border-slate-200 bg-white p-8">
          <div className="flex items-center gap-3">
            <Image
              src="/images/ice-logo.png"
              alt="ICE Digital Services"
              width={48}
              height={48}
              className="w-12 h-12 aspect-square object-contain"
            />
            <div>
              <h1 className="text-lg font-bold text-[#042F5E]">Client Portal</h1>
              <p className="text-xs text-slate-500">Private Reports & Service Updates</p>
            </div>
          </div>

          <p className="mt-5 text-sm text-slate-600 leading-relaxed">
            Sign in securely with your approved Google account to view reports, financial summaries, appointments, and support requests assigned exclusively to your business.
          </p>

          {authError && (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
              {authError}
            </div>
          )}

          <button
            type="button"
            onClick={handleSignIn}
            disabled={signingIn}
            className="mt-6 w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#0CA42D] hover:bg-[#098924] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            {signingIn ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
            <span>{signingIn ? 'Signing in...' : 'Sign in with Google'}</span>
          </button>

          <p className="mt-4 text-xs text-slate-500 leading-relaxed">
            Need to recover or reset your Google account password?{' '}
            <a
              href="https://accounts.google.com/signin/recovery"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#042F5E] font-medium underline inline-flex items-center gap-0.5"
            >
              <span>Google Account Recovery</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </p>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <Link href="/" className="inline-flex items-center gap-1 hover:text-[#042F5E]">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Public Website</span>
            </Link>
            <Link href="/consultation" className="text-[#042F5E] font-medium hover:underline">
              Request Access
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col lg:flex-row">
      {/* Navy Sidebar */}
      <aside className="w-full lg:w-64 bg-[#042F5E] text-white shrink-0 flex flex-col justify-between">
        <div>
          <div className="px-5 py-5 border-b border-white/10 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-white p-1 shrink-0 flex items-center justify-center">
              <Image
                src="/images/ice-logo.png"
                alt="ICE Digital Services"
                width={36}
                height={36}
                className="w-full h-full aspect-square object-contain"
              />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-white truncate">Client Portal</p>
              <p className="text-[11px] text-slate-300 truncate">
                {clientOrg?.businessName || 'Private Workspace'}
              </p>
            </div>
          </div>

          <nav className="p-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-1">
            {[
              { id: 'overview', label: 'Portal Home', icon: UserIcon },
              { id: 'documents', label: 'Documents & Reports', icon: FileText },
              { id: 'support', label: 'Support Requests', icon: LifeBuoy },
              { id: 'appointments', label: 'Appointments', icon: Calendar },
              { id: 'profile', label: 'Business Profile', icon: UserIcon },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as typeof activeTab)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#0CA42D] text-white'
                      : 'text-slate-200 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-white/10 space-y-2 text-xs">
          <p className="text-slate-300 truncate">{user.email}</p>
          <div className="flex items-center justify-between gap-2 pt-1">
            <Link href="/" className="text-slate-200 hover:text-white">
              Public Site
            </Link>
            {isStaff && (
              <Link href="/admin" className="text-[#0CA42D] font-semibold hover:underline">
                Admin
              </Link>
            )}
            <button
              type="button"
              onClick={() => logOut()}
              className="inline-flex items-center gap-1 text-slate-200 hover:text-white cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 bg-white">
        <div className="border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <p className="text-xs font-medium text-slate-500">
            Client Portal /{' '}
            <span className="font-semibold text-[#042F5E] capitalize">{activeTab}</span>
          </p>
          <span className="text-xs text-slate-500">Isolated Client Data Access</span>
        </div>

        <div className="p-6 lg:p-8 max-w-5xl space-y-8">
          {loadingData ? (
            <div className="h-48 rounded-xl bg-[#F3F6F9] border border-slate-200 animate-pulse" />
          ) : !clientOrg ? (
            <div className="rounded-xl border border-slate-200 bg-[#F3F6F9] p-8 space-y-4">
              <h2 className="text-xl font-bold text-[#042F5E]">Account Awaiting Client Onboarding Link</h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                You are signed in securely as <span className="font-semibold text-[#042F5E]">{user.email}</span>, but your account has not yet been linked to an active ICE Digital Services client organisation.
              </p>
              <div className="rounded-lg border border-slate-200 bg-white p-4 text-xs space-y-1">
                <p className="text-slate-500">Share this verified User ID with your ICE advisor to link your portal:</p>
                <p className="font-mono font-semibold text-[#042F5E] select-all">{user.uid}</p>
              </div>
              <Link
                href="/consultation"
                className="inline-flex items-center px-5 py-2.5 rounded-lg bg-[#0CA42D] text-white text-sm font-semibold hover:bg-[#098924]"
              >
                Book Onboarding Consultation
              </Link>
            </div>
          ) : (
            <>
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold text-[#042F5E]">
                      Welcome, {clientOrg.businessName}
                    </h2>
                    <p className="text-sm text-slate-600 mt-0.5">
                      Advisor: {clientOrg.assignedTeamMember || 'ICE Digital Services Team'} · Status:{' '}
                      <span className="font-semibold text-[#0CA42D] capitalize">{clientOrg.status}</span>
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <button
                      type="button"
                      onClick={() => setActiveTab('documents')}
                      className="text-left rounded-xl border border-slate-200 bg-[#F3F6F9] p-5 hover:border-[#042F5E]/40 cursor-pointer"
                    >
                      <p className="text-xs font-semibold text-slate-500">Assigned Documents</p>
                      <p className="mt-2 text-3xl font-bold font-mono tabular-nums text-[#042F5E]">
                        {documents.length}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('appointments')}
                      className="text-left rounded-xl border border-slate-200 bg-[#F3F6F9] p-5 hover:border-[#042F5E]/40 cursor-pointer"
                    >
                      <p className="text-xs font-semibold text-slate-500">Appointments</p>
                      <p className="mt-2 text-3xl font-bold font-mono tabular-nums text-[#042F5E]">
                        {appointments.length}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('support')}
                      className="text-left rounded-xl border border-slate-200 bg-[#F3F6F9] p-5 hover:border-[#042F5E]/40 cursor-pointer"
                    >
                      <p className="text-xs font-semibold text-slate-500">Support Requests</p>
                      <p className="mt-2 text-3xl font-bold font-mono tabular-nums text-[#042F5E]">
                        {supportRequests.length}
                      </p>
                    </button>
                  </div>
                </div>
              )}

              {activeTab === 'documents' && (
                <div className="space-y-4">
                  <h2 className="text-xl font-bold text-[#042F5E]">Assigned Documents & Reports</h2>
                  {downloadError && (
                    <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
                      {downloadError}
                    </div>
                  )}
                  {documents.length === 0 ? (
                    <div className="rounded-xl border border-slate-200 bg-[#F3F6F9] p-8 text-sm text-slate-600">
                      No reports or SOP documents have been published to your workspace yet.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {documents.map((docItem) => (
                        <div
                          key={String(docItem.id)}
                          className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div>
                            <p className="text-xs font-semibold text-[#0CA42D]">{String(docItem.category)}</p>
                            <h3 className="text-base font-bold text-[#042F5E] mt-0.5">
                              {String(docItem.title)}
                            </h3>
                            <p className="text-xs text-slate-600 mt-1">{String(docItem.description || '')}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              handleSecureDownload(String(docItem.id), String(docItem.fileName || 'report'))
                            }
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#042F5E] hover:bg-[#032245] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <Download className="w-4 h-4 text-[#0CA42D]" />
                            <span>Download File</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'support' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <form
                    onSubmit={handleSubmitTicket}
                    className="lg:col-span-5 rounded-xl border border-slate-200 bg-[#F3F6F9] p-6 space-y-4"
                  >
                    <h2 className="text-lg font-bold text-[#042F5E]">Submit Support Request</h2>
                    {ticketNotice && (
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#0CA42D]">
                        <Check className="w-4 h-4" />
                        <span>{ticketNotice}</span>
                      </div>
                    )}
                    <input
                      required
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Subject (e.g. POS Settlement Discrepancy)"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    />
                    <select
                      value={priority}
                      onChange={(e) => setPriority(e.target.value as 'normal' | 'urgent')}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    >
                      <option value="normal">Normal Priority</option>
                      <option value="urgent">Urgent Operational Issue</option>
                    </select>
                    <textarea
                      required
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Describe what you need help with..."
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    />
                    <button
                      type="submit"
                      disabled={submittingTicket}
                      className="w-full px-4 py-2.5 rounded-lg bg-[#0CA42D] hover:bg-[#098924] text-white text-sm font-semibold cursor-pointer"
                    >
                      {submittingTicket ? 'Submitting...' : 'Send Support Request'}
                    </button>
                  </form>

                  <div className="lg:col-span-7 space-y-3">
                    <h2 className="text-lg font-bold text-[#042F5E]">Your Requests</h2>
                    {supportRequests.length === 0 ? (
                      <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
                        No support requests submitted yet.
                      </div>
                    ) : (
                      supportRequests.map((sr) => (
                        <div key={String(sr.id)} className="rounded-xl border border-slate-200 bg-white p-5 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-sm font-bold text-[#042F5E]">{String(sr.subject)}</h3>
                            <span className="font-mono text-xs uppercase font-semibold text-[#0CA42D]">
                              {String(sr.status)}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600">{String(sr.message)}</p>
                          {sr.staffReply ? (
                            <div className="mt-2 rounded-lg bg-[#F3F6F9] p-3 text-xs text-[#042F5E]">
                              <span className="font-semibold">ICE Advisor Response:</span>{' '}
                              {String(sr.staffReply)}
                            </div>
                          ) : null}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'appointments' && (
                <div className="space-y-4">
                  <h2 className="text-xl font-bold text-[#042F5E]">Scheduled Appointments</h2>
                  {appointments.length === 0 ? (
                    <div className="rounded-xl border border-slate-200 bg-[#F3F6F9] p-8 text-sm text-slate-600">
                      No appointments scheduled yet.
                    </div>
                  ) : (
                    appointments.map((a) => (
                      <div key={String(a.id)} className="rounded-xl border border-slate-200 bg-[#F3F6F9] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <p className="text-sm font-bold text-[#042F5E]">{String(a.topic)}</p>
                          <p className="text-xs text-slate-600 font-mono tabular-nums mt-1">
                            {String(a.scheduledAt)} · Status: {String(a.status)}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          {a.meetingLink ? (
                            <a
                              href={String(a.meetingLink)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-4 py-2 rounded-lg bg-[#0CA42D] text-white text-xs font-semibold"
                            >
                              Join Session
                            </a>
                          ) : null}
                          {(a.status === 'requested' || a.status === 'confirmed') && (
                            <button
                              type="button"
                              onClick={async () => {
                                await updateDoc(doc(db, 'appointments', String(a.id)), {
                                  status: 'cancelled',
                                  updatedAt: serverTimestamp(),
                                });
                                await loadClientPortalData();
                              }}
                              className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'profile' && (
                <form onSubmit={handleProfileSave} className="max-w-lg rounded-xl border border-slate-200 bg-[#F3F6F9] p-6 space-y-4">
                  <h2 className="text-lg font-bold text-[#042F5E]">Permitted Business Profile Details</h2>
                  <p className="text-xs text-slate-600">
                    Organisation: <span className="font-semibold text-[#042F5E]">{clientOrg.businessName}</span>
                  </p>
                  {profileSaved && (
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0CA42D]">
                      <Check className="w-4 h-4" />
                      <span>{profileSaved}</span>
                    </div>
                  )}
                  <div>
                    <label className="block text-xs font-semibold text-[#042F5E] mb-1">Primary Contact Name</label>
                    <input
                      required
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#042F5E] mb-1">Contact Phone</label>
                    <input
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#042F5E] mb-1">Industry / Sector</label>
                    <input
                      value={industry}
                      onChange={(e) => setIndustry(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="px-5 py-2.5 rounded-lg bg-[#0CA42D] text-white text-sm font-semibold cursor-pointer"
                  >
                    {savingProfile ? 'Saving...' : 'Save Profile'}
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
