'use client';

import React from 'react';
import { parsePageCopy } from '@/lib/page-copy';
import { useFirebase } from './FirebaseProvider';

/** Renders one editable page-copy string by dotted path, e.g. "consultation.heading". */
export function PageCopyText({ path }: { path: string }) {
  const { siteSettings } = useFirebase();
  const copy = parsePageCopy(siteSettings.pageCopyJson) as unknown as Record<string, unknown>;
  let value: unknown = copy;
  for (const part of path.split('.')) {
    value = value && typeof value === 'object' ? (value as Record<string, unknown>)[part] : undefined;
  }
  return <>{typeof value === 'string' ? value : ''}</>;
}

export function PageCopyList({ path, className, itemClassName }: { path: string; className?: string; itemClassName?: string }) {
  const { siteSettings } = useFirebase();
  const copy = parsePageCopy(siteSettings.pageCopyJson) as unknown as Record<string, unknown>;
  let value: unknown = copy;
  for (const part of path.split('.')) {
    value = value && typeof value === 'object' ? (value as Record<string, unknown>)[part] : undefined;
  }
  const items = Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : [];
  return (
    <ul className={className}>
      {items.map((item) => (
        <li key={item} className={itemClassName}>{item}</li>
      ))}
    </ul>
  );
}
