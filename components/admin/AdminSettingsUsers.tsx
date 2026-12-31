'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { Check, Loader2, AlertCircle, KeyRound, ShieldCheck, Trash2 } from 'lucide-react';
import { db } from '@/lib/firebase';
import { SiteSettingsData } from '@/lib/site-settings';
import { recordAuditLog } from '@/lib/audit';
import { useFirebase } from '../FirebaseProvider';
import { useAdminPasscodeLock } from './AdminAuthGate';

export function AdminSettingsUsers({
  mode,
}: {
  mode: 'settings' | 'users' | 'audit';
}) {
  const router = useRouter();
  const { user, isAdmin, siteSettings, refreshPublicCatalog } = useFirebase();
  const { lockEnabled, configuredViaEnv, applyLockUpdate } = useAdminPasscodeLock();
  const [draftForm, setDraftForm] = useState<SiteSettingsData | null>(null);
  const form = draftForm ?? siteSettings;
  const setForm = (next: SiteSettingsData) => setDraftForm(next);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [usersList, setUsersList] = useState<Record<string, unknown>[]>([]);
  const [auditLogs, setAuditLogs] = useState<Record<string, unknown>[]>([]);

  const [currentPasscode, setCurrentPasscode] = useState('');
  const [newPasscode, setNewPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [passcodeSaving, setPasscodeSaving] = useState(false);
  const [passcodeNotice, setPasscodeNotice] = useState('');
  const [passcodeError, setPasscodeError] = useState('');

  const loadData = useCallback(async () => {
    setErrorMsg('');
    if (mode === 'users') {
      try {
        const snap = await getDocs(query(collection(db, 'users'), limit(100)));
        setUsersList(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Unable to load user directory.');
      }
    } else if (mode === 'audit') {
      try {
        const snap = await getDocs(
          query(collection(db, 'audit_logs'), orderBy('createdAt', 'desc'), limit(100)),
        );
        setAuditLogs(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Unable to load audit logs.');
      }
    }
  }, [mode]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadData();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadData]);

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setNotice('');
    setErrorMsg('');

    try {
      const rawTestimonials = (form.approvedTestimonialsJson || '[]').trim() || '[]';
      let parsedTestimonials: unknown;
      try {
        parsedTestimonials = JSON.parse(rawTestimonials);
      } catch {
        throw new Error('Approved Testimonials must be valid JSON (use [] for none).');
      }
      if (!Array.isArray(parsedTestimonials)) {
        throw new Error('Approved Testimonials JSON must be an array, e.g. [] or [{...}].');
      }
      if (rawTestimonials.length > 10000) {
        throw new Error('Approved Testimonials JSON cannot exceed 10,000 characters.');
      }

      const payload: SiteSettingsData = {
        businessPhone: form.businessPhone.trim().slice(0, 40),
        whatsappNumber: form.whatsappNumber.trim().slice(0, 40),
        businessEmail: form.businessEmail.trim().slice(0, 180),
        officeLocation: form.officeLocation.trim().slice(0, 240),
        bookingCalendarUrl: form.bookingCalendarUrl.trim().slice(0, 500),
        heroHeadline: form.heroHeadline.trim().slice(0, 200),
        heroSupportingCopy: form.heroSupportingCopy.trim().slice(0, 500),
        primaryCtaLabel: form.primaryCtaLabel.trim().slice(0, 60),
        secondaryCtaLabel: form.secondaryCtaLabel.trim().slice(0, 60),
        aboutStory: form.aboutStory.trim().slice(0, 4000),
        approvedTestimonialsJson: rawTestimonials,
        pageCopyJson: form.pageCopyJson || '',
        heroSlidesJson: form.heroSlidesJson || '',
      };

      await setDoc(doc(db, 'site_settings', 'public'), {
        ...payload,
        updatedBy: user.uid,
        updatedAt: serverTimestamp(),
      });

      await recordAuditLog({
        actorId: user.uid,
        actorEmail: user.email || '',
        action: 'update_site_settings',
        entityType: 'site_settings',
        entityId: 'public',
        summary: 'Updated public site contact details, homepage copy, about story, and settings.',
      });

      setDraftForm(null);
      await refreshPublicCatalog();
      router.refresh();
      setNotice('Site settings saved and published across Homepage, About, Contact, and Footer.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save site settings.');
    } finally {
      setSaving(false);
    }
  }

  async function handleRoleChange(targetUid: string, targetEmail: string, newRole: string) {
    if (!user || !isAdmin) return;
    setNotice('');
    setErrorMsg('');
    try {
      await updateDoc(doc(db, 'users', targetUid), {
        role: newRole,
        updatedAt: serverTimestamp(),
      });
      if (newRole === 'admin') {
        await setDoc(doc(db, 'admins', targetUid), {
          uid: targetUid,
          email: targetEmail,
          grantedBy: user.uid,
          createdAt: serverTimestamp(),
        });
      } else {
        await deleteDoc(doc(db, 'admins', targetUid)).catch(() => {});
      }
      await recordAuditLog({
        actorId: user.uid,
        actorEmail: user.email || '',
        action: 'change_user_role',
        entityType: 'users',
        entityId: targetUid,
        summary: `Changed role of ${targetEmail} to ${newRole}`,
      });
      setNotice(`Role updated for ${targetEmail}.`);
      await loadData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to update user role.');
    }
  }

  if (mode === 'users') {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-[#042F5E]">Users & Staff Roles</h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Least-privilege role management. Public sign-ins always default to Client role.
          </p>
        </div>

        {notice && (
          <div className="flex items-center gap-2 rounded-lg border border-[#0CA42D]/30 bg-[#F3F6F9] px-4 py-2.5 text-xs font-semibold text-[#042F5E]">
            <Check className="w-4 h-4 text-[#0CA42D]" />
            <span>{notice}</span>
          </div>
        )}
        {errorMsg && (
          <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F3F6F9] text-xs font-semibold text-slate-600 border-b border-slate-200">
              <tr>
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Email</th>
                <th className="px-5 py-3">User UID (for Client Linking)</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {usersList.map((u) => (
                <tr key={String(u.id)}>
                  <td className="px-5 py-3 font-medium text-[#042F5E]">{String(u.name)}</td>
                  <td className="px-5 py-3 text-slate-600">{String(u.email)}</td>
                  <td className="px-5 py-3 font-mono text-xs text-slate-500">{String(u.uid)}</td>
                  <td className="px-5 py-3">
                    {isAdmin ? (
                      <select
                        value={String(u.role || 'client')}
                        onChange={(e) =>
                          handleRoleChange(String(u.id), String(u.email || ''), e.target.value)
                        }
                        className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-[#042F5E]"
                      >
                        <option value="client">Client</option>
                        <option value="staff">Staff</option>
                        <option value="admin">Admin</option>
                      </select>
                    ) : (
                      <span className="font-mono text-xs">{String(u.role)}</span>
                    )}
                  </td>
                  <td className="px-5 py-3 font-mono text-xs uppercase text-[#0CA42D]">
                    {String(u.status || 'active')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (mode === 'audit') {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-[#042F5E]">Audit Log</h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Immutable record of administrative actions across content, enquiries, clients, and permissions.
          </p>
        </div>

        {errorMsg && (
          <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F3F6F9] text-xs font-semibold text-slate-600 border-b border-slate-200">
              <tr>
                <th className="px-5 py-3">Actor</th>
                <th className="px-5 py-3">Action</th>
                <th className="px-5 py-3">Target</th>
                <th className="px-5 py-3">Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {auditLogs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-5 py-8 text-center text-slate-500">
                    No administrative audit entries recorded yet.
                  </td>
                </tr>
              ) : (
                auditLogs.map((log) => (
                  <tr key={String(log.id)}>
                    <td className="px-5 py-3 text-xs font-medium text-[#042F5E]">{String(log.actorEmail)}</td>
                    <td className="px-5 py-3 font-mono text-xs text-[#0CA42D]">{String(log.action)}</td>
                    <td className="px-5 py-3 font-mono text-xs text-slate-500">
                      {String(log.entityType)}/{String(log.entityId)}
                    </td>
                    <td className="px-5 py-3 text-xs text-slate-700">{String(log.summary)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl">
      <form onSubmit={saveSettings} className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#042F5E]">Homepage, Contact & Site Settings</h2>
        <p className="text-sm text-slate-600 mt-0.5">
          Configure verified business contact channels, homepage messaging, and approved client testimonials.
        </p>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-lg border border-[#0CA42D]/30 bg-[#F3F6F9] px-4 py-2.5 text-xs font-semibold text-[#042F5E]">
          <Check className="w-4 h-4 text-[#0CA42D]" />
          <span>{notice}</span>
        </div>
      )}

      {errorMsg && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-[#F3F6F9] p-6 space-y-4">
        <h3 className="text-base font-bold text-[#042F5E]">Verified Contact & Booking Channels</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#042F5E] mb-1">Verified Phone Number</label>
            <input
              maxLength={40}
              value={form.businessPhone}
              onChange={(e) => setForm({ ...form, businessPhone: e.target.value })}
              placeholder="+234 ..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#042F5E] mb-1">Verified WhatsApp Number</label>
            <input
              maxLength={40}
              value={form.whatsappNumber}
              onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
              placeholder="23480..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#042F5E] mb-1">Business Email</label>
            <input
              type="email"
              maxLength={180}
              value={form.businessEmail}
              onChange={(e) => setForm({ ...form, businessEmail: e.target.value })}
              placeholder="info@icedigitalservices..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#042F5E] mb-1">Google Calendar Booking URL</label>
            <input
              maxLength={500}
              value={form.bookingCalendarUrl}
              onChange={(e) => setForm({ ...form, bookingCalendarUrl: e.target.value })}
              placeholder="https://calendar.app.google/..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#042F5E] mb-1">Office Address (leave blank if unconfirmed)</label>
          <input
            maxLength={240}
            value={form.officeLocation}
            onChange={(e) => setForm({ ...form, officeLocation: e.target.value })}
            placeholder="Only display verified address"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-[#F3F6F9] p-6 space-y-4">
        <h3 className="text-base font-bold text-[#042F5E]">Homepage Copy & About Story</h3>
        <div>
          <label className="block text-xs font-semibold text-[#042F5E] mb-1">
            Homepage Positioning Headline
          </label>
          <input
            maxLength={200}
            value={form.heroHeadline}
            onChange={(e) => setForm({ ...form, heroHeadline: e.target.value })}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#042F5E] mb-1">
            Homepage Supporting Message
          </label>
          <textarea
            rows={2}
            maxLength={500}
            value={form.heroSupportingCopy}
            onChange={(e) => setForm({ ...form, heroSupportingCopy: e.target.value })}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#042F5E] mb-1">Primary CTA Label</label>
            <input
              maxLength={60}
              value={form.primaryCtaLabel}
              onChange={(e) => setForm({ ...form, primaryCtaLabel: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#042F5E] mb-1">Secondary CTA Label</label>
            <input
              maxLength={60}
              value={form.secondaryCtaLabel}
              onChange={(e) => setForm({ ...form, secondaryCtaLabel: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#042F5E] mb-1">About ICE Story</label>
          <textarea
            rows={4}
            maxLength={4000}
            value={form.aboutStory}
            onChange={(e) => setForm({ ...form, aboutStory: e.target.value })}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#042F5E] mb-1">
            Approved Testimonials JSON (Publish ONLY after formal client permission)
          </label>
          <textarea
            rows={3}
            maxLength={10000}
            value={form.approvedTestimonialsJson}
            onChange={(e) => setForm({ ...form, approvedTestimonialsJson: e.target.value })}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-mono"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#0CA42D] hover:bg-[#098924] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
      >
        {saving && <Loader2 className="w-4 h-4 animate-spin" />}
        <span>{saving ? 'Saving Settings...' : 'Save Settings'}</span>
      </button>
      </form>

      {isAdmin && (
        <div className="rounded-xl border border-slate-200 bg-[#F3F6F9] p-6 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5 text-[#0CA42D]" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#042F5E]">Admin Console Password Lock</h3>
                <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                  Google sign-in remains required on this project to authorise Firestore access. You can optionally add an extra single-password unlock screen after Google sign-in. A passcode saved here gates administrator accounts; staff accounts are gated only when the server ADMIN_PASSWORD secret is set.
                </p>
              </div>
            </div>
            <span
              className={`font-mono text-[11px] uppercase font-semibold px-2.5 py-1 rounded border shrink-0 ${
                lockEnabled
                  ? 'bg-white border-[#0CA42D]/40 text-[#0CA42D]'
                  : 'bg-white border-slate-300 text-slate-500'
              }`}
            >
              {lockEnabled ? 'Enabled' : 'Off'}
            </span>
          </div>

          {passcodeNotice && (
            <div className="flex items-center gap-2 rounded-lg border border-[#0CA42D]/30 bg-white px-4 py-2.5 text-xs font-semibold text-[#042F5E]">
              <Check className="w-4 h-4 text-[#0CA42D] shrink-0" />
              <span>{passcodeNotice}</span>
            </div>
          )}

          {passcodeError && (
            <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{passcodeError}</span>
            </div>
          )}

          {configuredViaEnv ? (
            <div className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-xs text-slate-700">
              Admin password lock is active and managed via the server <span className="font-mono font-semibold text-[#042F5E]">ADMIN_PASSWORD</span> environment secret. Update or remove it in AI Studio Settings &rarr; Secrets.
            </div>
          ) : (
            <div className="space-y-3">
              {lockEnabled && (
                <div>
                  <label className="block text-xs font-semibold text-[#042F5E] mb-1">
                    Current Admin Password
                  </label>
                  <input
                    type="password"
                    autoComplete="current-password"
                    value={currentPasscode}
                    onChange={(e) => setCurrentPasscode(e.target.value)}
                    placeholder="Required to change or disable lock"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#042F5E] mb-1">
                    {lockEnabled ? 'New Admin Password' : 'Set Admin Password (min 10 chars)'}
                  </label>
                  <input
                    type="password"
                    autoComplete="new-password"
                    value={newPasscode}
                    onChange={(e) => setNewPasscode(e.target.value)}
                    placeholder="At least 10 characters"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#042F5E] mb-1">
                    Confirm Admin Password
                  </label>
                  <input
                    type="password"
                    autoComplete="new-password"
                    value={confirmPasscode}
                    onChange={(e) => setConfirmPasscode(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  disabled={passcodeSaving}
                  onClick={async () => {
                    if (!user) return;
                    setPasscodeNotice('');
                    setPasscodeError('');
                    if (newPasscode.length < 10) {
                      setPasscodeError('Admin password must be at least 10 characters.');
                      return;
                    }
                    if (newPasscode !== confirmPasscode) {
                      setPasscodeError('Passwords do not match.');
                      return;
                    }
                    if (lockEnabled && !currentPasscode) {
                      setPasscodeError('Enter your current admin password to update it.');
                      return;
                    }
                    setPasscodeSaving(true);
                    try {
                      const idToken = await user.getIdToken();
                      const res = await fetch('/api/admin/passcode', {
                        method: 'POST',
                        headers: {
                          'Content-Type': 'application/json',
                          Authorization: `Bearer ${idToken}`,
                        },
                        body: JSON.stringify({
                          action: 'set',
                          password: newPasscode,
                          currentPassword: currentPasscode,
                        }),
                      });
                      const data = (await res.json()) as {
                        error?: string;
                        unlockToken?: string;
                      };
                      if (!res.ok) throw new Error(data.error || 'Unable to save admin password.');
                      applyLockUpdate({
                        lockEnabled: true,
                        configuredViaEnv: false,
                        unlockToken: data.unlockToken,
                      });
                      setCurrentPasscode('');
                      setNewPasscode('');
                      setConfirmPasscode('');
                      setPasscodeNotice('Admin password lock saved. Future /admin sessions will require this password after Google sign-in.');
                    } catch (err) {
                      setPasscodeError(err instanceof Error ? err.message : 'Unable to save admin password.');
                    } finally {
                      setPasscodeSaving(false);
                    }
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#042F5E] hover:bg-[#032245] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                >
                  {passcodeSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <KeyRound className="w-3.5 h-3.5 text-[#0CA42D]" />}
                  <span>{lockEnabled ? 'Update Admin Password' : 'Enable Admin Password Lock'}</span>
                </button>

                {lockEnabled && (
                  <button
                    type="button"
                    disabled={passcodeSaving}
                    onClick={async () => {
                      if (!user) return;
                      setPasscodeNotice('');
                      setPasscodeError('');
                      if (!currentPasscode) {
                        setPasscodeError('Enter your current admin password to remove the lock.');
                        return;
                      }
                      setPasscodeSaving(true);
                      try {
                        const idToken = await user.getIdToken();
                        const res = await fetch('/api/admin/passcode', {
                          method: 'POST',
                          headers: {
                            'Content-Type': 'application/json',
                            Authorization: `Bearer ${idToken}`,
                          },
                          body: JSON.stringify({
                            action: 'disable',
                            currentPassword: currentPasscode,
                          }),
                        });
                        const data = (await res.json()) as { error?: string };
                        if (!res.ok) throw new Error(data.error || 'Unable to remove admin password lock.');
                        applyLockUpdate({ lockEnabled: false, configuredViaEnv: false });
                        setCurrentPasscode('');
                        setNewPasscode('');
                        setConfirmPasscode('');
                        setPasscodeNotice('Admin password lock removed. Google sign-in alone unlocks /admin.');
                      } catch (err) {
                        setPasscodeError(err instanceof Error ? err.message : 'Unable to remove admin password lock.');
                      } finally {
                        setPasscodeSaving(false);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-red-200 bg-white hover:bg-red-50 text-red-700 text-xs font-semibold cursor-pointer disabled:opacity-60"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Disable Lock</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
