'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  deleteDoc,
} from 'firebase/firestore';
import { Plus, Eye, Upload, Trash2, Loader2, Check, AlertCircle, ExternalLink, Download, X } from 'lucide-react';
import { db } from '@/lib/firebase';
import { CATEGORIES_SEED, SERVICES_DATA } from '@/lib/content';
import { recordAuditLog } from '@/lib/audit';
import { uploadMediaFile, deleteStoredFile, downloadStoredFile, fetchStoredFileBlob } from '@/lib/storage-files';
import { mediaPreviewKind, mediaFileName, type MediaPreviewKind } from '@/lib/media-preview';
import { describeClientError, stageError } from '@/lib/client-errors';
import { useFirebase } from '../FirebaseProvider';
import { IMAGE_PRESETS } from '@/lib/image-presets';
import { PublicImageUpload } from './PublicImageUpload';
import { validateVideoUrl } from '@/lib/video-link';

function makeDocId(prefix: string): string {
  return `${prefix}_${Date.now()}`;
}

function slugify(str: string) {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 140);
}

function isValidPublicImagePathOrUrl(val: string): boolean {
  const trimmed = val.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/api/files') || trimmed.startsWith('client-documents/') || trimmed.startsWith('media/')) return false;
  if (trimmed.startsWith('/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

const INITIAL_POST_FORM = () => ({
  id: '',
  title: '',
  slug: '',
  excerpt: '',
  body: '',
  categoryId: 'cat-bookkeeping',
  categoryName: 'Bookkeeping',
  authorName: 'ICE Editorial Team',
  featuredImage: '/images/hero_sme_operations_1796765481255.jpg',
  featuredImageAlt: 'ICE Digital Services resource guide',
  videoUrl: '',
  seoTitle: '',
  metaDescription: '',
  relatedServiceSlug: 'bookkeeping-financial-management',
  status: 'draft',
  publishedAt: new Date().toISOString().slice(0, 10),
});

const INITIAL_CATEGORY_FORM = () => ({
  id: '',
  name: '',
  slug: '',
  description: '',
  displayOrder: 1,
});

const INITIAL_SERVICE_FORM = (nextOrder = 1) => ({
  id: '',
  title: '',
  slug: '',
  summary: '',
  description: '',
  ctaLabel: 'Book a Consultation',
  imageUrl: '/images/hero_sme_operations_1796765481255.jpg',
  displayOrder: nextOrder,
  status: 'published',
});

const INITIAL_SOFTWARE_FORM = (nextOrder = 1) => ({
  id: '',
  name: '',
  slug: '',
  category: 'Accounting & Finance',
  summary: '',
  bestFor: '',
  strengths: '',
  limitations: '',
  pricingNote: '',
  status: 'published',
  displayOrder: nextOrder,
});

export function AdminContentManager({
  mode,
}: {
  mode: 'posts' | 'categories' | 'services' | 'software' | 'media';
}) {
  const router = useRouter();
  const { user, isAdmin, refreshPublicCatalog } = useFirebase();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Posts state
  const [posts, setPosts] = useState<Record<string, unknown>[]>([]);
  const [previewPost, setPreviewPost] = useState<Record<string, unknown> | null>(null);
  const [postForm, setPostForm] = useState(INITIAL_POST_FORM);

  // Categories state
  const [categories, setCategories] = useState<Record<string, unknown>[]>([]);
  const [catForm, setCatForm] = useState(INITIAL_CATEGORY_FORM);

  // Services state
  const [services, setServices] = useState<Record<string, unknown>[]>([]);
  const [svcForm, setSvcForm] = useState(() => INITIAL_SERVICE_FORM(1));

  // Software state
  const [software, setSoftware] = useState<Record<string, unknown>[]>([]);
  const [swForm, setSwForm] = useState(() => INITIAL_SOFTWARE_FORM(1));

  // Media state
  const [media, setMedia] = useState<Record<string, unknown>[]>([]);
  const [mediaAlt, setMediaAlt] = useState('');
  const [mediaBusyId, setMediaBusyId] = useState<string | null>(null);
  const [mediaPreview, setMediaPreview] = useState<{
    id: string;
    title: string;
    mimeType: string;
    url: string;
    kind: MediaPreviewKind;
  } | null>(null);

  // Revoke the preview object URL when it closes/changes/unmounts so
  // private file blobs are not kept alive longer than needed.
  useEffect(() => {
    return () => {
      if (mediaPreview?.url) URL.revokeObjectURL(mediaPreview.url);
    };
  }, [mediaPreview?.url]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    setConfirmDeleteId(null);
    try {
      if (mode === 'posts') {
        const [postSnap, catSnap, svcSnap] = await Promise.all([
          getDocs(query(collection(db, 'posts'), limit(80))),
          getDocs(query(collection(db, 'categories'), orderBy('displayOrder', 'asc'), limit(50))),
          getDocs(query(collection(db, 'services'), orderBy('displayOrder', 'asc'), limit(50))),
        ]);
        const loadedPosts = postSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
        loadedPosts.sort((a, b) =>
          String((b as Record<string, unknown>).publishedAt || '').localeCompare(
            String((a as Record<string, unknown>).publishedAt || ''),
          ),
        );
        setPosts(loadedPosts);
        setCategories(catSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
        setServices(svcSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } else if (mode === 'categories') {
        const snap = await getDocs(query(collection(db, 'categories'), orderBy('displayOrder', 'asc'), limit(50)));
        setCategories(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } else if (mode === 'services') {
        const snap = await getDocs(query(collection(db, 'services'), orderBy('displayOrder', 'asc'), limit(50)));
        const loaded = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setServices(loaded);
      } else if (mode === 'software') {
        const snap = await getDocs(query(collection(db, 'software_listings'), orderBy('displayOrder', 'asc'), limit(50)));
        setSoftware(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } else if (mode === 'media') {
        const snap = await getDocs(query(collection(db, 'media'), orderBy('createdAt', 'desc'), limit(50)));
        setMedia(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : `Unable to load ${mode}.`);
    } finally {
      setLoading(false);
    }
  }, [mode]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadData();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadData]);

  const categoryOptions =
    categories.length > 0
      ? categories.map((c) => ({ id: String(c.id), name: String(c.name || '') }))
      : CATEGORIES_SEED.map((c) => ({ id: c.id, name: c.name }));

  const serviceSlugOptions =
    services.length > 0
      ? services.map((s) => ({ slug: String(s.slug || ''), title: String(s.title || '') }))
      : SERVICES_DATA.map((s) => ({ slug: s.slug, title: s.title }));

  async function savePost(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setNotice('');
    setErrorMsg('');
    try {
      const title = postForm.title.trim();
      const excerpt = postForm.excerpt.trim();
      const body = postForm.body.trim();
      const slug = slugify(postForm.slug || title);
      const docId = postForm.id || makeDocId('post');

      if (title.length < 3 || title.length > 200) {
        throw new Error('Title must be between 3 and 200 characters.');
      }
      if (slug.length < 2 || !/^[a-z0-9-]+$/.test(slug)) {
        throw new Error('Slug must contain only lowercase letters, numbers, and hyphens.');
      }
      if (excerpt.length < 10 || excerpt.length > 500) {
        throw new Error('Excerpt must be between 10 and 500 characters.');
      }
      if (body.length < 20 || body.length > 30000) {
        throw new Error('Article body must be between 20 and 30,000 characters.');
      }
      const videoError = validateVideoUrl(postForm.videoUrl || '');
      if (videoError) throw new Error(videoError);
      if (!isValidPublicImagePathOrUrl(postForm.featuredImage)) {
        throw new Error(
          'Featured image must be a local /images/... path or a public https:// image URL (private storage files cannot load for public visitors).',
        );
      }

      const duplicate = posts.find(
        (p) => String(p.id) !== docId && String(p.slug || '').toLowerCase() === slug,
      );
      if (duplicate) {
        throw new Error(`Another post ("${String(duplicate.title)}") already uses the slug "${slug}".`);
      }

      const cat = categoryOptions.find((c) => c.id === postForm.categoryId);

      const payload = {
        title: title.slice(0, 200),
        slug,
        excerpt: excerpt.slice(0, 500),
        body: body.slice(0, 30000),
        categoryId: postForm.categoryId,
        categoryName: cat?.name || postForm.categoryName || 'Business Operations',
        authorName: (postForm.authorName.trim() || 'ICE Editorial Team').slice(0, 100),
        authorId: user.uid,
        featuredImage: (postForm.featuredImage.trim() || '/images/hero_sme_operations_1796765481255.jpg').slice(0, 500),
        featuredImageAlt: (postForm.featuredImageAlt.trim() || title).slice(0, 240),
        videoUrl: (postForm.videoUrl || '').trim().slice(0, 500),
        seoTitle: (postForm.seoTitle.trim() || title).slice(0, 120),
        metaDescription: (postForm.metaDescription.trim() || excerpt).slice(0, 220),
        canonicalUrl: `/blog/${slug}`,
        relatedServiceSlug: postForm.relatedServiceSlug.slice(0, 120),
        status: postForm.status,
        publishedAt: (postForm.publishedAt || new Date().toISOString().slice(0, 10)).slice(0, 60),
        updatedAt: serverTimestamp(),
      };

      if (postForm.id) {
        await updateDoc(doc(db, 'posts', docId), payload);
      } else {
        await setDoc(doc(db, 'posts', docId), {
          ...payload,
          createdAt: serverTimestamp(),
        });
      }

      await recordAuditLog({
        actorId: user.uid,
        actorEmail: user.email || '',
        action: postForm.id ? 'update_post' : 'create_post',
        entityType: 'posts',
        entityId: docId,
        summary: `Saved post "${payload.title}" (${payload.status})`,
      });

      setPostForm((prev) => ({ ...prev, id: docId, slug, seoTitle: payload.seoTitle }));
      router.refresh();
      setNotice(`Post "${payload.title}" saved (${payload.status}) and synced to the public website.`);
      await loadData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save post.');
    } finally {
      setSaving(false);
    }
  }

  async function deletePost(id: string, title: string) {
    if (!user || !isAdmin) return;
    setSaving(true);
    setNotice('');
    setErrorMsg('');
    try {
      await deleteDoc(doc(db, 'posts', id));
      await recordAuditLog({
        actorId: user.uid,
        actorEmail: user.email || '',
        action: 'delete_post',
        entityType: 'posts',
        entityId: id,
        summary: `Deleted post "${title}"`,
      });
      if (postForm.id === id) setPostForm(INITIAL_POST_FORM());
      setConfirmDeleteId(null);
      router.refresh();
      setNotice(`Post "${title}" removed from Firestore and the public website.`);
      await loadData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to delete post.');
    } finally {
      setSaving(false);
    }
  }

  async function saveCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setNotice('');
    setErrorMsg('');
    try {
      const name = catForm.name.trim();
      const slug = slugify(catForm.slug || name);
      const docId = catForm.id || makeDocId('cat');
      const orderNum = Math.max(0, Math.min(100, Math.round(Number(catForm.displayOrder) || 1)));

      if (name.length < 2 || name.length > 80) {
        throw new Error('Category name must be between 2 and 80 characters.');
      }
      if (slug.length < 2 || !/^[a-z0-9-]+$/.test(slug)) {
        throw new Error('Slug must contain only lowercase letters, numbers, and hyphens.');
      }
      const duplicate = categories.find(
        (c) => String(c.id) !== docId && String(c.slug || '').toLowerCase() === slug,
      );
      if (duplicate) {
        throw new Error(`Another category ("${String(duplicate.name)}") already uses the slug "${slug}".`);
      }

      await setDoc(doc(db, 'categories', docId), {
        name: name.slice(0, 80),
        slug,
        description: catForm.description.trim().slice(0, 300),
        displayOrder: orderNum,
        updatedAt: serverTimestamp(),
      });
      setCatForm(INITIAL_CATEGORY_FORM());
      router.refresh();
      setNotice(`Category "${name}" saved.`);
      await loadData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save category.');
    } finally {
      setSaving(false);
    }
  }

  async function deleteCategory(id: string, name: string) {
    if (!user || !isAdmin) return;
    setSaving(true);
    setNotice('');
    setErrorMsg('');
    try {
      await deleteDoc(doc(db, 'categories', id));
      if (catForm.id === id) setCatForm(INITIAL_CATEGORY_FORM());
      setConfirmDeleteId(null);
      router.refresh();
      setNotice(`Category "${name}" deleted.`);
      await loadData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to delete category.');
    } finally {
      setSaving(false);
    }
  }

  async function saveService(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setNotice('');
    setErrorMsg('');
    try {
      const title = svcForm.title.trim();
      const summary = svcForm.summary.trim();
      const description = svcForm.description.trim();
      const ctaLabel = (svcForm.ctaLabel.trim() || 'Book a Consultation').slice(0, 60);
      const imageUrl = (svcForm.imageUrl.trim() || '/images/hero_sme_operations_1796765481255.jpg').slice(0, 500);
      const slug = slugify(svcForm.slug || title);
      const docId = svcForm.id || makeDocId('svc');
      const displayOrder = Math.max(0, Math.min(100, Math.round(Number(svcForm.displayOrder) || 1)));

      if (title.length < 2 || title.length > 160) {
        throw new Error('Service title must be between 2 and 160 characters.');
      }
      if (slug.length < 2 || !/^[a-z0-9-]+$/.test(slug)) {
        throw new Error('Slug must contain only lowercase letters, numbers, and hyphens.');
      }
      if (summary.length < 10 || summary.length > 400) {
        throw new Error('Summary must be between 10 and 400 characters.');
      }
      if (description.length < 10 || description.length > 5000) {
        throw new Error('Full description must be between 10 and 5,000 characters.');
      }
      if (ctaLabel.length < 2 || ctaLabel.length > 60) {
        throw new Error('CTA button label must be between 2 and 60 characters.');
      }
      if (!isValidPublicImagePathOrUrl(imageUrl)) {
        throw new Error(
          'Image URL must be a local /images/... path or a public https:// URL (private storage files cannot be displayed to public visitors).',
        );
      }

      const duplicate = services.find(
        (s) => String(s.id) !== docId && String(s.slug || '').toLowerCase() === slug,
      );
      if (duplicate) {
        throw new Error(`Another service ("${String(duplicate.title)}") already uses the slug "${slug}".`);
      }

      await setDoc(doc(db, 'services', docId), {
        title: title.slice(0, 160),
        slug,
        summary: summary.slice(0, 400),
        description: description.slice(0, 5000),
        ctaLabel,
        imageUrl,
        displayOrder,
        status: svcForm.status,
        updatedAt: serverTimestamp(),
      });

      await recordAuditLog({
        actorId: user.uid,
        actorEmail: user.email || '',
        action: svcForm.id ? 'update_service' : 'create_service',
        entityType: 'services',
        entityId: docId,
        summary: `Saved service "${title}" (${svcForm.status})`,
      });

      setSvcForm((prev) => ({
        ...prev,
        id: docId,
        slug,
        title,
        summary,
        description,
        ctaLabel,
        imageUrl,
        displayOrder,
      }));

      await refreshPublicCatalog();
      router.refresh();
      setNotice(
        svcForm.status === 'published'
          ? `Service "${title}" saved and published to the public website.`
          : `Service "${title}" saved as ${svcForm.status} (hidden from public pages).`,
      );
      await loadData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save service.');
    } finally {
      setSaving(false);
    }
  }

  async function deleteService(id: string, title: string) {
    if (!user || !isAdmin) return;
    setSaving(true);
    setNotice('');
    setErrorMsg('');
    try {
      await deleteDoc(doc(db, 'services', id));
      await recordAuditLog({
        actorId: user.uid,
        actorEmail: user.email || '',
        action: 'delete_service',
        entityType: 'services',
        entityId: id,
        summary: `Deleted service "${title}"`,
      });
      if (svcForm.id === id) setSvcForm(INITIAL_SERVICE_FORM(services.length));
      setConfirmDeleteId(null);
      await refreshPublicCatalog();
      router.refresh();
      setNotice(`Service "${title}" deleted and removed from the public website.`);
      await loadData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to delete service.');
    } finally {
      setSaving(false);
    }
  }

  async function saveSoftware(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setNotice('');
    setErrorMsg('');
    try {
      const name = swForm.name.trim();
      const category = swForm.category.trim();
      const summary = swForm.summary.trim();
      const slug = slugify(swForm.slug || name);
      const docId = swForm.id || makeDocId('sw');
      const displayOrder = Math.max(0, Math.min(100, Math.round(Number(swForm.displayOrder) || 1)));

      if (name.length < 2 || name.length > 140) {
        throw new Error('Software title must be between 2 and 140 characters.');
      }
      if (slug.length < 2 || !/^[a-z0-9-]+$/.test(slug)) {
        throw new Error('Slug must contain only lowercase letters, numbers, and hyphens.');
      }
      if (category.length < 2 || category.length > 80) {
        throw new Error('Category must be between 2 and 80 characters.');
      }
      if (summary.length < 10 || summary.length > 400) {
        throw new Error('Summary must be between 10 and 400 characters.');
      }

      const duplicate = software.find(
        (sw) => String(sw.id) !== docId && String(sw.slug || '').toLowerCase() === slug,
      );
      if (duplicate) {
        throw new Error(`Another listing ("${String(duplicate.name)}") already uses the slug "${slug}".`);
      }

      await setDoc(doc(db, 'software_listings', docId), {
        name: name.slice(0, 140),
        slug,
        category: category.slice(0, 80),
        summary: summary.slice(0, 400),
        bestFor: swForm.bestFor.trim().slice(0, 400),
        strengths: swForm.strengths.trim().slice(0, 1200),
        limitations: swForm.limitations.trim().slice(0, 1200),
        pricingNote: swForm.pricingNote.trim().slice(0, 300),
        status: swForm.status,
        displayOrder,
        updatedAt: serverTimestamp(),
      });

      setSwForm((prev) => ({ ...prev, id: docId, slug, displayOrder }));
      router.refresh();
      setNotice(`Software listing "${name}" saved (${swForm.status}).`);
      await loadData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save software listing.');
    } finally {
      setSaving(false);
    }
  }

  async function deleteSoftware(id: string, name: string) {
    if (!user || !isAdmin) return;
    setSaving(true);
    setNotice('');
    setErrorMsg('');
    try {
      await deleteDoc(doc(db, 'software_listings', id));
      if (swForm.id === id) setSwForm(INITIAL_SOFTWARE_FORM(software.length));
      setConfirmDeleteId(null);
      router.refresh();
      setNotice(`Software listing "${name}" deleted.`);
      await loadData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to delete software listing.');
    } finally {
      setSaving(false);
    }
  }

  async function handleMediaUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0 || !user) return;
    setSaving(true);
    setNotice('');
    setErrorMsg('');
    try {
      let uploadedCount = 0;
      for (const file of Array.from(files)) {
        const mediaId = `media_${Date.now()}_${uploadedCount}`;
        const data = await uploadMediaFile(file, mediaId).catch((err) => {
          throw stageError('Storage upload failed', err);
        });
        try {
          await setDoc(doc(db, 'media', mediaId), {
            title: file.name.slice(0, 160),
            storagePath: data.storagePath,
            downloadUrl: '',
            altText: (mediaAlt || file.name).slice(0, 240),
            mimeType: data.mimeType,
            sizeBytes: data.sizeBytes,
            uploadedBy: user.uid,
            createdAt: serverTimestamp(),
          });
        } catch (err) {
          console.error('[media-upload] Firestore media record failed:', err);
          await deleteStoredFile(data.storagePath);
          throw stageError(
            'File reached storage, but saving its Media Library record in Firestore failed (stored file cleanup was attempted; check Firestore rules are published to the named database)',
            err,
          );
        }
        uploadedCount += 1;
      }
      setMediaAlt('');
      setNotice(`${uploadedCount} file(s) uploaded with validation.`);
      await loadData();
    } catch (err) {
      console.error('[media-upload] failed:', err);
      setErrorMsg(describeClientError(err, 'Upload failed for an unknown reason.'));
    } finally {
      setSaving(false);
      e.target.value = '';
    }
  }

  async function handleViewMedia(record: Record<string, unknown>) {
    const id = String(record.id);
    setMediaBusyId(id);
    setErrorMsg('');
    try {
      const blob = await fetchStoredFileBlob(String(record.storagePath || ''), mediaFileName(record));
      const mimeType = String(record.mimeType || blob.type || '');
      setMediaPreview({
        id,
        title: mediaFileName(record),
        mimeType,
        url: URL.createObjectURL(blob),
        kind: mediaPreviewKind(mimeType || blob.type),
      });
    } catch (err) {
      console.error('[media-view] failed:', err);
      setErrorMsg(describeClientError(err, 'Unable to view this file.'));
    } finally {
      setMediaBusyId(null);
    }
  }

  async function handleDownloadMedia(record: Record<string, unknown>) {
    const id = String(record.id);
    setMediaBusyId(id);
    setErrorMsg('');
    try {
      await downloadStoredFile(String(record.storagePath || ''), mediaFileName(record));
    } catch (err) {
      console.error('[media-download] failed:', err);
      setErrorMsg(describeClientError(err, 'Unable to download this file.'));
    } finally {
      setMediaBusyId(null);
    }
  }

  async function handleDeleteMedia(id: string) {
    if (!user) return;
    setErrorMsg('');
    try {
      const target = media.find((m) => String(m.id) === id);
      await deleteDoc(doc(db, 'media', id));
      await deleteStoredFile(String(target?.storagePath || ''));
      setMedia((prev) => prev.filter((m) => m.id !== id));
      setMediaPreview((prev) => (prev?.id === id ? null : prev));
      setNotice('Media record removed.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to delete media file.');
    }
  }

  return (
    <div className="space-y-6">
      {notice && (
        <div className="flex items-center gap-2 rounded-lg border border-[#0CA42D]/30 bg-[#F3F6F9] px-4 py-2.5 text-xs font-semibold text-[#042F5E]">
          <Check className="w-4 h-4 text-[#0CA42D] shrink-0" />
          <span>{notice}</span>
        </div>
      )}
      {errorMsg && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {mode === 'posts' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-base font-bold text-[#042F5E]">Blog Posts ({posts.length})</h2>
              <button
                type="button"
                onClick={() => {
                  setPostForm(INITIAL_POST_FORM());
                  setConfirmDeleteId(null);
                  setNotice('');
                  setErrorMsg('');
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0CA42D] hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Post</span>
              </button>
            </div>
            {loading ? (
              <div className="p-6 text-sm text-slate-500">Loading posts...</div>
            ) : posts.length === 0 ? (
              <div className="p-6 text-xs text-slate-600">
                No Firestore posts yet. Use &ldquo;Sync Missing Defaults to Firestore&rdquo; on Overview or create a new post.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {posts.map((p) => {
                  const id = String(p.id);
                  return (
                    <div
                      key={id}
                      className={`p-4 hover:bg-[#F3F6F9] ${
                        postForm.id === id ? 'bg-[#F3F6F9]' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmDeleteId(null);
                            setPostForm({
                              id,
                              title: String(p.title || ''),
                              slug: String(p.slug || ''),
                              excerpt: String(p.excerpt || ''),
                              body: String(p.body || ''),
                              categoryId: String(p.categoryId || 'cat-bookkeeping'),
                              categoryName: String(p.categoryName || 'Bookkeeping'),
                              authorName: String(p.authorName || 'ICE Editorial Team'),
                              featuredImage: String(p.featuredImage || '/images/hero_sme_operations_1796765481255.jpg'),
                              featuredImageAlt: String(p.featuredImageAlt || ''),
                              videoUrl: String(p.videoUrl || ''),
                              seoTitle: String(p.seoTitle || ''),
                              metaDescription: String(p.metaDescription || ''),
                              relatedServiceSlug: String(p.relatedServiceSlug || 'bookkeeping-financial-management'),
                              status: String(p.status || 'draft'),
                              publishedAt: String(p.publishedAt || ''),
                            });
                          }}
                          className="text-left text-sm font-bold text-[#042F5E] hover:text-[#0CA42D] cursor-pointer"
                        >
                          {String(p.title)}
                        </button>
                        <span
                          className={`font-mono text-[11px] uppercase shrink-0 ${
                            p.status === 'published' ? 'text-[#0CA42D] font-semibold' : 'text-slate-500'
                          }`}
                        >
                          {String(p.status)}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {String(p.categoryName)} · {String(p.publishedAt)}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <form onSubmit={savePost} className="lg:col-span-7 rounded-xl border border-slate-200 bg-[#F3F6F9] p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-lg font-bold text-[#042F5E]">
                {postForm.id ? 'Edit Blog Post' : 'Create Blog Post'}
              </h3>
              <div className="flex items-center gap-3">
                {postForm.status === 'published' && postForm.slug && (
                  <Link
                    href={`/blog/${postForm.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0CA42D] hover:underline"
                  >
                    <span>View Live</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => setPreviewPost(postForm)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#042F5E] hover:text-[#0CA42D] cursor-pointer"
                >
                  <Eye className="w-4 h-4" />
                  <span>Preview</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#042F5E] mb-1">Title *</label>
                <input
                  required
                  maxLength={200}
                  value={postForm.title}
                  onChange={(e) => setPostForm({ ...postForm, title: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#042F5E] mb-1">Slug</label>
                <input
                  value={postForm.slug}
                  onChange={(e) => setPostForm({ ...postForm, slug: e.target.value })}
                  placeholder="auto-generated-from-title"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#042F5E] mb-1">Category</label>
                <select
                  value={postForm.categoryId}
                  onChange={(e) => {
                    const selected = categoryOptions.find((c) => c.id === e.target.value);
                    setPostForm({
                      ...postForm,
                      categoryId: e.target.value,
                      categoryName: selected?.name || postForm.categoryName,
                    });
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  {categoryOptions.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#042F5E] mb-1">Status</label>
                <select
                  value={postForm.status}
                  onChange={(e) => setPostForm({ ...postForm, status: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#042F5E] mb-1">Publish Date</label>
                <input
                  type="date"
                  value={postForm.publishedAt}
                  onChange={(e) => setPostForm({ ...postForm, publishedAt: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#042F5E] mb-1">Author Name</label>
                <input
                  maxLength={100}
                  value={postForm.authorName}
                  onChange={(e) => setPostForm({ ...postForm, authorName: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#042F5E] mb-1">Featured Image Preset</label>
                <select
                  value={IMAGE_PRESETS.some((p) => p.value === postForm.featuredImage) ? postForm.featuredImage : ''}
                  onChange={(e) => {
                    if (e.target.value) setPostForm({ ...postForm, featuredImage: e.target.value });
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="">Custom path or URL</option>
                  {IMAGE_PRESETS.map((preset) => (
                    <option key={preset.value} value={preset.value}>
                      {preset.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#042F5E] mb-1">Featured Image URL / Path</label>
                <input
                  maxLength={500}
                  value={postForm.featuredImage}
                  onChange={(e) => setPostForm({ ...postForm, featuredImage: e.target.value })}
                  placeholder="/images/... or https://..."
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-mono"
                />
              </div>
              <div>
                <PublicImageUpload value={postForm.featuredImage} onUploaded={(publicUrl) => setPostForm((f) => ({ ...f, featuredImage: publicUrl }))} onDeleted={() => setPostForm((f) => ({ ...f, featuredImage: '' }))} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#042F5E] mb-1">Featured Image Alt Text</label>
                <input
                  maxLength={240}
                  value={postForm.featuredImageAlt}
                  onChange={(e) => setPostForm({ ...postForm, featuredImageAlt: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#042F5E] mb-1">Video URL (optional — YouTube or Vimeo link)</label>
              <input
                maxLength={500}
                value={postForm.videoUrl || ''}
                onChange={(e) => setPostForm({ ...postForm, videoUrl: e.target.value })}
                placeholder="https://www.youtube.com/watch?v=... or https://vimeo.com/123456789"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-mono"
              />
              <p className="mt-1 text-xs text-slate-500">Paste the video page link — it plays embedded in the article. Blank = no video. No autoplay.</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#042F5E] mb-1">Excerpt * (min 10 chars)</label>
              <textarea
                required
                rows={2}
                maxLength={500}
                value={postForm.excerpt}
                onChange={(e) => setPostForm({ ...postForm, excerpt: e.target.value })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#042F5E] mb-1">Body * (min 20 chars)</label>
              <textarea
                required
                rows={7}
                maxLength={30000}
                value={postForm.body}
                onChange={(e) => setPostForm({ ...postForm, body: e.target.value })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#042F5E] mb-1">Related Service</label>
                <select
                  value={postForm.relatedServiceSlug}
                  onChange={(e) => setPostForm({ ...postForm, relatedServiceSlug: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  {serviceSlugOptions.map((s) => (
                    <option key={s.slug} value={s.slug}>
                      {s.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#042F5E] mb-1">SEO Title</label>
                <input
                  maxLength={120}
                  value={postForm.seoTitle}
                  onChange={(e) => setPostForm({ ...postForm, seoTitle: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#042F5E] mb-1">Meta Description</label>
              <input
                maxLength={220}
                value={postForm.metaDescription}
                onChange={(e) => setPostForm({ ...postForm, metaDescription: e.target.value })}
                placeholder="Defaults to excerpt if left blank"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0CA42D] hover:bg-[#098924] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{saving ? 'Saving...' : 'Save Post'}</span>
              </button>

              {isAdmin && postForm.id && (
                confirmDeleteId === postForm.id ? (
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-red-700">Confirm delete?</span>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => deletePost(postForm.id, postForm.title)}
                      className="px-3 py-1.5 rounded bg-red-600 text-white text-xs font-semibold cursor-pointer"
                    >
                      Yes, Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-3 py-1.5 rounded border border-slate-300 bg-white text-xs font-semibold text-slate-700 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(postForm.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 hover:underline cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Post</span>
                  </button>
                )
              )}
            </div>
          </form>

          {previewPost && (
            <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
              <div className="bg-white rounded-xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <span className="text-xs font-semibold text-[#0CA42D]">Article Preview</span>
                  <button
                    type="button"
                    onClick={() => setPreviewPost(null)}
                    className="text-xs font-semibold text-slate-500 hover:text-[#042F5E]"
                  >
                    Close
                  </button>
                </div>
                <h2 className="text-2xl font-bold text-[#042F5E]">{String(previewPost.title || 'Untitled')}</h2>
                <p className="text-sm text-slate-600">{String(previewPost.excerpt || '')}</p>
                <div className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
                  {String(previewPost.body || '')}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {mode === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#042F5E]">Blog Categories ({categories.length})</h2>
              <button
                type="button"
                onClick={() => {
                  setCatForm({ ...INITIAL_CATEGORY_FORM(), displayOrder: categories.length + 1 });
                  setConfirmDeleteId(null);
                  setNotice('');
                  setErrorMsg('');
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0CA42D] hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Category</span>
              </button>
            </div>
            {loading ? (
              <div className="p-4 text-sm text-slate-500">Loading categories...</div>
            ) : categories.length === 0 ? (
              <div className="p-4 text-xs text-slate-600">No categories yet.</div>
            ) : (
              categories.map((c) => (
                <div key={String(c.id)} className="flex items-center justify-between p-3 rounded-lg bg-[#F3F6F9]">
                  <div>
                    <p className="text-sm font-bold text-[#042F5E]">{String(c.name)}</p>
                    <p className="text-xs text-slate-600">{String(c.description)}</p>
                    <p className="text-[11px] font-mono text-slate-400">#{String(c.displayOrder || 1)} · {String(c.slug)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmDeleteId(null);
                      setCatForm({
                        id: String(c.id),
                        name: String(c.name || ''),
                        slug: String(c.slug || ''),
                        description: String(c.description || ''),
                        displayOrder: Number(c.displayOrder || 1),
                      });
                    }}
                    className="text-xs font-semibold text-[#0CA42D] hover:underline cursor-pointer"
                  >
                    Edit
                  </button>
                </div>
              ))
            )}
          </div>

          <form onSubmit={saveCategory} className="lg:col-span-6 rounded-xl border border-slate-200 bg-[#F3F6F9] p-6 space-y-4">
            <h3 className="text-base font-bold text-[#042F5E]">
              {catForm.id ? 'Edit Category' : 'Add Category'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#042F5E] mb-1">Category Name *</label>
                <input
                  required
                  maxLength={80}
                  value={catForm.name}
                  onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                  placeholder="Category Name"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#042F5E] mb-1">Slug</label>
                <input
                  value={catForm.slug}
                  onChange={(e) => setCatForm({ ...catForm, slug: e.target.value })}
                  placeholder="auto-generated-slug"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-mono"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#042F5E] mb-1">Description</label>
              <input
                maxLength={300}
                value={catForm.description}
                onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                placeholder="Short description"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#042F5E] mb-1">Display Order</label>
              <input
                type="number"
                min={0}
                max={100}
                value={catForm.displayOrder}
                onChange={(e) => setCatForm({ ...catForm, displayOrder: Number(e.target.value) })}
                className="w-32 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-mono"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0CA42D] hover:bg-[#098924] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Save Category</span>
              </button>
              {isAdmin && catForm.id && (
                confirmDeleteId === catForm.id ? (
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-red-700">Confirm delete?</span>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => deleteCategory(catForm.id, catForm.name)}
                      className="px-3 py-1.5 rounded bg-red-600 text-white text-xs font-semibold cursor-pointer"
                    >
                      Yes, Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-3 py-1.5 rounded border border-slate-300 bg-white text-xs font-semibold text-slate-700 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(catForm.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 hover:underline cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                )
              )}
            </div>
          </form>
        </div>
      )}

      {mode === 'services' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#042F5E]">Services ({services.length})</h2>
              <button
                type="button"
                onClick={() => {
                  setSvcForm(INITIAL_SERVICE_FORM(services.length + 1));
                  setConfirmDeleteId(null);
                  setNotice('');
                  setErrorMsg('');
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0CA42D] hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Service</span>
              </button>
            </div>
            {loading ? (
              <div className="p-4 text-sm text-slate-500">Loading services...</div>
            ) : services.length === 0 ? (
              <div className="p-4 text-xs text-slate-600">
                No Firestore services yet. Create one using the form or sync missing defaults from Overview.
              </div>
            ) : (
              services.map((s) => {
                const id = String(s.id);
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setConfirmDeleteId(null);
                      setNotice('');
                      setErrorMsg('');
                      setSvcForm({
                        id,
                        title: String(s.title || ''),
                        slug: String(s.slug || ''),
                        summary: String(s.summary || ''),
                        description: String(s.description || ''),
                        ctaLabel: String(s.ctaLabel || 'Book a Consultation'),
                        imageUrl: String(s.imageUrl || '/images/hero_sme_operations_1796765481255.jpg'),
                        displayOrder: Number(s.displayOrder || 1),
                        status: String(s.status || 'published'),
                      });
                    }}
                    className={`w-full text-left p-3 rounded-lg transition-colors cursor-pointer ${
                      svcForm.id === id
                        ? 'bg-[#042F5E]/10 border border-[#042F5E]/30'
                        : 'bg-[#F3F6F9] hover:bg-slate-200/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-[#042F5E]">{String(s.title)}</p>
                      <span
                        className={`font-mono text-[11px] uppercase shrink-0 ${
                          s.status === 'published' ? 'text-[#0CA42D] font-semibold' : 'text-slate-500'
                        }`}
                      >
                        {String(s.status)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 font-mono mt-0.5">
                      #{String(s.displayOrder || 1)} · /services/{String(s.slug)}
                    </p>
                  </button>
                );
              })
            )}
          </div>

          <form onSubmit={saveService} className="lg:col-span-7 rounded-xl border border-slate-200 bg-[#F3F6F9] p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-base font-bold text-[#042F5E]">
                {svcForm.id ? 'Edit Service' : 'Add New Service'}
              </h3>
              {svcForm.status === 'published' && svcForm.slug && (
                <Link
                  href={`/services/${svcForm.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0CA42D] hover:underline"
                >
                  <span>View Live Service Page</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#042F5E] mb-1">Service Title *</label>
                <input
                  required
                  maxLength={160}
                  value={svcForm.title}
                  onChange={(e) => setSvcForm({ ...svcForm, title: e.target.value })}
                  placeholder="Service Title"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#042F5E] mb-1">URL Slug</label>
                <input
                  value={svcForm.slug}
                  onChange={(e) => setSvcForm({ ...svcForm, slug: e.target.value })}
                  placeholder="auto-generated-from-title"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#042F5E] mb-1">Short Summary * (min 10 chars)</label>
              <textarea
                required
                rows={2}
                maxLength={400}
                value={svcForm.summary}
                onChange={(e) => setSvcForm({ ...svcForm, summary: e.target.value })}
                placeholder="Short summary shown on cards and overview"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#042F5E] mb-1">Full Description * (min 10 chars)</label>
              <textarea
                required
                rows={4}
                maxLength={5000}
                value={svcForm.description}
                onChange={(e) => setSvcForm({ ...svcForm, description: e.target.value })}
                placeholder="Full description shown on /services and /services/[slug]"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#042F5E] mb-1">Image Preset</label>
                <select
                  value={IMAGE_PRESETS.some((p) => p.value === svcForm.imageUrl) ? svcForm.imageUrl : ''}
                  onChange={(e) => {
                    if (e.target.value) setSvcForm({ ...svcForm, imageUrl: e.target.value });
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="">Custom path or https:// URL</option>
                  {IMAGE_PRESETS.map((preset) => (
                    <option key={preset.value} value={preset.value}>
                      {preset.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#042F5E] mb-1">Image URL or /images/... Path</label>
                <input
                  maxLength={500}
                  value={svcForm.imageUrl}
                  onChange={(e) => setSvcForm({ ...svcForm, imageUrl: e.target.value })}
                  placeholder="/images/... or https://..."
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-mono"
                />
              </div>
            </div>

            <PublicImageUpload value={svcForm.imageUrl} onUploaded={(publicUrl) => setSvcForm((f) => ({ ...f, imageUrl: publicUrl }))} onDeleted={() => setSvcForm((f) => ({ ...f, imageUrl: '' }))} />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#042F5E] mb-1">CTA Label *</label>
                <input
                  required
                  maxLength={60}
                  value={svcForm.ctaLabel}
                  onChange={(e) => setSvcForm({ ...svcForm, ctaLabel: e.target.value })}
                  placeholder="Book a Consultation"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#042F5E] mb-1">Display Order</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={svcForm.displayOrder}
                  onChange={(e) => setSvcForm({ ...svcForm, displayOrder: Number(e.target.value) })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#042F5E] mb-1">Visibility Status</label>
                <select
                  value={svcForm.status}
                  onChange={(e) => setSvcForm({ ...svcForm, status: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="published">Published (Live)</option>
                  <option value="draft">Draft (Hidden)</option>
                  <option value="archived">Archived (Hidden)</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0CA42D] hover:bg-[#098924] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{saving ? 'Saving Service...' : 'Save Service'}</span>
              </button>

              {isAdmin && svcForm.id && (
                confirmDeleteId === svcForm.id ? (
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-red-700">Confirm delete?</span>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => deleteService(svcForm.id, svcForm.title)}
                      className="px-3 py-1.5 rounded bg-red-600 text-white text-xs font-semibold cursor-pointer"
                    >
                      Yes, Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-3 py-1.5 rounded border border-slate-300 bg-white text-xs font-semibold text-slate-700 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(svcForm.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 hover:underline cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Service</span>
                  </button>
                )
              )}
            </div>
          </form>
        </div>
      )}

      {mode === 'software' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#042F5E]">Software Reviews ({software.length})</h2>
              <button
                type="button"
                onClick={() => {
                  setSwForm(INITIAL_SOFTWARE_FORM(software.length + 1));
                  setConfirmDeleteId(null);
                  setNotice('');
                  setErrorMsg('');
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0CA42D] hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Listing</span>
              </button>
            </div>
            {loading ? (
              <div className="p-4 text-sm text-slate-500">Loading software guides...</div>
            ) : software.length === 0 ? (
              <div className="p-4 text-xs text-slate-600">No software listings yet.</div>
            ) : (
              software.map((sw) => {
                const id = String(sw.id);
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setConfirmDeleteId(null);
                      setSwForm({
                        id,
                        name: String(sw.name || ''),
                        slug: String(sw.slug || ''),
                        category: String(sw.category || ''),
                        summary: String(sw.summary || ''),
                        bestFor: String(sw.bestFor || ''),
                        strengths: String(sw.strengths || ''),
                        limitations: String(sw.limitations || ''),
                        pricingNote: String(sw.pricingNote || ''),
                        status: String(sw.status || 'published'),
                        displayOrder: Number(sw.displayOrder || 1),
                      });
                    }}
                    className={`w-full text-left p-3 rounded-lg cursor-pointer ${
                      swForm.id === id
                        ? 'bg-[#042F5E]/10 border border-[#042F5E]/30'
                        : 'bg-[#F3F6F9] hover:bg-slate-200/70'
                    }`}
                  >
                    <p className="text-sm font-bold text-[#042F5E]">{String(sw.name)}</p>
                    <p className="text-xs text-slate-500">
                      {String(sw.category)} · {String(sw.status)}
                    </p>
                  </button>
                );
              })
            )}
          </div>

          <form onSubmit={saveSoftware} className="lg:col-span-7 rounded-xl border border-slate-200 bg-[#F3F6F9] p-6 space-y-3">
            <h3 className="text-base font-bold text-[#042F5E]">
              {swForm.id ? 'Edit Software Listing' : 'Add Software Listing'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#042F5E] mb-1">Software Name *</label>
                <input
                  required
                  maxLength={140}
                  value={swForm.name}
                  onChange={(e) => setSwForm({ ...swForm, name: e.target.value })}
                  placeholder="Software Name / Category Title"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#042F5E] mb-1">Slug</label>
                <input
                  value={swForm.slug}
                  onChange={(e) => setSwForm({ ...swForm, slug: e.target.value })}
                  placeholder="auto-generated-slug"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-mono"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#042F5E] mb-1">Category *</label>
                <input
                  required
                  maxLength={80}
                  value={swForm.category}
                  onChange={(e) => setSwForm({ ...swForm, category: e.target.value })}
                  placeholder="Category"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#042F5E] mb-1">Display Order</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={swForm.displayOrder}
                  onChange={(e) => setSwForm({ ...swForm, displayOrder: Number(e.target.value) })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#042F5E] mb-1">Status</label>
                <select
                  value={swForm.status}
                  onChange={(e) => setSwForm({ ...swForm, status: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#042F5E] mb-1">Summary * (min 10 chars)</label>
              <textarea
                required
                rows={2}
                maxLength={400}
                value={swForm.summary}
                onChange={(e) => setSwForm({ ...swForm, summary: e.target.value })}
                placeholder="Summary"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#042F5E] mb-1">Best For</label>
              <input
                maxLength={400}
                value={swForm.bestFor}
                onChange={(e) => setSwForm({ ...swForm, bestFor: e.target.value })}
                placeholder="e.g. Growing retail chains and distributors"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#042F5E] mb-1">Strengths</label>
              <textarea
                rows={2}
                maxLength={1200}
                value={swForm.strengths}
                onChange={(e) => setSwForm({ ...swForm, strengths: e.target.value })}
                placeholder="Strengths"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#042F5E] mb-1">Known Limitations</label>
              <textarea
                rows={2}
                maxLength={1200}
                value={swForm.limitations}
                onChange={(e) => setSwForm({ ...swForm, limitations: e.target.value })}
                placeholder="Known Limitations"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#042F5E] mb-1">Pricing Note</label>
              <input
                maxLength={300}
                value={swForm.pricingNote}
                onChange={(e) => setSwForm({ ...swForm, pricingNote: e.target.value })}
                placeholder="Confirmed pricing note only"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0CA42D] hover:bg-[#098924] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Save Software Listing</span>
              </button>
              {isAdmin && swForm.id && (
                confirmDeleteId === swForm.id ? (
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-red-700">Confirm delete?</span>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => deleteSoftware(swForm.id, swForm.name)}
                      className="px-3 py-1.5 rounded bg-red-600 text-white text-xs font-semibold cursor-pointer"
                    >
                      Yes, Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-3 py-1.5 rounded border border-slate-300 bg-white text-xs font-semibold text-slate-700 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(swForm.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 hover:underline cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                )
              )}
            </div>
          </form>
        </div>
      )}

      {mode === 'media' && (
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-[#F3F6F9] p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#042F5E]">Media Library</h2>
            <p className="text-xs text-slate-600">
              Upload validated internal staff documents or media files (PNG, JPG, WEBP, PDF, CSV, XLSX, DOCX; max 5 MB per file). Public service and blog covers should use public /images/... assets or https:// image URLs.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
              <input
                type="text"
                value={mediaAlt}
                onChange={(e) => setMediaAlt(e.target.value)}
                placeholder="Descriptive alt text for uploaded image(s)"
                className="flex-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
              <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0CA42D] hover:bg-[#098924] text-white text-sm font-semibold cursor-pointer whitespace-nowrap">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                <span>Upload Files</span>
                <input
                  type="file"
                  multiple
                  accept=".png,.jpg,.jpeg,.webp,.pdf,.csv,.xlsx,.docx"
                  onChange={handleMediaUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {media.map((m) => (
              <div key={String(m.id)} className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
                <p className="text-sm font-bold text-[#042F5E] truncate">{String(m.title)}</p>
                <p className="text-xs text-slate-500">
                  {String(m.mimeType)} · <span className="font-mono tabular-nums">{Math.round(Number(m.sizeBytes || 0) / 1024)} KB</span>
                </p>
                <p className="text-xs text-slate-600">Alt: {String(m.altText || 'None')}</p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    disabled={mediaBusyId === String(m.id)}
                    onClick={() => handleViewMedia(m)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#042F5E] hover:underline cursor-pointer disabled:opacity-50"
                  >
                    {mediaBusyId === String(m.id) ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>View</span>
                  </button>
                  <button
                    type="button"
                    disabled={mediaBusyId === String(m.id)}
                    onClick={() => handleDownloadMedia(m)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#042F5E] hover:underline cursor-pointer disabled:opacity-50"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </button>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => handleDeleteMedia(String(m.id))}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 hover:underline cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {mediaPreview && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
              role="dialog"
              aria-modal="true"
              aria-label={`Preview ${mediaPreview.title}`}
              onClick={() => setMediaPreview(null)}
            >
              <div
                className="w-full max-w-3xl max-h-[90vh] overflow-auto rounded-xl bg-white p-4 space-y-3"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#042F5E] truncate">{mediaPreview.title}</p>
                    <p className="text-xs text-slate-500">{mediaPreview.mimeType}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMediaPreview(null)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:underline cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                    <span>Close</span>
                  </button>
                </div>
                {mediaPreview.kind === 'image' && (
                  // Private blob preview: next/image cannot optimise an
                  // authenticated object URL, and no public URL exists.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={mediaPreview.url}
                    alt={mediaPreview.title}
                    className="mx-auto max-h-[70vh] w-auto max-w-full rounded-lg object-contain"
                  />
                )}
                {mediaPreview.kind === 'pdf' && (
                  <iframe
                    src={mediaPreview.url}
                    title={mediaPreview.title}
                    className="h-[70vh] w-full rounded-lg border border-slate-200"
                  />
                )}
                {mediaPreview.kind === 'none' && (
                  <p className="text-sm text-slate-600">
                    This file type cannot be previewed in the browser. Use Download to open it.
                  </p>
                )}
                <button
                  type="button"
                  disabled={mediaBusyId === mediaPreview.id}
                  onClick={() => {
                    const record = media.find((m) => String(m.id) === mediaPreview.id);
                    if (record) void handleDownloadMedia(record);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#042F5E] px-4 py-2 text-sm font-semibold text-white hover:bg-[#063a73] cursor-pointer disabled:opacity-50"
                >
                  <Download className="w-4 h-4" />
                  <span>Download</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
