import { NextRequest, NextResponse } from 'next/server';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import firebaseConfig from '@/firebase-applet-config.json';

const BASE_UPLOAD_DIR = path.resolve(process.cwd(), '.data', 'uploads');
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

const ALLOWED_MIME_EXTENSIONS: Record<string, string> = {
  'application/pdf': '.pdf',
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/webp': '.webp',
  'text/csv': '.csv',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': '.xlsx',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
};

const BOOTSTRAPPED_ADMIN_EMAILS = new Set([
  'icedigitalhub.com@gmail.com',
  'bizbooste@gmail.com',
]);

interface VerifiedUser {
  uid: string;
  email: string;
  emailVerified: boolean;
}

async function verifyFirebaseIdToken(idToken: string): Promise<VerifiedUser | null> {
  if (!idToken || idToken.length > 4096) return null;
  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${firebaseConfig.apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      },
    );
    if (!res.ok) return null;
    const data = await res.json();
    const user = data?.users?.[0];
    if (!user || !user.localId || !user.emailVerified) return null;
    return {
      uid: String(user.localId),
      email: String(user.email || ''),
      emailVerified: Boolean(user.emailVerified),
    };
  } catch {
    return null;
  }
}

async function fetchFirestoreDoc(docPath: string, idToken: string) {
  const url = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/${firebaseConfig.firestoreDatabaseId}/documents/${docPath}`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${idToken}` },
  });
  if (!res.ok) return null;
  return res.json();
}

async function isUserStaffOrAdmin(user: VerifiedUser, idToken: string): Promise<boolean> {
  if (BOOTSTRAPPED_ADMIN_EMAILS.has(user.email.toLowerCase()) && user.emailVerified) {
    return true;
  }
  const adminDoc = await fetchFirestoreDoc(`admins/${user.uid}`, idToken);
  if (adminDoc && adminDoc.fields) return true;

  const userDoc = await fetchFirestoreDoc(`users/${user.uid}`, idToken);
  const role = userDoc?.fields?.role?.stringValue;
  const status = userDoc?.fields?.status?.stringValue;
  return (role === 'admin' || role === 'staff') && status === 'active';
}

function resolveSafePath(scope: 'media' | 'client_documents', storageName: string): string | null {
  if (!/^[a-zA-Z0-9_\-]+\.[a-z0-9]+$/.test(storageName)) {
    return null;
  }
  const scopeDir = path.resolve(BASE_UPLOAD_DIR, scope);
  const resolved = path.resolve(scopeDir, storageName);
  if (!resolved.startsWith(scopeDir + path.sep)) {
    return null;
  }
  return resolved;
}

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization') || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const user = await verifyFirebaseIdToken(token);
    if (!user) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const staff = await isUserStaffOrAdmin(user, token);
    if (!staff) {
      return NextResponse.json({ error: 'Staff or administrator permission required.' }, { status: 403 });
    }

    const formData = await req.formData();
    const file = formData.get('file');
    const scopeParam = formData.get('scope');
    const scope = scopeParam === 'media' ? 'media' : 'client_documents';

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No valid file provided.' }, { status: 400 });
    }

    if (file.size <= 0 || file.size > MAX_FILE_BYTES) {
      return NextResponse.json({ error: 'File must be between 1 byte and 5 MB.' }, { status: 400 });
    }

    const ext = ALLOWED_MIME_EXTENSIONS[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: 'Unsupported file type. Allowed: PDF, PNG, JPG, WEBP, CSV, XLSX, DOCX.' },
        { status: 400 },
      );
    }

    const safeFileName = `${crypto.randomUUID()}${ext}`;
    const targetPath = resolveSafePath(scope, safeFileName);
    if (!targetPath) {
      return NextResponse.json({ error: 'Invalid storage path.' }, { status: 400 });
    }

    await fs.mkdir(path.dirname(targetPath), { recursive: true });
    const arrayBuffer = await file.arrayBuffer();
    await fs.writeFile(targetPath, Buffer.from(arrayBuffer));

    const storagePath = `${scope}/${safeFileName}`;
    return NextResponse.json({
      ok: true,
      storagePath,
      fileName: file.name.slice(0, 200),
      mimeType: file.type,
      sizeBytes: file.size,
    });
  } catch {
    return NextResponse.json({ error: 'Upload failed.' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization') || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const user = await verifyFirebaseIdToken(token);
    if (!user) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const scope = searchParams.get('scope');
    const docId = searchParams.get('docId') || '';

    if (scope !== 'media' && scope !== 'client_documents') {
      return NextResponse.json({ error: 'Invalid scope.' }, { status: 400 });
    }
    if (!/^[a-zA-Z0-9_\-]+$/.test(docId)) {
      return NextResponse.json({ error: 'Invalid document ID.' }, { status: 400 });
    }

    // Firestore REST enforces firestore.rules directly using the caller's Bearer token!
    const firestoreDoc = await fetchFirestoreDoc(`${scope}/${docId}`, token);
    if (!firestoreDoc || !firestoreDoc.fields) {
      return NextResponse.json({ error: 'Access denied or file not found.' }, { status: 403 });
    }

    const storagePath = firestoreDoc.fields.storagePath?.stringValue || '';
    const parts = storagePath.split('/');
    if (parts.length !== 2 || parts[0] !== scope) {
      return NextResponse.json({ error: 'Invalid stored file reference.' }, { status: 404 });
    }

    const resolved = resolveSafePath(scope, parts[1]);
    if (!resolved) {
      return NextResponse.json({ error: 'Invalid file path.' }, { status: 400 });
    }

    const fileBuffer = await fs.readFile(resolved);
    const mimeType = firestoreDoc.fields.mimeType?.stringValue || 'application/octet-stream';
    const fileName = firestoreDoc.fields.fileName?.stringValue || firestoreDoc.fields.title?.stringValue || parts[1];

    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        'Content-Type': mimeType,
        'Content-Disposition': `attachment; filename="${fileName.replace(/["\r\n]/g, '')}"`,
        'Cache-Control': 'private, no-store',
      },
    });
  } catch {
    return NextResponse.json({ error: 'File unavailable.' }, { status: 404 });
  }
}
