'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Menu, X } from 'lucide-react';
import { TOP_NAV_LINKS } from '@/lib/routes';
import { trackConversionEvent } from '@/lib/analytics';
import { useFirebase } from './FirebaseProvider';
import { LUXURY_EASE, ScrollProgressBar } from './MotionPrimitives';

const drawerList = {
  hidden: {},
  show: { transition: { staggerChildren: 0.045, delayChildren: 0.05 } },
};

const drawerItem = {
  hidden: { opacity: 0, x: -10, filter: 'blur(4px)' },
  show: { opacity: 1, x: 0, filter: 'blur(0px)', transition: { duration: 0.32, ease: LUXURY_EASE } },
};

export function SiteHeader() {
  const pathname = usePathname();
  const { siteSettings } = useFirebase();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);

  // Glass deepens once content scrolls beneath the header
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isDashboardRoute = pathname?.startsWith('/admin') || pathname?.startsWith('/portal');
  if (isDashboardRoute) {
    return null;
  }

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-[background-color,box-shadow,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] backdrop-blur-xl backdrop-saturate-[1.8] ${
        scrolled || mobileOpen
          ? 'bg-white/72 border-white/60 shadow-[0_1px_0_rgba(4,47,94,0.06),0_10px_30px_-12px_rgba(4,47,94,0.18)]'
          : 'bg-white/90 border-slate-200/70 shadow-none'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4 lg:gap-8">
        {/* Official Brand Lockup */}
        <Link
          prefetch={false}
          href="/"
          className="group flex items-center gap-3 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#042F5E] rounded-md"
        >
          <span className="relative shrink-0">
            <span
              aria-hidden="true"
              className="absolute -inset-1.5 rounded-xl bg-[#0CA42D]/0 blur-md transition-colors duration-500 group-hover:bg-[#0CA42D]/20"
            />
            <Image
              src="/images/ice-logo.png"
              alt="ICE Digital Services Logo"
              width={42}
              height={42}
              className="relative w-10 h-10 sm:w-10.5 sm:h-10.5 aspect-square object-contain transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-[1.06] group-hover:-rotate-3"
              priority
            />
          </span>
          <div className="flex flex-col leading-none">
            <span className="font-[family-name:var(--font-plus-jakarta)] text-base sm:text-lg font-bold tracking-tight text-[#042F5E] whitespace-nowrap">
              ICE Digital Services
            </span>
            <span className="hidden sm:block mt-1 text-[10px] font-semibold tracking-[0.18em] text-[#0CA42D] uppercase whitespace-nowrap">
              SYSTEMS | SUPPORT | GROWTH
            </span>
          </div>
        </Link>

        {/* Primary Desktop Navigation with sliding glass hover pill */}
        <nav
          aria-label="Primary Navigation"
          onMouseLeave={() => setHoveredHref(null)}
          className="hidden lg:flex items-center gap-1 xl:gap-1.5 text-sm font-medium text-slate-600"
        >
          {TOP_NAV_LINKS.map((link) => {
            const active =
              pathname === link.href || (link.href !== '/' && pathname?.startsWith(link.href));
            const hovered = hoveredHref === link.href;
            return (
              <Link
                prefetch={false}
                key={link.href}
                href={link.href}
                onMouseEnter={() => setHoveredHref(link.href)}
                onFocus={() => setHoveredHref(link.href)}
                onBlur={() => setHoveredHref(null)}
                className={`relative whitespace-nowrap shrink-0 px-3 xl:px-3.5 py-2 rounded-full transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#042F5E] ${
                  active ? 'text-[#042F5E] font-semibold' : 'hover:text-[#042F5E]'
                }`}
              >
                {hovered && (
                  <motion.span
                    layoutId="header-hover-pill"
                    aria-hidden="true"
                    transition={{ type: 'spring', stiffness: 420, damping: 34, mass: 0.6 }}
                    className="absolute inset-0 rounded-full bg-[#042F5E]/[0.06] ring-1 ring-inset ring-[#042F5E]/[0.06]"
                  />
                )}
                <span className="relative">{link.label}</span>
                {active && (
                  <motion.span
                    layoutId="header-active-underline"
                    transition={{ duration: 0.3, ease: LUXURY_EASE }}
                    className="absolute left-3 right-3 xl:left-3.5 xl:right-3.5 -bottom-px h-0.5 bg-gradient-to-r from-[#0CA42D] to-[#34D663] rounded-full shadow-[0_0_10px_rgba(12,164,45,0.55)]"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Primary Action & Mobile Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            prefetch={false}
            href="/consultation"
            onClick={() => trackConversionEvent('consultation_cta', pathname || '/', 'Header CTA')}
            className="btn-shine btn-glow btn-lift group hidden sm:inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-b from-[#10B534] to-[#0A9628] hover:from-[#0CA42D] hover:to-[#098924] text-white text-sm font-semibold whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#042F5E]"
          >
            <span>{siteSettings.primaryCtaLabel || 'Book a Consultation'}</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" />
          </Link>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="glass-chip lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-full text-[#042F5E] hover:bg-white transition-colors duration-200 active:scale-95 cursor-pointer"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={mobileOpen ? 'close' : 'open'}
                initial={{ opacity: 0, rotate: -90, scale: 0.6 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: 90, scale: 0.6 }}
                transition={{ duration: 0.18, ease: LUXURY_EASE }}
                className="inline-flex"
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
      </div>

      {/* Reading progress hairline */}
      <ScrollProgressBar className="absolute left-0 right-0 -bottom-px" />

      {/* Responsive Tablet & Mobile Glass Navigation Drawer */}
      <AnimatePresence initial={false}>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.32, ease: LUXURY_EASE }}
            className="lg:hidden overflow-hidden border-t border-white/60"
          >
            <motion.div
              variants={drawerList}
              initial="hidden"
              animate="show"
              className="px-4 py-4 space-y-1.5"
            >
              {TOP_NAV_LINKS.map((link) => {
                const active =
                  pathname === link.href || (link.href !== '/' && pathname?.startsWith(link.href));
                return (
                  <motion.div key={link.href} variants={drawerItem}>
                    <Link
                      prefetch={false}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm transition-colors duration-150 ${
                        active
                          ? 'glass-panel font-semibold text-[#042F5E]'
                          : 'font-medium text-slate-700 hover:bg-white/70 hover:text-[#042F5E]'
                      }`}
                    >
                      <span>{link.label}</span>
                      {active && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#0CA42D] shadow-[0_0_8px_rgba(12,164,45,0.8)]" />
                      )}
                    </Link>
                  </motion.div>
                );
              })}
              <motion.div variants={drawerItem}>
                <Link
                  prefetch={false}
                  href="/portal"
                  onClick={() => setMobileOpen(false)}
                  className="block px-4 py-3 rounded-xl text-sm font-medium text-slate-600 hover:bg-white/70 transition-colors duration-150"
                >
                  Client Portal
                </Link>
              </motion.div>
              <motion.div variants={drawerItem} className="pt-2.5">
                <Link
                  prefetch={false}
                  href="/consultation"
                  onClick={() => {
                    setMobileOpen(false);
                    trackConversionEvent('consultation_cta', pathname || '/', 'Mobile Header CTA');
                  }}
                  className="btn-shine btn-glow flex items-center justify-center gap-2 w-full px-4 py-3.5 rounded-xl bg-gradient-to-b from-[#10B534] to-[#0A9628] text-white text-sm font-semibold"
                >
                  <span>{siteSettings.primaryCtaLabel || 'Book a Consultation'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
