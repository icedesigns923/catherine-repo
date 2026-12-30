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
  setDoc,
  startAfter,
  updateDoc,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { Upload, Loader2, Check, FileText } from 'lucide-react';
import { db } from '@/lib/firebase';
import { handleFirestoreError, OperationType } from '@/lib/firestore-errors';
import { recordAuditLog } from '@/lib/audit';
import { uploadClientDocument, deleteStoredFile } from '@/lib/storage-files';
import { describeClientError, stageError } from '@/lib/client-errors';
import { useFirebase } from '../FirebaseProvider';

const PAGE_SIZE = 50;
type ListKey = 'clients' | 'client_documents' | 'support_requests' | 'appointments';

export function AdminClientsDocs({ mode }: { mode: 'clients' | 'appointments' }) {
  const { user } = useFirebase();
  const [clients, setClients] = useState<Record<string, unknown>[]>([]);
  const [docsList, setDocsList] = useState<Record<string, unknown>[]>([]);
  const [supportList, setSupportList] = useState<Record<string, unknown>[]>([]);
  const [appointments, setAppointments] = useState<Record<string, unknown>[]>([]);
  const [saving, setSaving] = useState(false);
  const [hasMore, setHasMore] = useState<Record<ListKey, boolean>>({
    clients: false,
    client_documents: false,
    support_requests: false,
    appointments: false,
  });
  const [loadingMore, setLoadingMore] = useState<ListKey | null>(null);
  const cursorsRef = useRef<Record<ListKey, QueryDocumentSnapshot | null>>({
    clients: null,
    client_documents: null,
    support_requests: null,
    appointments: null,
  });
  const [notice, setNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [clientForm, setClientForm] = useState({
    userId: '',
    businessName: '',
    contactName: '',
    contactEmail: '',
    contactPhone: '',
    industry: 'Food & Beverage',
    assignedTeamMember: '',
    status: 'active',
  });

  const [docMeta, setDocMeta] = useState({
    clientId: '',
    title: '',
    description: '',
    category: 'Financial Report',
    visibility: 'client_visible',
  });

  const [apptForm, setApptForm] = useState({
    clientId: '',
    businessName: '',
    contactName: '',
    topic: '',
    scheduledAt: '',
    meetingLink: '',
    status: 'confirmed',
    notes: '',
  });

  const setters: Record<ListKey, React.Dispatch<React.SetStateAction<Record<string, unknown>[]>>> = {
    clients: setClients,
    client_documents: setDocsList,
    support_requests: setSupportList,
    appointments: setAppointments,
  };

  const loadAll = useCallback(async () => {
    try {
      const keys: ListKey[] = ['clients', 'client_documents', 'support_requests', 'appointments'];
      const snaps = await Promise.all(
        keys.map((key) =>
          getDocs(query(collection(db, key), orderBy('createdAt', 'desc'), limit(PAGE_SIZE))),
        ),
      );
      keys.forEach((key, i) => {
        const snap = snaps[i];
        cursorsRef.current[key] = snap.docs[snap.docs.length - 1] ?? null;
        setHasMore((prev) => ({ ...prev, [key]: snap.docs.length === PAGE_SIZE }));
        setters[key](snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'clients');
    }
    // setters are stable useState functions
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadMore = useCallback(
    async (key: ListKey) => {
      const cursor = cursorsRef.current[key];
      if (!cursor || loadingMore) return;
      setLoadingMore(key);
      try {
        const snap = await getDocs(
          query(
            collection(db, key),
            orderBy('createdAt', 'desc'),
            startAfter(cursor),
            limit(PAGE_SIZE),
          ),
        );
        cursorsRef.current[key] = snap.docs[snap.docs.length - 1] ?? cursor;
        setHasMore((prev) => ({ ...prev, [key]: snap.docs.length === PAGE_SIZE }));
        setters[key]((prev) => [
          ...prev,
          ...snap.docs.map((d) => ({ id: d.id, ...d.data() })),
        ]);
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, key);
      } finally {
        setLoadingMore(null);
      }
    },
    // setters are stable useState functions
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [loadingMore],
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadAll();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadAll]);

  function loadMoreButton(key: ListKey, label: string, shown: number) {
    if (!hasMore[key]) return null;
    return (
      <div className="pt-2 text-center">
        <button
          type="button"
          onClick={() => void loadMore(key)}
          disabled={loadingMore === key}
          className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-[#042F5E] hover:bg-[#F3F6F9] cursor-pointer disabled:opacity-60"
        >
          {loadingMore === key ? 'Loading...' : `Load more ${label} (showing ${shown})`}
        </button>
      </div>
    );
  }

  async function handleCreateClient(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setNotice('');
    setErrorMsg('');
    try {
      const clientId = `client_${Date.now()}`;
      await setDoc(doc(db, 'clients', clientId), {
        userId: clientForm.userId.trim(),
        businessName: clientForm.businessName.trim().slice(0, 160),
        contactName: clientForm.contactName.trim().slice(0, 120),
        contactEmail: clientForm.contactEmail.trim().slice(0, 180),
        contactPhone: clientForm.contactPhone.trim().slice(0, 40),
        industry: clientForm.industry.trim().slice(0, 100),
        assignedTeamMember: clientForm.assignedTeamMember.trim().slice(0, 120),
        status: clientForm.status,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await recordAuditLog({
        actorId: user.uid,
        actorEmail: user.email || '',
        action: 'create_client',
        entityType: 'clients',
        entityId: clientId,
        summary: `Created client ${clientForm.businessName}`,
      });
      setClientForm({
        userId: '',
        businessName: '',
        contactName: '',
        contactEmail: '',
        contactPhone: '',
        industry: 'Food & Beverage',
        assignedTeamMember: '',
        status: 'active',
      });
      setNotice('Client organisation created and isolated to assigned userId.');
      await loadAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to create client.');
    } finally {
      setSaving(false);
    }
  }

  async function handleClientDocUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !user || !docMeta.clientId) {
      setErrorMsg('Please select a target client before uploading.');
      return;
    }
    const targetClient = clients.find((c) => String(c.id) === docMeta.clientId);
    if (!targetClient) return;

    setSaving(true);
    setErrorMsg('');
    setNotice('');
    try {
      const docId = `cdoc_${Date.now()}`;
      const data = await uploadClientDocument(file, String(targetClient.userId), docId).catch((err) => { throw stageError('Storage upload failed', err); });
      try {
        await setDoc(doc(db, 'client_documents', docId), {
          clientId: String(targetClient.id),
          clientUserId: String(targetClient.userId),
          title: (docMeta.title || file.name).slice(0, 180),
          description: docMeta.description.slice(0, 1000),
          category: docMeta.category,
          fileName: data.fileName,
          mimeType: data.mimeType,
          sizeBytes: data.sizeBytes,
          storagePath: data.storagePath,
          downloadUrl: '',
          visibility: docMeta.visibility,
          uploadedBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        console.error('[client-doc-upload] Firestore record failed:', err);
        await deleteStoredFile(data.storagePath);
        throw stageError('File reached storage, but saving its client-document record in Firestore failed (stored file cleanup was attempted; check Firestore rules are published to the named database)', err);
      }

      await recordAuditLog({
        actorId: user.uid,
        actorEmail: user.email || '',
        action: 'upload_client_doc',
        entityType: 'client_documents',
        entityId: docId,
        summary: `Assigned document "${docMeta.title || file.name}" to ${String(targetClient.businessName)}`,
      });

      setDocMeta({ ...docMeta, title: '', description: '' });
      setNotice('Private client document uploaded and restricted strictly to that client.');
      await loadAll();
    } catch (err) {
      console.error('[client-doc-upload] failed:', err);
      setErrorMsg(describeClientError(err, 'Document upload failed for an unknown reason.'));
    } finally {
      setSaving(false);
      e.target.value = '';
    }
  }

  async function handleReplySupport(reqId: string, status: string, staffReply: string) {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'support_requests', reqId), {
        status,
        staffReply: staffReply.slice(0, 3000),
        assignedTo: user.email || '',
        updatedAt: serverTimestamp(),
      });
      await recordAuditLog({
        actorId: user.uid,
        actorEmail: user.email || '',
        action: 'update_support_request',
        entityType: 'support_requests',
        entityId: reqId,
        summary: `Updated support request ${reqId} to ${status}`,
      });
      setNotice('Support request updated.');
      await loadAll();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `support_requests/${reqId}`);
    }
  }

  async function handleCreateAppointment(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setNotice('');
    try {
      const targetClient = clients.find((c) => String(c.id) === apptForm.clientId);
      const apptId = `appt_${Date.now()}`;
      await setDoc(doc(db, 'appointments', apptId), {
        clientId: targetClient ? String(targetClient.id) : '',
        clientUserId: targetClient ? String(targetClient.userId) : '',
        enquiryId: '',
        businessName: targetClient ? String(targetClient.businessName) : apptForm.businessName,
        contactName: targetClient ? String(targetClient.contactName) : apptForm.contactName,
        topic: apptForm.topic.trim().slice(0, 200),
        scheduledAt: apptForm.scheduledAt.trim().slice(0, 80),
        meetingLink: apptForm.meetingLink.trim().slice(0, 500),
        status: apptForm.status,
        notes: apptForm.notes.trim().slice(0, 1500),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await recordAuditLog({
        actorId: user.uid,
        actorEmail: user.email || '',
        action: 'create_appointment',
        entityType: 'appointments',
        entityId: apptId,
        summary: `Scheduled appointment "${apptForm.topic}"`,
      });
      setApptForm({
        clientId: '',
        businessName: '',
        contactName: '',
        topic: '',
        scheduledAt: '',
        meetingLink: '',
        status: 'confirmed',
        notes: '',
      });
      setNotice('Appointment created.');
      await loadAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to create appointment.');
    } finally {
      setSaving(false);
    }
  }

  if (mode === 'appointments') {
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-[#042F5E]">Appointments</h2>
        {notice && (
          <div className="flex items-center gap-2 rounded-lg border border-[#0CA42D]/30 bg-[#F3F6F9] px-4 py-2.5 text-xs font-semibold text-[#042F5E]">
            <Check className="w-4 h-4 text-[#0CA42D]" />
            <span>{notice}</span>
          </div>
        )}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <h3 className="text-base font-bold text-[#042F5E]">Scheduled Sessions ({appointments.length})</h3>
            {appointments.length === 0 ? (
              <p className="text-sm text-slate-600">No appointments scheduled yet.</p>
            ) : (
              appointments.map((a) => (
                <div key={String(a.id)} className="rounded-lg border border-slate-200 bg-[#F3F6F9] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-[#042F5E]">
                      {String(a.businessName)} · {String(a.topic)}
                    </p>
                    <span className="font-mono text-xs uppercase font-semibold text-[#0CA42D]">
                      {String(a.status)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1 font-mono tabular-nums">{String(a.scheduledAt)}</p>
                  <div className="mt-2 flex gap-2">
                    {['confirmed', 'completed', 'cancelled'].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={async () => {
                          await updateDoc(doc(db, 'appointments', String(a.id)), {
                            status: st,
                            updatedAt: serverTimestamp(),
                          });
                          await loadAll();
                        }}
                        className="px-2.5 py-1 rounded border border-slate-300 bg-white text-[11px] font-semibold text-[#042F5E] hover:bg-slate-50 capitalize cursor-pointer"
                      >
                        Mark {st}
                      </button>
                    ))}
                  </div>
                </div>
              ))
            )}
            {loadMoreButton('appointments', 'appointments', appointments.length)}
          </div>

          <form onSubmit={handleCreateAppointment} className="lg:col-span-5 rounded-xl border border-slate-200 bg-[#F3F6F9] p-6 space-y-3">
            <h3 className="text-base font-bold text-[#042F5E]">Schedule Client Appointment</h3>
            <select
              value={apptForm.clientId}
              onChange={(e) => setApptForm({ ...apptForm, clientId: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="">Select Client Organisation (optional)</option>
              {clients.map((c) => (
                <option key={String(c.id)} value={String(c.id)}>
                  {String(c.businessName)}
                </option>
              ))}
            </select>
            {!apptForm.clientId && (
              <>
                <input
                  required
                  value={apptForm.businessName}
                  onChange={(e) => setApptForm({ ...apptForm, businessName: e.target.value })}
                  placeholder="Business Name"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
                <input
                  required
                  value={apptForm.contactName}
                  onChange={(e) => setApptForm({ ...apptForm, contactName: e.target.value })}
                  placeholder="Contact Name"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </>
            )}
            <input
              required
              value={apptForm.topic}
              onChange={(e) => setApptForm({ ...apptForm, topic: e.target.value })}
              placeholder="Session Topic (e.g. Monthly Stock Reconciliation)"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <input
              required
              value={apptForm.scheduledAt}
              onChange={(e) => setApptForm({ ...apptForm, scheduledAt: e.target.value })}
              placeholder="Date & Time (e.g. 2026-12-15 10:00 WAT)"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <input
              value={apptForm.meetingLink}
              onChange={(e) => setApptForm({ ...apptForm, meetingLink: e.target.value })}
              placeholder="Google Meet / Calendar URL (optional)"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <button type="submit" disabled={saving} className="w-full px-4 py-2.5 rounded-lg bg-[#0CA42D] text-white text-sm font-semibold">
              Create Appointment
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-[#042F5E]">Clients, Private Documents & Support</h2>
        <p className="text-sm text-slate-600 mt-0.5">
          Bind client organisations to verified Google User UIDs and assign strictly isolated reports.
        </p>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-lg border border-[#0CA42D]/30 bg-[#F3F6F9] px-4 py-2.5 text-xs font-semibold text-[#042F5E]">
          <Check className="w-4 h-4 text-[#0CA42D]" />
          <span>{notice}</span>
        </div>
      )}
      {errorMsg && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
          {errorMsg}
        </div>
      )}

      {/* Client Creation & List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleCreateClient} className="lg:col-span-5 rounded-xl border border-slate-200 bg-[#F3F6F9] p-6 space-y-3">
          <h3 className="text-base font-bold text-[#042F5E]">Link Client Portal Account</h3>
          <p className="text-xs text-slate-600">
            Copy the client&apos;s User UID from the Users tab (or have them sign in at /portal first) to isolate their portal access.
          </p>
          <input
            required
            value={clientForm.userId}
            onChange={(e) => setClientForm({ ...clientForm, userId: e.target.value })}
            placeholder="Client Firebase User UID *"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-mono"
          />
          <input
            required
            value={clientForm.businessName}
            onChange={(e) => setClientForm({ ...clientForm, businessName: e.target.value })}
            placeholder="Business Name *"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              required
              value={clientForm.contactName}
              onChange={(e) => setClientForm({ ...clientForm, contactName: e.target.value })}
              placeholder="Contact Name *"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <input
              required
              type="email"
              value={clientForm.contactEmail}
              onChange={(e) => setClientForm({ ...clientForm, contactEmail: e.target.value })}
              placeholder="Contact Email *"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              value={clientForm.contactPhone}
              onChange={(e) => setClientForm({ ...clientForm, contactPhone: e.target.value })}
              placeholder="Phone"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <input
              value={clientForm.industry}
              onChange={(e) => setClientForm({ ...clientForm, industry: e.target.value })}
              placeholder="Sector (e.g. Beverage)"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>
          <input
            value={clientForm.assignedTeamMember}
            onChange={(e) => setClientForm({ ...clientForm, assignedTeamMember: e.target.value })}
            placeholder="Assigned ICE Consultant"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          />
          <button type="submit" disabled={saving} className="w-full px-4 py-2.5 rounded-lg bg-[#0CA42D] text-white text-sm font-semibold">
            Save Client Organisation
          </button>
          {loadMoreButton('clients', 'clients', clients.length)}
        </form>

        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <h3 className="text-base font-bold text-[#042F5E]">Assign Private Client Document</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select
              value={docMeta.clientId}
              onChange={(e) => setDocMeta({ ...docMeta, clientId: e.target.value })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="">Select Client *</option>
              {clients.map((c) => (
                <option key={String(c.id)} value={String(c.id)}>
                  {String(c.businessName)}
                </option>
              ))}
            </select>
            <input
              value={docMeta.title}
              onChange={(e) => setDocMeta({ ...docMeta, title: e.target.value })}
              placeholder="Document Title"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <select
              value={docMeta.category}
              onChange={(e) => setDocMeta({ ...docMeta, category: e.target.value })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="Financial Report">Financial Report</option>
              <option value="Stock Variance Report">Stock Variance Report</option>
              <option value="Production BOM / Costing">Production BOM / Costing</option>
              <option value="SOP / Training Guide">SOP / Training Guide</option>
            </select>
            <select
              value={docMeta.visibility}
              onChange={(e) => setDocMeta({ ...docMeta, visibility: e.target.value })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="client_visible">Visible to Assigned Client</option>
              <option value="internal_only">Internal Staff Only</option>
            </select>
          </div>
          <input
            value={docMeta.description}
            onChange={(e) => setDocMeta({ ...docMeta, description: e.target.value })}
            placeholder="Brief description for the client"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          />
          <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#042F5E] hover:bg-[#032245] text-white text-sm font-semibold cursor-pointer">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4 text-[#0CA42D]" />}
            <span>Upload Private Document (PDF, XLSX, DOCX, CSV, PNG)</span>
            <input
              type="file"
              accept=".pdf,.xlsx,.docx,.csv,.png,.jpg,.jpeg"
              onChange={handleClientDocUpload}
              className="hidden"
            />
          </label>

          <div className="pt-4 border-t border-slate-100 space-y-2">
            <p className="text-xs font-semibold text-slate-500">Assigned Documents ({docsList.length})</p>
            {docsList.map((d) => (
              <div key={String(d.id)} className="flex items-center justify-between text-xs bg-[#F3F6F9] rounded-lg px-3 py-2">
                <span className="flex items-center gap-2 font-medium text-[#042F5E]">
                  <FileText className="w-3.5 h-3.5 text-[#0CA42D]" />
                  <span>{String(d.title)}</span>
                </span>
                <span className="font-mono text-slate-500">{String(d.visibility)}</span>
              </div>
            ))}
            {loadMoreButton('client_documents', 'documents', docsList.length)}
          </div>
        </div>
      </div>

      {/* Support Requests Inbox */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <h3 className="text-base font-bold text-[#042F5E]">Client Support Requests ({supportList.length})</h3>
        {supportList.length === 0 ? (
          <p className="text-sm text-slate-600">No client support requests yet.</p>
        ) : (
          <div className="space-y-3">
            {supportList.map((sr) => (
              <SupportRow key={String(sr.id)} item={sr} onSave={handleReplySupport} />
            ))}
            {loadMoreButton('support_requests', 'support requests', supportList.length)}
          </div>
        )}
      </div>
    </div>
  );
}

function SupportRow({
  item,
  onSave,
}: {
  item: Record<string, unknown>;
  onSave: (id: string, status: string, reply: string) => Promise<void>;
}) {
  const [status, setStatus] = useState(String(item.status || 'open'));
  const [reply, setReply] = useState(String(item.staffReply || ''));

  return (
    <div className="rounded-lg border border-slate-200 bg-[#F3F6F9] p-4 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-bold text-[#042F5E]">
          {String(item.businessName)} · {String(item.subject)}
        </p>
        <span className="font-mono text-xs uppercase font-semibold text-[#0CA42D]">
          {String(item.priority)} · {status}
        </span>
      </div>
      <p className="text-xs text-slate-700">{String(item.message)}</p>
      <div className="flex flex-col sm:flex-row gap-2 pt-2">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
        >
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
        </select>
        <input
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          placeholder="Write response to client..."
          className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
        />
        <button
          type="button"
          onClick={() => onSave(String(item.id), status, reply)}
          className="px-4 py-1.5 rounded-lg bg-[#042F5E] text-white text-xs font-semibold cursor-pointer"
        >
          Update
        </button>
      </div>
    </div>
  );
}
