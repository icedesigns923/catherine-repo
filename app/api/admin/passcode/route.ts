import { NextRequest, NextResponse } from 'next/server';
import {
  checkUnlockRateLimit,
  clearUnlockFailures,
  createUnlockToken,
  deleteStoredPasscode,
  getEnvAdminPassword,
  readStoredPasscode,
  recordUnlockFailure,
  verifyAdminPasscode,
  verifyCallerFirebaseIdentity,
  verifyUnlockToken,
  writeStoredPasscode,
} from '@/lib/server-admin-passcode';

function getBearerToken(req: NextRequest): string {
  const authHeader = req.headers.get('authorization') || '';
  return authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
}

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return req.headers.get('x-real-ip') || 'unknown';
}

export async function GET(req: NextRequest) {
  const idToken = getBearerToken(req);
  const caller = await verifyCallerFirebaseIdentity(idToken);
  if (!caller) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }
  if (!caller.isStaff) {
    return NextResponse.json({ error: 'Staff or administrator permission required.' }, { status: 403 });
  }

  const configuredViaEnv = getEnvAdminPassword().length > 0;
  // A Firestore-stored passcode hash is admin-only in firestore.rules, so
  // it gates admins only. Staff are gated only by ADMIN_PASSWORD (env).
  const stored = configuredViaEnv || !caller.isAdmin ? null : await readStoredPasscode(idToken);
  const lockEnabled = configuredViaEnv || stored !== null;

  const unlockHeader = (req.headers.get('x-admin-unlock') || '').trim();
  const unlocked = !lockEnabled || verifyUnlockToken(unlockHeader, caller.uid);

  return NextResponse.json({
    lockEnabled,
    configuredViaEnv,
    unlocked,
  });
}

export async function POST(req: NextRequest) {
  try {
    const idToken = getBearerToken(req);
    const caller = await verifyCallerFirebaseIdentity(idToken);
    if (!caller) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }
    if (!caller.isStaff) {
      return NextResponse.json({ error: 'Staff or administrator permission required.' }, { status: 403 });
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
    }

    const action = typeof body.action === 'string' ? body.action : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const currentPassword = typeof body.currentPassword === 'string' ? body.currentPassword : '';
    const rateKey = `${getClientIp(req)}:${caller.uid}`;

    if (action === 'unlock') {
      const configuredViaEnv = getEnvAdminPassword().length > 0;
      const stored = configuredViaEnv || !caller.isAdmin ? null : await readStoredPasscode(idToken);
      if (!configuredViaEnv && !stored) {
        return NextResponse.json({ ok: true, lockEnabled: false, unlocked: true });
      }

      const limitCheck = checkUnlockRateLimit(rateKey);
      if (!limitCheck.allowed) {
        return NextResponse.json(
          { error: `Too many incorrect attempts. Try again in ${limitCheck.retryAfterSec} seconds.` },
          { status: 429 },
        );
      }

      if (!password) {
        return NextResponse.json({ error: 'Please enter the admin passcode.' }, { status: 400 });
      }

      const valid = await verifyAdminPasscode(password, idToken);
      if (!valid) {
        recordUnlockFailure(rateKey);
        return NextResponse.json({ error: 'Incorrect admin passcode.' }, { status: 401 });
      }

      clearUnlockFailures(rateKey);
      const unlockToken = createUnlockToken(caller.uid);
      return NextResponse.json({
        ok: true,
        lockEnabled: true,
        unlocked: true,
        unlockToken,
      });
    }

    if (action === 'set') {
      if (!caller.isAdmin) {
        return NextResponse.json({ error: 'Only an administrator can manage the admin passcode.' }, { status: 403 });
      }
      if (getEnvAdminPassword().length > 0) {
        return NextResponse.json(
          { error: 'Passcode is currently managed by the server ADMIN_PASSWORD environment secret.' },
          { status: 409 },
        );
      }
      if (password.length < 10 || password.length > 128) {
        return NextResponse.json(
          { error: 'Admin passcode must be between 10 and 128 characters.' },
          { status: 400 },
        );
      }

      const existing = await readStoredPasscode(idToken);
      if (existing) {
        const limitCheck = checkUnlockRateLimit(rateKey);
        if (!limitCheck.allowed) {
          return NextResponse.json(
            { error: `Too many incorrect attempts. Try again in ${limitCheck.retryAfterSec} seconds.` },
            { status: 429 },
          );
        }
        const ok = await verifyAdminPasscode(currentPassword, idToken);
        if (!ok) {
          recordUnlockFailure(rateKey);
          return NextResponse.json({ error: 'Current passcode is incorrect.' }, { status: 401 });
        }
        clearUnlockFailures(rateKey);
      }

      await writeStoredPasscode(password, caller.email, idToken);
      const unlockToken = createUnlockToken(caller.uid);
      return NextResponse.json({
        ok: true,
        lockEnabled: true,
        configuredViaEnv: false,
        unlocked: true,
        unlockToken,
      });
    }

    if (action === 'disable') {
      if (!caller.isAdmin) {
        return NextResponse.json({ error: 'Only an administrator can remove the admin passcode.' }, { status: 403 });
      }
      if (getEnvAdminPassword().length > 0) {
        return NextResponse.json(
          { error: 'Remove ADMIN_PASSWORD from server environment secrets to disable the lock.' },
          { status: 409 },
        );
      }
      const existing = await readStoredPasscode(idToken);
      if (!existing) {
        return NextResponse.json({ ok: true, lockEnabled: false, unlocked: true });
      }

      const limitCheck = checkUnlockRateLimit(rateKey);
      if (!limitCheck.allowed) {
        return NextResponse.json(
          { error: `Too many incorrect attempts. Try again in ${limitCheck.retryAfterSec} seconds.` },
          { status: 429 },
        );
      }

      const ok = await verifyAdminPasscode(currentPassword, idToken);
      if (!ok) {
        recordUnlockFailure(rateKey);
        return NextResponse.json({ error: 'Current passcode is incorrect.' }, { status: 401 });
      }

      clearUnlockFailures(rateKey);
      await deleteStoredPasscode(idToken);
      return NextResponse.json({
        ok: true,
        lockEnabled: false,
        configuredViaEnv: false,
        unlocked: true,
      });
    }

    return NextResponse.json({ error: 'Unsupported action.' }, { status: 400 });
  } catch {
    return NextResponse.json({ error: 'Unable to process passcode request.' }, { status: 500 });
  }
}
