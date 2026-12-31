'use client';

import React, { useRef, useState } from 'react';
import { AlertCircle, Check, Loader2, Upload } from 'lucide-react';
import { uploadPublicImageFile } from '@/lib/storage-files';
import { PUBLIC_IMAGE_ACCEPT } from '@/lib/public-images';
import { describeClientError } from '@/lib/client-errors';

// "Upload my own image" for public website image fields (Portfolio,
// Blog, Services, hero slides). Uploads to the public bucket and hands
// the generated public URL back to the form field — Catherine never has
// to find or paste an image URL. The form still needs its normal Save.
export function PublicImageUpload({
  onUploaded,
  label = 'Upload my own image',
}: {
  onUploaded: (publicUrl: string) => void;
  label?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  async function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true); setNotice(''); setErrorMsg('');
    try {
      const uploaded = await uploadPublicImageFile(file);
      onUploaded(uploaded.publicUrl);
      setNotice('Image uploaded — public URL filled in. Save the form to publish it.');
    } catch (err) {
      setErrorMsg(describeClientError(err, 'Public image upload failed.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-2">
      <input
        ref={inputRef}
        type="file"
        accept={PUBLIC_IMAGE_ACCEPT}
        className="hidden"
        onChange={handleChange}
      />
      <button
        type="button"
        disabled={busy}
        onClick={() => inputRef.current?.click()}
        className="inline-flex items-center gap-1.5 rounded-lg border border-[#0CA42D] px-3 py-1.5 text-xs font-semibold text-[#0A8F27] disabled:opacity-50"
      >
        {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
        {busy ? 'Uploading…' : label}
      </button>
      <span className="ml-2 text-xs text-slate-500">PNG, JPG or WEBP, max 5 MB. Public image — anyone can see it.</span>
      {notice && (
        <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-[#0A8F27]">
          <Check className="h-3.5 w-3.5" />{notice}
        </p>
      )}
      {errorMsg && (
        <p className="mt-1 flex items-start gap-1 text-xs font-medium text-red-700">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />{errorMsg}
        </p>
      )}
    </div>
  );
}
