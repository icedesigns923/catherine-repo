'use client';

import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';

export async function recordAuditLog(params: {
  actorId: string;
  actorEmail: string;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
}) {
  try {
    await addDoc(collection(db, 'audit_logs'), {
      actorId: params.actorId.slice(0, 128),
      actorEmail: params.actorEmail.slice(0, 180),
      action: params.action.slice(0, 80),
      entityType: params.entityType.slice(0, 80),
      entityId: params.entityId.slice(0, 128) || 'system',
      summary: params.summary.slice(0, 400),
      createdAt: serverTimestamp(),
    });
  } catch {
    // Non-fatal if audit log write is interrupted
  }
}
