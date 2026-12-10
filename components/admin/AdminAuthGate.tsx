'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Lock, LogOut, ShieldAlert, Loader2, ArrowLeft, KeyRound, Eye, EyeOff } from 'lucide-react';
import { useFirebase } from '../FirebaseProvider';

interface AdminLockContextValue {
  lockEnabled: boolean;
  configuredViaEnv: boolean;
  refreshLockStatus: () => Promise<void>;
  applyLockUpdate: (next: {
    lockEnabled: boolean;
    configuredViaEnv: boolean;
    unlockToken?: string;
  }) => void;
}

const AdminLockContext = createContext<AdminLockContextValue>({
  lockEnabled: false,
  configuredViaEnv: false,
  refreshLockStatus: async () => {},
  applyLockUpdate: () => {},
});

export function useAdminPasscodeLock() {
  return useContext(AdminLockContext);
}

export function AdminAuthGate({ children }: { children: React.ReactNode }) {
  const { user, authReady, profileLoading, isStaff, userProfile, signInWithGoogle, logOut } =
    useFirebase();
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState('');

  const [checkingLock, setCheckingLock] = useState(false);
  const [lockEnabled, setLockEnabled] = useState(false);
  const [configuredViaEnv, setConfiguredViaEnv] = useState(false);
  const [unlockSession, setUnlockSession] = useState<{ uid: string; token: string } | null>(null);
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const [unlockError, setUnlockError] = useState('');

  const userUid = user?.uid || '';
  const activeUnlockToken = unlockSession && unlockSession.uid === userUid ? unlockSession.token : '';

  const checkLockStatus = useCallback(async () => {
    if (!user || !isStaff) return;
    setCheckingLock(true);
    setUnlockError('');
    try {
      const idToken = await user.getIdToken();
      const res = await fetch('/api/admin/passcode', {
        headers: {
          Authorization: `Bearer ${idToken}`,
          ...(activeUnlockToken ? { 'X-Admin-Unlock': activeUnlockToken } : {}),
        },
      });
      if (!res.ok) {
        setLockEnabled(false);
        return;
      }
      const data = (await res.json()) as {
        lockEnabled?: boolean;
        configuredViaEnv?: boolean;
        unlocked?: boolean;
      };
      setLockEnabled(Boolean(data.lockEnabled));
      setConfiguredViaEnv(Boolean(data.configuredViaEnv));
      if (data.lockEnabled && !data.unlocked) {
        setUnlockSession(null);
      }
    } catch {
      setLockEnabled(false);
    } finally {
      setCheckingLock(false);
    }
  }, [user, isStaff, activeUnlockToken]);

  useEffect(() => {
    if (!userUid) {
      const clearTimer = setTimeout(() => {
        setUnlockSession(null);
      }, 0);
      return () => clearTimeout(clearTimer);
    }
    if (!authReady || profileLoading || !isStaff) return;
    const timer = setTimeout(() => {
      void checkLockStatus();
    }, 0);
    return () => clearTimeout(timer);
  }, [authReady, profileLoading, userUid, isStaff, checkLockStatus]);

  async function handleSignIn() {
    setAuthError('');
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in was cancelled or failed.');
    } finally {
      setSigningIn(false);
    }
  }

  async function handleUnlockSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setUnlockError('');
    setUnlocking(true);
    try {
      const idToken = await user.getIdToken();
      const res = await fetch('/api/admin/passcode', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          action: 'unlock',
          password: passwordInput,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        unlockToken?: string;
        lockEnabled?: boolean;
      };
      if (!res.ok) {
        throw new Error(data.error || 'Incorrect admin passcode.');
      }
      setPasswordInput('');
      setShowPassword(false);
      if (data.unlockToken) {
        setUnlockSession({ uid: user.uid, token: data.unlockToken });
      }
      setLockEnabled(Boolean(data.lockEnabled ?? true));
    } catch (err) {
      setUnlockError(err instanceof Error ? err.message : 'Unable to verify passcode.');
    } finally {
      setUnlocking(false);
    }
  }

  async function handleSignOut() {
    setUnlockSession(null);
    setPasswordInput('');
    setUnlockError('');
    await logOut();
  }

  const applyLockUpdate = useCallback(
    (next: { lockEnabled: boolean; configuredViaEnv: boolean; unlockToken?: string }) => {
      setLockEnabled(next.lockEnabled);
      setConfiguredViaEnv(next.configuredViaEnv);
      if (next.lockEnabled && next.unlockToken && userUid) {
        setUnlockSession({ uid: userUid, token: next.unlockToken });
      } else if (!next.lockEnabled) {
        setUnlockSession(null);
      }
    },
    [userUid],
  );

  if (!authReady || profileLoading) {
    return (
      <div className="min-h-screen bg-[#F3F6F9] flex items-center justify-center p-6">
        <div className="flex items-center gap-3 text-sm font-medium text-[#042F5E]">
          <Loader2 className="w-5 h-5 animate-spin text-[#0CA42D]" />
          <span>Verifying staff session...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#F3F6F9] flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl border border-slate-200 bg-white p-8">
          <div className="flex items-center gap-3">
            <Image
              src="/images/ice-logo.png"
              alt="ICE Digital Services"
              width={48}
              height={48}
              className="w-12 h-12 aspect-square object-contain"
            />
            <div>
              <h1 className="text-lg font-bold text-[#042F5E]">Admin & Staff Console</h1>
              <p className="text-xs text-slate-500">ICE Digital Services</p>
            </div>
          </div>

          <p className="mt-5 text-sm text-slate-600 leading-relaxed">
            Sign in with your authorised ICE Digital Services Google account to manage enquiries, content, client documents, and site settings.
          </p>

          {authError && (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
              {authError}
            </div>
          )}

          <button
            type="button"
            onClick={handleSignIn}
            disabled={signingIn}
            className="mt-6 w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#042F5E] hover:bg-[#032245] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            {signingIn ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4 text-[#0CA42D]" />}
            <span>{signingIn ? 'Signing in...' : 'Sign in with Google'}</span>
          </button>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <Link href="/" className="inline-flex items-center gap-1 hover:text-[#042F5E]">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Public Website</span>
            </Link>
            <Link href="/portal" className="text-[#0CA42D] font-medium hover:underline">
              Client Portal
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!isStaff) {
    return (
      <div className="min-h-screen bg-[#F3F6F9] flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl border border-slate-200 bg-white p-8">
          <div className="flex items-center gap-2.5 text-red-700">
            <ShieldAlert className="w-5 h-5" />
            <h1 className="text-lg font-bold text-[#042F5E]">Staff Access Required</h1>
          </div>
          <p className="mt-3 text-sm text-slate-600 leading-relaxed">
            Signed in as <span className="font-semibold text-[#042F5E]">{user.email}</span> (Role:{' '}
            <span className="font-mono text-xs">{userProfile?.role || 'client'}</span>). This account does not have staff or administrator permissions.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/portal"
              className="px-4 py-2.5 rounded-lg bg-[#0CA42D] text-white text-sm font-semibold hover:bg-[#098924]"
            >
              Go to Client Portal
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 text-sm font-semibold text-[#042F5E] hover:bg-slate-50 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (checkingLock && !activeUnlockToken) {
    return (
      <div className="min-h-screen bg-[#F3F6F9] flex items-center justify-center p-6">
        <div className="flex items-center gap-3 text-sm font-medium text-[#042F5E]">
          <Loader2 className="w-5 h-5 animate-spin text-[#0CA42D]" />
          <span>Checking admin console security lock...</span>
        </div>
      </div>
    );
  }

  if (lockEnabled && !activeUnlockToken) {
    return (
      <div className="min-h-screen bg-[#F3F6F9] flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl border border-slate-200 bg-white p-8">
          <div className="flex items-center gap-3">
            <Image
              src="/images/ice-logo.png"
              alt="ICE Digital Services"
              width={48}
              height={48}
              className="w-12 h-12 aspect-square object-contain"
            />
            <div>
              <h1 className="text-lg font-bold text-[#042F5E]">Unlock Admin Console</h1>
              <p className="text-xs text-slate-500">{user.email}</p>
            </div>
          </div>

          <p className="mt-5 text-sm text-slate-600 leading-relaxed">
            Enter your admin console password to access the dashboard.
          </p>

          {unlockError && (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
              {unlockError}
            </div>
          )}

          <form onSubmit={handleUnlockSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="admin-passcode" className="block text-xs font-semibold text-[#042F5E] mb-1.5">
                Admin Password
              </label>
              <div className="relative">
                <input
                  id="admin-passcode"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoFocus
                  autoComplete="current-password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full rounded-lg border border-slate-300 bg-white pl-3.5 pr-10 py-2.5 text-sm text-[#042F5E] focus:outline-none focus:border-[#042F5E]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#042F5E] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={unlocking}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#042F5E] hover:bg-[#032245] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {unlocking ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4 text-[#0CA42D]" />}
              <span>{unlocking ? 'Verifying...' : 'Unlock Dashboard'}</span>
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <Link href="/" className="inline-flex items-center gap-1 hover:text-[#042F5E]">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Public Website</span>
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1 text-slate-600 hover:text-[#042F5E] font-medium cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AdminLockContext.Provider
      value={{
        lockEnabled,
        configuredViaEnv,
        refreshLockStatus: checkLockStatus,
        applyLockUpdate,
      }}
    >
      {children}
    </AdminLockContext.Provider>
  );
}
