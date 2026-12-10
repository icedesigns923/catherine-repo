'use client';

import React, { createContext, useContext, useEffect, useMemo, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { MotionConfig, motion, useScroll, useSpring } from 'motion/react';

export const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

type DelayStep = 0 | 1 | 2 | 3;

const DELAY_CLASS_MAP: Record<DelayStep, string> = {
  0: 'ice-delay-0',
  1: 'ice-delay-1',
  2: 'ice-delay-2',
  3: 'ice-delay-3',
};

function delayToStep(delay?: number, delayStep?: DelayStep): DelayStep {
  if (delayStep !== undefined) return delayStep;
  if (!delay || delay <= 0) return 0;
  if (delay <= 0.08) return 1;
  if (delay <= 0.14) return 2;
  return 3;
}

type RevealAttribute = 'data-ice-reveal' | 'data-ice-image-reveal' | 'data-ice-seq';

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function attachWillChangeCleanup(el: HTMLElement) {
  const onEnd = () => {
    el.style.willChange = 'auto';
  };
  el.addEventListener('transitionend', onEnd, { once: true });
  return () => el.removeEventListener('transitionend', onEnd);
}

function useRevealOnScroll(attribute: RevealAttribute, delaySeconds = 0) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
      el.setAttribute(attribute, 'visible');
      return;
    }

    const triggerLine = window.innerHeight * 0.85;
    const rect = el.getBoundingClientRect();

    // Already above or past the 85% viewport trigger line on initial mount / refresh
    if (rect.top < triggerLine) {
      el.setAttribute(attribute, 'visible');
      return;
    }

    if (delaySeconds > 0) {
      el.style.setProperty('--ice-delay', `${Math.round(delaySeconds * 1000)}ms`);
    }
    el.setAttribute(attribute, 'ready');

    let observer: IntersectionObserver | null = null;
    let cleanupEnd: (() => void) | null = null;

    // Wait one animation frame so the browser commits the `ready` state before observing
    const rafId = window.requestAnimationFrame(() => {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              cleanupEnd = attachWillChangeCleanup(el);
              el.setAttribute(attribute, 'visible');
              observer?.unobserve(el);
              break;
            }
          }
        },
        {
          rootMargin: '0px 0px -15% 0px',
          threshold: 0.01,
        },
      );

      observer.observe(el);
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      observer?.disconnect();
      cleanupEnd?.();
    };
  }, [attribute, delaySeconds]);

  return ref;
}

interface StaggerRegistry {
  registerItem: (el: HTMLDivElement) => () => void;
}

const StaggerContext = createContext<StaggerRegistry | null>(null);

const SPOTLIGHT_SELECTOR = '.glass-spotlight, [data-spotlight]';

/**
 * One delegated, rAF-throttled pointer listener drives every `.glass-spotlight`
 * card and `[data-spotlight]` region by writing `--mx` / `--my` CSS variables.
 * Disabled on touch devices and for users who prefer reduced motion.
 */
function SpotlightTracker() {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (prefersReducedMotion()) return;

    let frame = 0;
    let lastEvent: PointerEvent | null = null;

    const update = () => {
      frame = 0;
      const event = lastEvent;
      if (!event) return;
      const target = event.target as Element | null;
      const el = target?.closest?.(SPOTLIGHT_SELECTOR) as HTMLElement | null;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${event.clientX - rect.left}px`);
      el.style.setProperty('--my', `${event.clientY - rect.top}px`);
    };

    const onMove = (event: PointerEvent) => {
      lastEvent = event;
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}

export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <SpotlightTracker />
      {children}
    </MotionConfig>
  );
}

/** Spring-smoothed reading progress hairline. Position it with `className`. */
export function ScrollProgressBar({ className = '' }: { className?: string }) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.4 });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className={`origin-left h-[2px] bg-gradient-to-r from-[#0CA42D] via-[#34D663] to-[#38BDF8] ${className}`.trim()}
    />
  );
}

export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isDashboardRoute = pathname?.startsWith('/admin') || pathname?.startsWith('/portal');

  if (isDashboardRoute) {
    return <>{children}</>;
  }

  const isFastVisibleRoute =
    pathname?.startsWith('/blog') || pathname?.startsWith('/services');

  // Opacity-only page transition preserves accurate getBoundingClientRect() for scroll reveals
  return (
    <motion.div
      key={pathname}
      initial={isFastVisibleRoute ? { opacity: 0.88 } : { opacity: 0.92 }}
      animate={{ opacity: 1 }}
      transition={{ duration: isFastVisibleRoute ? 0.22 : 0.24, ease: LUXURY_EASE }}
    >
      {children}
    </motion.div>
  );
}

export function HeroFade({
  children,
  className = '',
  delay = 0,
  delayStep,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  delayStep?: DelayStep;
}) {
  const step = delayToStep(delay, delayStep);
  return (
    <div className={`ice-hero-enter ${DELAY_CLASS_MAP[step]} ${className}`.trim()}>
      {children}
    </div>
  );
}

export function RevealSection({
  children,
  className = '',
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  fast?: boolean;
}) {
  const ref = useRevealOnScroll('data-ice-reveal', delay);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

export function FadeUpBlock({
  children,
  className = '',
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  fast?: boolean;
}) {
  const ref = useRevealOnScroll('data-ice-reveal', delay);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/**
 * Coordinates sequential eyebrow -> heading -> supporting paragraph -> action reveals.
 * Mark children with `.ice-seq-eyebrow`, `.ice-seq-title`, `.ice-seq-copy`, `.ice-seq-action`.
 */
export function SectionHeaderReveal({
  children,
  className = '',
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRevealOnScroll('data-ice-seq', delay);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

export function StaggerGrid({
  children,
  className = '',
  fast = false,
}: {
  children: React.ReactNode;
  className?: string;
  fast?: boolean;
}) {
  const staggerMs = fast ? 105 : 115;
  const itemsRef = useRef<Set<HTMLDivElement>>(new Set());
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    const items = Array.from(itemsRef.current);
    if (items.length === 0) return;

    if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
      for (const el of items) {
        el.setAttribute('data-ice-reveal', 'visible');
      }
      return;
    }

    const triggerLine = window.innerHeight * 0.85;
    const toObserve: HTMLDivElement[] = [];

    for (const el of items) {
      if (el.getAttribute('data-ice-reveal') === 'visible') continue;
      const rect = el.getBoundingClientRect();
      if (rect.top < triggerLine) {
        el.setAttribute('data-ice-reveal', 'visible');
      } else {
        el.setAttribute('data-ice-reveal', 'ready');
        toObserve.push(el);
      }
    }

    if (toObserve.length === 0) return;

    const cleanups: Array<() => void> = [];

    const rafId = window.requestAnimationFrame(() => {
      const observer = new IntersectionObserver(
        (entries) => {
          const newlyVisible = entries
            .filter((entry) => entry.isIntersecting)
            .map((entry) => entry.target as HTMLDivElement)
            .sort((a, b) => {
              const ra = a.getBoundingClientRect();
              const rb = b.getBoundingClientRect();
              if (Math.abs(ra.top - rb.top) > 12) return ra.top - rb.top;
              return ra.left - rb.left;
            });

          newlyVisible.forEach((el, batchIdx) => {
            const delayMs = Math.min(batchIdx * staggerMs, 660);
            el.style.setProperty('--ice-delay', `${delayMs}ms`);
            cleanups.push(attachWillChangeCleanup(el));
            el.setAttribute('data-ice-reveal', 'visible');
            observer.unobserve(el);
          });
        },
        {
          rootMargin: '0px 0px -15% 0px',
          threshold: 0.01,
        },
      );

      observerRef.current = observer;
      for (const el of toObserve) {
        observer.observe(el);
      }
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      observerRef.current?.disconnect();
      observerRef.current = null;
      for (const fn of cleanups) fn();
    };
  }, [staggerMs]);

  const registry = useMemo<StaggerRegistry>(
    () => ({
      registerItem: (el: HTMLDivElement) => {
        itemsRef.current.add(el);
        if (observerRef.current) {
          const rect = el.getBoundingClientRect();
          if (prefersReducedMotion() || rect.top < window.innerHeight * 0.85) {
            el.setAttribute('data-ice-reveal', 'visible');
          } else {
            el.setAttribute('data-ice-reveal', 'ready');
            window.requestAnimationFrame(() => {
              observerRef.current?.observe(el);
            });
          }
        }
        return () => {
          itemsRef.current.delete(el);
          observerRef.current?.unobserve(el);
        };
      },
    }),
    [],
  );

  return (
    <StaggerContext.Provider value={registry}>
      <div className={className}>{children}</div>
    </StaggerContext.Provider>
  );
}

export function StaggerItem({
  children,
  className = '',
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  fast?: boolean;
}) {
  const ctx = useContext(StaggerContext);
  const elRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = elRef.current;
    if (!el) return;

    if (ctx) {
      return ctx.registerItem(el);
    }

    // Standalone fallback if StaggerItem is ever rendered outside StaggerGrid
    if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
      el.setAttribute('data-ice-reveal', 'visible');
      return;
    }

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.85) {
      el.setAttribute('data-ice-reveal', 'visible');
      return;
    }

    if (delay > 0) {
      el.style.setProperty('--ice-delay', `${Math.round(delay * 1000)}ms`);
    }
    el.setAttribute('data-ice-reveal', 'ready');

    let observer: IntersectionObserver | null = null;
    let cleanupEnd: (() => void) | null = null;
    const rafId = window.requestAnimationFrame(() => {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              cleanupEnd = attachWillChangeCleanup(el);
              el.setAttribute('data-ice-reveal', 'visible');
              observer?.unobserve(el);
              break;
            }
          }
        },
        { rootMargin: '0px 0px -15% 0px', threshold: 0.01 },
      );
      observer.observe(el);
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      observer?.disconnect();
      cleanupEnd?.();
    };
  }, [ctx, delay]);

  return (
    <div ref={elRef} className={className}>
      {children}
    </div>
  );
}

export function ImageFade({
  children,
  className = '',
  priority = false,
  delay = 0,
  delayStep = 1,
}: {
  children: React.ReactNode;
  className?: string;
  priority?: boolean;
  fast?: boolean;
  delay?: number;
  delayStep?: DelayStep;
}) {
  const ref = useRevealOnScroll('data-ice-image-reveal', delay);

  if (priority) {
    return (
      <div className={`ice-hero-image-enter ${DELAY_CLASS_MAP[delayStep]} ${className}`.trim()}>
        {children}
      </div>
    );
  }

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
