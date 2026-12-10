'use client';

import React from 'react';
import { useSearchParams } from 'next/navigation';
import { ConsultationForm } from './ConsultationForm';

export function ConsultationClient() {
  const searchParams = useSearchParams();
  const initialService = searchParams.get('service') || '';

  return (
    <ConsultationForm
      defaultService={initialService}
      showPreferredDate={true}
      sourceLabel="/consultation"
      submitLabel="Request Consultation"
    />
  );
}
