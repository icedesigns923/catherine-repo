'use client';

import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';

type IntroMode = 'none' | 'full' | 'route';

interface IntroState {
  mode: IntroMode;
  exiting: boolean;
  introReady: boolean;
}

interface BrandIntroContextValue {
  /** True when the branded intro / navigation overlay has finished so hero slide animations can begin cleanly. */
  introReady: boolean;
  /** True while the branded overlay is visible on screen. */
  isIntroActive: boolean;
}

const BrandIntroContext = createContext<BrandIntroContextValue>({
  introReady: true,
  isIntroActive: false,
});

const SESSION_KEY = 'ice_brand_intro_seen_v1';

export function useBrandIntro() {
  return useContext(BrandIntroContext);
}

function isProtectedWorkspaceRoute(pathname: string | null): boolean {
  return Boolean(pathname?.startsWith('/admin') || pathname?.startsWith('/portal'));
}

export function BrandIntroProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [introState, setIntroState] = useState<IntroState>({
    mode: 'none',
    exiting: false,
    introReady: true,
  });

  const hasMountedRef = useRef(false);
  const prevPathRef = useRef<string | null>(pathname);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const timers: number[] = [];
    const schedule = (fn: () => void, ms: number) => {
      const id = window.setTimeout(fn, ms);
      timers.push(id);
    };

    const cleanup = () => {
      for (const id of timers) {
        window.clearTimeout(id);
      }
    };

    if (prefersReduced || isProtectedWorkspaceRoute(pathname)) {
      hasMountedRef.current = true;
      prevPathRef.current = pathname;
      schedule(() => {
        setIntroState((prev) =>
          prev.mode === 'none' && !prev.exiting && prev.introReady
            ? prev
            : { mode: 'none', exiting: false, introReady: true },
        );
      }, 0);
      return cleanup;
    }

    // First client mount: play full branded intro once per browser session
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      prevPathRef.current = pathname;

      let alreadySeen = false;
      try {
        alreadySeen = window.sessionStorage.getItem(SESSION_KEY) === '1';
      } catch {
        alreadySeen = false;
      }

      if (alreadySeen) {
        return cleanup;
      }

      try {
        window.sessionStorage.setItem(SESSION_KEY, '1');
      } catch {
        // Ignore storage restrictions
      }

      schedule(() => {
        setIntroState({ mode: 'full', exiting: false, introReady: false });
      }, 0);

      schedule(() => {
        setIntroState((prev) => ({ ...prev, exiting: true }));
      }, 860);

      schedule(() => {
        setIntroState({ mode: 'none', exiting: false, introReady: true });
      }, 1180);

      return cleanup;
    }

    // Internal navigation between public routes: play shorter branded transition
    if (prevPathRef.current !== pathname) {
      prevPathRef.current = pathname;

      schedule(() => {
        setIntroState({ mode: 'route', exiting: false, introReady: false });
      }, 0);

      schedule(() => {
        setIntroState((prev) => ({ ...prev, exiting: true }));
      }, 280);

      schedule(() => {
        setIntroState({ mode: 'none', exiting: false, introReady: true });
      }, 500);

      return cleanup;
    }

    return cleanup;
  }, [pathname]);

  const contextValue = useMemo<BrandIntroContextValue>(
    () => ({
      introReady: introState.introReady,
      isIntroActive: introState.mode !== 'none',
    }),
    [introState.introReady, introState.mode],
  );

  return (
    <BrandIntroContext.Provider value={contextValue}>
      {children}

      {introState.mode !== 'none' && (
        <div
          aria-hidden="true"
          className={`ice-aurora fixed inset-0 z-[70] flex items-center justify-center bg-[#042F5E] transition-opacity duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            introState.exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        >
          {introState.mode === 'full' ? (
            <div className="ice-intro-mark flex flex-col items-center text-center px-6">
              <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-white p-2.5 flex items-center justify-center shadow-[0_0_0_6px_rgba(255,255,255,0.08),0_0_0_1px_rgba(255,255,255,0.25),0_24px_60px_-12px_rgba(12,164,45,0.55)]">
                <Image
                  src="/images/ice-logo.png"
                  alt="ICE Digital Services"
                  width={96}
                  height={96}
                  priority
                  className="w-full h-full object-contain"
                />
              </div>
              <p className="mt-5 text-xl sm:text-2xl font-bold tracking-tight text-white">
                ICE Digital Services
              </p>
              <p className="mt-1.5 text-[11px] sm:text-xs font-semibold tracking-[0.22em] text-[#0CA42D] uppercase">
                SYSTEMS | SUPPORT | GROWTH
              </p>
              <div className="mt-6 w-36 h-[3px] bg-white/12 rounded-full overflow-hidden">
                <div className="ice-intro-bar h-full w-full rounded-full bg-gradient-to-r from-[#0CA42D] via-[#34D663] to-[#7DD3FC] shadow-[0_0_12px_rgba(52,214,99,0.9)]" />
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center text-center px-6">
              <div className="w-14 h-14 rounded-xl bg-white p-2 flex items-center justify-center shadow-[0_0_0_5px_rgba(255,255,255,0.08),0_18px_40px_-12px_rgba(12,164,45,0.55)]">
                <Image
                  src="/images/ice-logo.png"
                  alt="ICE Digital Services"
                  width={56}
                  height={56}
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="mt-4 w-24 h-[3px] bg-white/12 rounded-full overflow-hidden">
                <div className="ice-intro-bar-short h-full w-full rounded-full bg-gradient-to-r from-[#0CA42D] to-[#34D663] shadow-[0_0_10px_rgba(52,214,99,0.9)]" />
              </div>
            </div>
          )}
        </div>
      )}
    </BrandIntroContext.Provider>
  );
}
