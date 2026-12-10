'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Building2 } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  fill?: boolean;
  priority?: boolean;
  sizes?: string;
  loading?: 'eager' | 'lazy';
  className?: string;
}

const OPTIMIZED_HOSTS = new Set([
  'firebasestorage.googleapis.com',
  'storage.googleapis.com',
  'picsum.photos',
]);

function canUseNextImage(src: string): boolean {
  if (src.startsWith('/')) return true;
  try {
    const parsed = new URL(src);
    return parsed.protocol === 'https:' && OPTIMIZED_HOSTS.has(parsed.hostname);
  } catch {
    return false;
  }
}

export function SafeImage({
  src,
  alt,
  width,
  height,
  fill = false,
  priority = false,
  sizes,
  loading,
  className = '',
}: SafeImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const trimmedSrc = (src || '').trim();
  const isInvalidOrFailed =
    !trimmedSrc ||
    failedSrc === trimmedSrc ||
    (!trimmedSrc.startsWith('/') && !/^https?:\/\//i.test(trimmedSrc));

  if (isInvalidOrFailed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-[#F3F6F9] border border-slate-200 text-[#042F5E] p-6 text-center ${
          fill ? 'absolute inset-0 w-full h-full' : 'w-full h-full'
        } ${className}`}
      >
        <Building2 className="w-8 h-8 text-[#042F5E]/60 mb-2" />
        <span className="text-xs font-medium text-slate-600 max-w-xs">{alt}</span>
      </div>
    );
  }

  if (!canUseNextImage(trimmedSrc)) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={trimmedSrc}
        alt={alt}
        loading={priority ? 'eager' : loading}
        referrerPolicy="no-referrer"
        onError={() => setFailedSrc(trimmedSrc)}
        className={
          fill ? `absolute inset-0 w-full h-full ${className}` : className
        }
      />
    );
  }

  if (fill) {
    return (
      <Image
        src={trimmedSrc}
        alt={alt}
        fill
        sizes={sizes || '(max-width: 1024px) 100vw, 50vw'}
        priority={priority}
        loading={priority ? undefined : loading}
        referrerPolicy="no-referrer"
        onError={() => setFailedSrc(trimmedSrc)}
        className={className}
      />
    );
  }

  return (
    <Image
      src={trimmedSrc}
      alt={alt}
      width={width || 800}
      height={height || 600}
      priority={priority}
      loading={priority ? undefined : loading}
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(trimmedSrc)}
      className={className}
    />
  );
}
