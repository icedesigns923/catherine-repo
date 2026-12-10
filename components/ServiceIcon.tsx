import React from 'react';
import {
  Boxes,
  BriefcaseBusiness,
  Cpu,
  Factory,
  GraduationCap,
  Landmark,
  ShieldCheck,
} from 'lucide-react';

export function ServiceIcon({
  slug,
  className = 'w-6 h-6',
}: {
  slug: string;
  className?: string;
}) {
  const normalized = slug.toLowerCase();

  if (normalized.includes('bookkeeping') || normalized.includes('financial')) {
    return <Landmark className={className} aria-hidden="true" />;
  }
  if (normalized.includes('inventory') || normalized.includes('stock')) {
    return <Boxes className={className} aria-hidden="true" />;
  }
  if (normalized.includes('production') || normalized.includes('manufacturing')) {
    return <Factory className={className} aria-hidden="true" />;
  }
  if (normalized.includes('software') || normalized.includes('implementation')) {
    return <Cpu className={className} aria-hidden="true" />;
  }
  if (normalized.includes('training') || normalized.includes('support')) {
    return <GraduationCap className={className} aria-hidden="true" />;
  }
  if (normalized.includes('process') || normalized.includes('control')) {
    return <ShieldCheck className={className} aria-hidden="true" />;
  }

  return <BriefcaseBusiness className={className} aria-hidden="true" />;
}
