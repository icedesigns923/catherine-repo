'use client';

import React, { useRef, useState } from 'react';
import { AlertCircle, Check, Loader2, Trash2, Upload } from 'lucide-react';
import { deletePublicImageFile, uploadPublicImageFile } from '@/lib/storage-files';
import { PUBLIC_IMAGE_ACCEPT, isUploadedPublicImageUrl } from '@/lib/public-images';
import { describeClientError } from '@/lib/client-errors';

// "Upload my own image" + "Delete image" for public website image
// fields (Portfolio, Blog, Services, hero slides). Uploads to the
// public bucket and hands the generated public URL back to the form
// field — Catherine never has to find or paste an image URL. Delete
// removes the uploaded object from the public bucket and clears the
// field; for a preset or external image it only clears the field
// (there is no uploaded object to delete). Either way the form still
// needs its normal Save.
export function PublicImageUpload({
  value = '',
  onUploaded,
  onDeleted,
  label = 'Upload my own image',
}: {
  value?: string;
  onUploaded: (publicUrl: string) => void;
  onDeleted?: () => void;
  label?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<'upload' | 'delete' | ''>('');
  const [notice, setNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const hasImage = value.trim().length > 0;
  const isUploaded = isUploadedPublicImageUrl(value);

  async function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy('upload'); setNotice(''); setErrorMsg('');
    try {
      const uploaded = await uploadPublicImageFile(file);
      onUploaded(uploaded.publicUrl);
      setNotice('Image uploaded — public URL filled in. Save the form to publish it.');
    } catch (err) {
      setErrorMsg(describeClientError(err, 'Public image upload failed.'));
    } finally {
      setBusy('');
    }
  }

  async function handleDelete() {
    if (!hasImage || busy) return;
    const confirmed = window.confirm(
      isUploaded
        ? 'Delete this uploaded image? It will be removed from the website storage. Save the form afterwards to update the page.'
        : 'Remove this image from the field? Save the form afterwards to update the page.',
    );
    if (!confirmed) return;
    setBusy('delete'); setNotice(''); setErrorMsg('');
    try {
      if (isUploaded) {
        await deletePublicImageFile(value.trim());
      }
      onDeleted?.();
      setNotice(
        isUploaded
          ? 'Image deleted and field cleared. Save the form to update the page.'
          : 'Image removed from the field. Save the form to update the page.',
      );
    } catch (err) {
      setErrorMsg(describeClientError(err, 'Public image delete failed.'));
    } finally {
      setBusy('');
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
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={busy !== ''}
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#0CA42D] px-3 py-1.5 text-xs font-semibold text-[#0A8F27] disabled:opacity-50"
        >
          {busy === 'upload' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
          {busy === 'upload' ? 'Uploading…' : label}
        </button>
        {hasImage && onDeleted && (
          <button
            type="button"
            disabled={busy !== ''}
            onClick={handleDelete}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 px-3 py-1.5 text-xs font-semibold text-red-700 disabled:opacity-50"
          >
            {busy === 'delete' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
            {busy === 'delete' ? 'Deleting…' : isUploaded ? 'Delete image' : 'Remove image'}
          </button>
        )}
      </div>
      <span className="mt-1 block text-xs text-slate-500">PNG, JPG or WEBP, max 5 MB. Public image — anyone can see it.</span>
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
