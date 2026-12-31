'use client';

import React, { useMemo, useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { AlertCircle, Check, Loader2, Plus, Trash2 } from 'lucide-react';
import { db } from '@/lib/firebase';
import { recordAuditLog } from '@/lib/audit';
import {
  DEFAULT_HERO_SLIDES,
  DEFAULT_PAGE_COPY,
  HERO_SLIDES_MAX,
  HeroSlideCopy,
  PAGE_COPY_MAX,
  PageCopy,
  parseHeroSlidesForAdmin,
  parsePageCopy,
} from '@/lib/page-copy';
import { useFirebase } from '../FirebaseProvider';
import { PublicImageUpload } from './PublicImageUpload';

type Json = string | boolean | Json[] | { [key: string]: Json };

function label(key: string): string {
  return key.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, (c) => c.toUpperCase());
}

function CopyField({
  name, value, onChange, depth = 0,
}: {
  name: string;
  value: Json;
  onChange: (next: Json) => void;
  depth?: number;
}) {
  if (typeof value === 'string') {
    const long = value.length > 90;
    const isImageField = name === 'image' || name === 'imageSrc';
    return (
      <div>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-[#042F5E]">{label(name)}</span>
          {long ? (
            <textarea rows={3} value={value} onChange={(e) => onChange(e.target.value)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
          ) : (
            <input value={value} onChange={(e) => onChange(e.target.value)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
          )}
        </label>
        {isImageField && (
          <>
            <PublicImageUpload value={value} onUploaded={(publicUrl) => onChange(publicUrl)} onDeleted={() => onChange('')} />
            {value.trim() && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={value} alt="Image preview" className="mt-2 h-24 w-full rounded-lg object-cover" />
            )}
          </>
        )}
      </div>
    );
  }
  if (typeof value === 'boolean') {
    return (
      <label className="flex items-center gap-2 text-sm font-semibold text-[#042F5E]">
        <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4" />
        {label(name)}
      </label>
    );
  }
  if (Array.isArray(value)) {
    const template: Json = value[0] ?? '';
    return (
      <fieldset className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
        <legend className="px-1 text-sm font-bold text-[#042F5E]">{label(name)}</legend>
        {value.map((item, idx) => (
          <div key={idx} className="space-y-3 rounded-lg border border-slate-100 bg-[#F8FAFC] p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-500">Item {idx + 1}</span>
              <span className="flex gap-1">
                <button type="button" disabled={idx === 0} onClick={() => { const next=[...value]; [next[idx-1],next[idx]]=[next[idx],next[idx-1]]; onChange(next); }} className="rounded border px-2 py-1 text-xs disabled:opacity-40">↑</button>
                <button type="button" disabled={idx === value.length-1} onClick={() => { const next=[...value]; [next[idx+1],next[idx]]=[next[idx],next[idx+1]]; onChange(next); }} className="rounded border px-2 py-1 text-xs disabled:opacity-40">↓</button>
                <button type="button" onClick={() => onChange(value.filter((_, i) => i !== idx))} className="rounded border px-2 py-1 text-xs text-red-700"><Trash2 className="h-3.5 w-3.5" /></button>
              </span>
            </div>
            <CopyField name={name} value={item} depth={depth+1} onChange={(next) => onChange(value.map((v,i)=>i===idx?next:v))} />
          </div>
        ))}
        <button type="button" onClick={() => onChange([...value, structuredClone(template)])} className="inline-flex items-center gap-1 rounded-lg border border-[#0CA42D] px-3 py-1.5 text-xs font-semibold text-[#0A8F27]">
          <Plus className="h-3.5 w-3.5" /> Add item
        </button>
      </fieldset>
    );
  }
  return (
    <fieldset className={depth === 0 ? 'space-y-4 rounded-xl border border-slate-200 bg-[#F3F6F9] p-5' : 'space-y-3'}>
      {depth === 0 && <legend className="px-1 text-base font-bold text-[#042F5E]">{label(name)}</legend>}
      {Object.entries(value).map(([key, child]) => (
        <CopyField key={key} name={key} value={child} depth={depth+1} onChange={(next) => onChange({ ...value, [key]: next })} />
      ))}
    </fieldset>
  );
}

export function AdminPageCopy() {
  const { user, isAdmin, siteSettings, refreshPublicCatalog } = useFirebase();
  const initialCopy = useMemo(() => parsePageCopy(siteSettings.pageCopyJson), [siteSettings.pageCopyJson]);
  const initialSlides = useMemo(() => parseHeroSlidesForAdmin(siteSettings.heroSlidesJson), [siteSettings.heroSlidesJson]);
  const [copy, setCopy] = useState<PageCopy | null>(null);
  const [slides, setSlides] = useState<HeroSlideCopy[] | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const copyValue = copy ?? initialCopy;
  const slidesValue = slides ?? initialSlides;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !isAdmin) return;
    setSaving(true); setNotice(''); setErrorMsg('');
    try {
      const pageCopyJson = JSON.stringify(copyValue);
      const heroSlidesJson = JSON.stringify(slidesValue);
      if (pageCopyJson.length > PAGE_COPY_MAX) throw new Error(`Page copy is too long (${pageCopyJson.length}/${PAGE_COPY_MAX} characters). Shorten some text.`);
      if (heroSlidesJson.length > HERO_SLIDES_MAX) throw new Error(`Hero slides are too long (${heroSlidesJson.length}/${HERO_SLIDES_MAX} characters).`);
      if (!slidesValue.some((s) => s.visible && s.headline.trim())) throw new Error('At least one hero slide must be visible with a headline.');
      await setDoc(doc(db, 'site_settings', 'public'), {
        ...siteSettings,
        pageCopyJson,
        heroSlidesJson,
        updatedBy: user.uid,
        updatedAt: serverTimestamp(),
      });
      await recordAuditLog({
        actorId: user.uid, actorEmail: user.email || '', action: 'update_page_copy',
        entityType: 'site_settings', entityId: 'public',
        summary: 'Updated hero slides and page copy in Admin.',
      });
      setCopy(null); setSlides(null);
      await refreshPublicCatalog();
      setNotice('Hero slides and page copy saved and published. Blank fields fall back to the current default wording.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save page copy. Publish the updated Firestore rules first if this is the first save.');
    } finally { setSaving(false); }
  }

  if (!isAdmin) return <p className="text-sm text-slate-600">Page copy editing is Admin-only.</p>;

  return (
    <form onSubmit={save} className="max-w-4xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#042F5E]">Hero Slides & Page Copy</h2>
        <p className="mt-0.5 text-sm text-slate-600">
          Edit slides and write-ups for Homepage, About, Contact, Consultation, Checklist and index pages.
          Privacy and Terms stay in code until NDPA review. Use ↑ ↓ to reorder, untick Visible to hide a slide.
        </p>
      </div>
      {notice && <div className="flex items-center gap-2 rounded-lg border border-[#0CA42D]/30 bg-[#F3F6F9] px-4 py-2.5 text-xs font-semibold text-[#042F5E]"><Check className="h-4 w-4 text-[#0CA42D]" />{notice}</div>}
      {errorMsg && <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700"><AlertCircle className="h-4 w-4 shrink-0" />{errorMsg}</div>}

      <CopyField name="heroSlides" value={slidesValue as unknown as Json} onChange={(next) => setSlides(next as unknown as HeroSlideCopy[])} />
      <button type="button" onClick={() => setSlides(structuredClone(DEFAULT_HERO_SLIDES))} className="text-xs font-semibold text-[#0A8F27] underline">Reset slides to defaults (not saved until Save)</button>

      {Object.entries(copyValue).map(([section, value]) => (
        <CopyField key={section} name={section} value={value as unknown as Json} onChange={(next) => setCopy({ ...copyValue, [section]: next } as PageCopy)} />
      ))}
      <button type="button" onClick={() => setCopy(structuredClone(DEFAULT_PAGE_COPY))} className="text-xs font-semibold text-[#0A8F27] underline">Reset page copy to defaults (not saved until Save)</button>

      <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-[#0CA42D] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50">
        {saving && <Loader2 className="h-4 w-4 animate-spin" />} Save & Publish Page Copy
      </button>
    </form>
  );
}
