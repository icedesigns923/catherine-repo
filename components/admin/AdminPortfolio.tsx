'use client';

import React, { useEffect, useState } from 'react';
import {
  addDoc, collection, deleteDoc, doc, getDocs, orderBy, query, serverTimestamp, updateDoc,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { recordAuditLog } from '@/lib/audit';
import { useFirebase } from '@/components/FirebaseProvider';
import {
  PortfolioProject, PortfolioStatus, slugifyPortfolio, validatePortfolioInput,
} from '@/lib/portfolio';
import { IMAGE_PRESETS } from '@/lib/image-presets';
import { PublicImageUpload } from './PublicImageUpload';

const EMPTY: Omit<PortfolioProject, 'id'> = {
  title: '', slug: '', summary: '', body: '', sector: '', clientName: '',
  permissionConfirmed: false, imageUrl: '', imageAlt: '', videoUrl: '', relatedServiceSlug: '',
  displayOrder: 1, status: 'draft',
};

export function AdminPortfolio() {
  const { user, isAdmin } = useFirebase();
  const [items, setItems] = useState<PortfolioProject[]>([]);
  const [form, setForm] = useState<Omit<PortfolioProject, 'id'>>(EMPTY);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function load() {
    const snap = await getDocs(query(collection(db, 'portfolio_projects'), orderBy('displayOrder')));
    setItems(snap.docs.map((d) => ({ ...EMPTY, id: d.id, ...(d.data() as Omit<PortfolioProject, 'id'>) })));
  }
  useEffect(() => { const t = setTimeout(() => { void load().catch(() => setMessage('Could not load portfolio projects. Publish the updated Firestore rules first.')); }, 0); return () => clearTimeout(t); }, []);

  async function save() {
    const payload = { ...form, videoUrl: (form.videoUrl || '').trim(), slug: form.slug.trim() || slugifyPortfolio(form.title) };
    const error = validatePortfolioInput(payload);
    if (error) { setMessage(error); return; }
    setBusy(true);
    try {
      if (editingId) {
        await updateDoc(doc(db, 'portfolio_projects', editingId), { ...payload, updatedAt: serverTimestamp() });
      } else {
        const ref = await addDoc(collection(db, 'portfolio_projects'), {
          ...payload, createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
        });
        setEditingId(ref.id);
      }
      await recordAuditLog({
        actorId: user?.uid || '', actorEmail: user?.email || '',
        action: editingId ? 'portfolio.update' : 'portfolio.create',
        entityType: 'portfolio_project', entityId: editingId || payload.slug,
        summary: `Portfolio project ${payload.status}: ${payload.title}`,
      });
      setMessage(payload.status === 'published' ? 'Saved and published.' : 'Saved as draft/hidden — not public.');
      await load();
    } catch {
      setMessage('Save failed. Check the updated Firestore rules are published to the named database.');
    } finally { setBusy(false); }
  }

  async function remove(item: PortfolioProject) {
    if (!isAdmin) return;
    if (!window.confirm(`Delete portfolio project "${item.title}" permanently?`)) return;
    await deleteDoc(doc(db, 'portfolio_projects', item.id));
    await recordAuditLog({
      actorId: user?.uid || '', actorEmail: user?.email || '', action: 'portfolio.delete',
      entityType: 'portfolio_project', entityId: item.id, summary: `Deleted portfolio project: ${item.title}`,
    });
    if (editingId === item.id) { setEditingId(null); setForm(EMPTY); }
    await load();
  }

  const field = 'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm';
  const label = 'block text-xs font-semibold text-slate-700 mb-1';
  const set = (patch: Partial<Omit<PortfolioProject, 'id'>>) => setForm((f) => ({ ...f, ...patch }));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-[#042F5E]">Portfolio Projects</h2>
        <p className="text-sm text-slate-600">
          Anonymised by default — no client name, branches, prices or figures unless permission is confirmed.
          Draft and Archived are hidden from the public site.
        </p>
      </div>
      {message && <p className="rounded-lg bg-slate-100 px-3 py-2 text-sm">{message}</p>}

      <div className="grid gap-3 sm:grid-cols-2">
        <div><label className={label}>Title *</label><input className={field} value={form.title} onChange={(e) => set({ title: e.target.value })} placeholder="Multi-Branch Production & Retail Records System" /></div>
        <div><label className={label}>Slug (blank = auto)</label><input className={field} value={form.slug} onChange={(e) => set({ slug: e.target.value })} /></div>
        <div><label className={label}>Sector</label><input className={field} value={form.sector} onChange={(e) => set({ sector: e.target.value })} placeholder="Food production & retail (Nigerian SME)" /></div>
        <div>
          <label className={label}>Status</label>
          <select className={field} value={form.status} onChange={(e) => set({ status: e.target.value as PortfolioStatus })}>
            <option value="draft">Draft (hidden)</option>
            <option value="published">Published</option>
            <option value="archived">Archived (hidden)</option>
          </select>
        </div>
        <div className="sm:col-span-2"><label className={label}>Summary *</label><textarea className={field} rows={2} value={form.summary} onChange={(e) => set({ summary: e.target.value })} /></div>
        <div className="sm:col-span-2"><label className={label}>Body * (blank line = new paragraph)</label><textarea className={field} rows={10} value={form.body} onChange={(e) => set({ body: e.target.value })} /></div>
        <div><label className={label}>Client name (only with permission)</label><input className={field} value={form.clientName} onChange={(e) => set({ clientName: e.target.value })} /></div>
        <label className="flex items-end gap-2 pb-2 text-sm">
          <input type="checkbox" checked={form.permissionConfirmed} onChange={(e) => set({ permissionConfirmed: e.target.checked })} />
          Written permission to name client confirmed
        </label>
        <div>
          <label className={label}>Image preset</label>
          <select
            className={field}
            value={IMAGE_PRESETS.some((p) => p.value === form.imageUrl) ? form.imageUrl : ''}
            onChange={(e) => {
              const preset = IMAGE_PRESETS.find((p) => p.value === e.target.value);
              if (!preset) return;
              const altIsPreset = IMAGE_PRESETS.some((p) => p.alt === form.imageAlt);
              set({ imageUrl: preset.value, imageAlt: !form.imageAlt.trim() || altIsPreset ? preset.alt : form.imageAlt });
            }}
          >
            <option value="">Custom path or URL below</option>
            {IMAGE_PRESETS.map((preset) => (
              <option key={preset.value} value={preset.value}>{preset.label}</option>
            ))}
          </select>
          <p className="mt-1 text-xs text-slate-500">Pick a preset, or upload your own image below — no image URL needed either way.</p>
          <PublicImageUpload value={form.imageUrl} onUploaded={(publicUrl) => set({ imageUrl: publicUrl })} onDeleted={() => set({ imageUrl: '' })} />
          {form.imageUrl.trim() && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={form.imageUrl} alt={form.imageAlt || 'Portfolio image preview'} className="mt-2 h-28 w-full rounded-lg object-cover" />
          )}
        </div>
        <div>
          <label className={label}>Image URL / path (only if not using a preset)</label>
          <input className={field} value={form.imageUrl} onChange={(e) => set({ imageUrl: e.target.value })} placeholder="/images/... or https://..." />
          <label className={`${label} mt-3`}>Image alt text</label>
          <input className={field} value={form.imageAlt} onChange={(e) => set({ imageAlt: e.target.value })} />
        </div>
        <div className="sm:col-span-2"><label className={label}>Video URL (optional — YouTube or Vimeo link)</label><input className={field} value={form.videoUrl || ''} onChange={(e) => set({ videoUrl: e.target.value })} placeholder="https://www.youtube.com/watch?v=... or https://vimeo.com/123456789" /><p className="mt-1 text-xs text-slate-500">Paste the video page link — it plays embedded on the project page. Blank = no video. No autoplay.</p></div>
        <div><label className={label}>Related service slug</label><input className={field} value={form.relatedServiceSlug} onChange={(e) => set({ relatedServiceSlug: e.target.value })} /></div>
        <div><label className={label}>Display order</label><input type="number" min={0} max={100} className={field} value={form.displayOrder} onChange={(e) => set({ displayOrder: Number(e.target.value) || 0 })} /></div>
      </div>

      <div className="flex gap-2">
        <button type="button" disabled={busy} onClick={save} className="rounded-lg bg-[#0CA42D] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
          {editingId ? 'Save Project' : 'Add Project'}
        </button>
        <button type="button" onClick={() => { setEditingId(null); setForm(EMPTY); }} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold">New / Clear</button>
        {form.status === 'published' && (form.slug || form.title) && (
          <a className="px-2 py-2 text-sm font-semibold text-[#0CA42D] hover:underline" href={`/portfolio/${form.slug.trim() || slugifyPortfolio(form.title)}`} target="_blank" rel="noreferrer">View Live</a>
        )}
      </div>

      <ul className="divide-y divide-slate-200">
        {items.map((item) => (
          <li key={item.id} className="flex items-center justify-between gap-3 py-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{item.title}</p>
              <p className="text-xs text-slate-500">{item.status} · /portfolio/{item.slug}{item.clientName && !item.permissionConfirmed ? ' · client name hidden (no permission)' : ''}</p>
            </div>
            <div className="flex shrink-0 gap-2">
              <button type="button" className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold" onClick={() => { const { id, ...rest } = item; void id; setForm(rest); setEditingId(item.id); }}>Edit</button>
              {isAdmin && (
                <button type="button" className="rounded-lg border border-red-300 px-3 py-1.5 text-xs font-semibold text-red-700" onClick={() => remove(item)}>Delete</button>
              )}
            </div>
          </li>
        ))}
        {items.length === 0 && <li className="py-3 text-sm text-slate-500">No portfolio projects yet.</li>}
      </ul>
      {!isAdmin && <p className="text-xs text-slate-500">Staff can add/edit/hide projects. Delete is Admin only.</p>}
    </div>
  );
}
