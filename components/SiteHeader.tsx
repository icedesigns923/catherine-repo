'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  ChartNoAxesCombined,
  ChevronDown,
  Factory,
  Menu,
  Package,
  Users,
  Wallet,
  Workflow,
  X,
} from 'lucide-react';
import {
  SERVICES_DROPDOWN_ITEMS,
  ServiceDropdownIcon,
  TOP_NAV_LINKS,
} from '@/lib/routes';
import { trackConversionEvent } from '@/lib/analytics';
import { useFirebase } from './FirebaseProvider';
import { LUXURY_EASE, ScrollProgressBar } from './MotionPrimitives';

const drawerList = {
  hidden: {},
  show: { transition: { staggerChildren: 0.04, delayChildren: 0.04 } },
};

const drawerItem = {
  hidden: { opacity: 0, x: -10, filter: 'blur(4px)' },
  show: {
    opacity: 1,
    x: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.28, ease: LUXURY_EASE },
  },
};

function DropdownCategoryIcon({
  icon,
  className = 'w-4 h-4',
}: {
  icon: ServiceDropdownIcon;
  className?: string;
}) {
  switch (icon) {
    case 'wallet':
      return <Wallet className={className} aria-hidden="true" />;
    case 'package':
      return <Package className={className} aria-hidden="true" />;
    case 'factory':
      return <Factory className={className} aria-hidden="true" />;
    case 'users':
      return <Users className={className} aria-hidden="true" />;
    case 'chart-line':
      return <ChartNoAxesCombined className={className} aria-hidden="true" />;
    case 'workflow':
      return <Workflow className={className} aria-hidden="true" />;
  }
}

export function SiteHeader() {
  const pathname = usePathname();
  const { siteSettings } = useFirebase();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);

  const servicesMenuRef = useRef<HTMLDivElement>(null);
  const servicesButtonRef = useRef<HTMLButtonElement>(null);
  const firstMenuItemRef = useRef<HTMLAnchorElement>(null);
  const closeTimerRef = useRef<number | null>(null);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const openServicesMenu = useCallback(() => {
    clearCloseTimer();
    setServicesOpen(true);
    setHoveredHref('/services');
  }, [clearCloseTimer]);

  const scheduleCloseServicesMenu = useCallback(() => {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setServicesOpen(false);
      setHoveredHref((prev) => (prev === '/services' ? null : prev));
    }, 140);
  }, [clearCloseTimer]);

  const closeAllMenus = useCallback(() => {
    clearCloseTimer();
    setServicesOpen(false);
    setMobileOpen(false);
    setMobileServicesOpen(false);
    setHoveredHref(null);
  }, [clearCloseTimer]);

  // Cleanup hover timeout on unmount
  useEffect(() => clearCloseTimer, [clearCloseTimer]);

  // Glass deepens once content scrolls beneath the header
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close desktop Services dropdown on click outside or Escape
  useEffect(() => {
    if (!servicesOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (servicesMenuRef.current && !servicesMenuRef.current.contains(event.target as Node)) {
        setServicesOpen(false);
        setHoveredHref(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        const focusInside = Boolean(
          servicesMenuRef.current?.contains(document.activeElement),
        );
        setServicesOpen(false);
        setHoveredHref(null);
        if (focusInside) {
          servicesButtonRef.current?.focus();
        }
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [servicesOpen]);

  const isDashboardRoute = pathname?.startsWith('/admin') || pathname?.startsWith('/portal');
  if (isDashboardRoute) {
    return null;
  }

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-[background-color,box-shadow,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] backdrop-blur-xl backdrop-saturate-[1.8] ${
        scrolled || mobileOpen
          ? 'bg-white/82 border-white/60 shadow-[0_1px_0_rgba(4,47,94,0.06),0_10px_30px_-12px_rgba(4,47,94,0.18)]'
          : 'bg-white/92 border-slate-200/70 shadow-none'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4 lg:gap-5 xl:gap-8">
        {/* Official Brand Lockup */}
        <Link
          prefetch={false}
          href="/"
          onClick={closeAllMenus}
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

        {/* Primary Desktop Navigation with Services Mega-Dropdown & Sliding Glass Pill */}
        <nav
          aria-label="Primary Navigation"
          onMouseLeave={() => {
            if (!servicesOpen) setHoveredHref(null);
          }}
          className="hidden lg:flex items-center gap-1 xl:gap-1.5 text-sm font-medium text-slate-600"
        >
          {TOP_NAV_LINKS.map((link) => {
            const isAnchorLink = link.href.startsWith('/#');
            const active = isAnchorLink
              ? false
              : pathname === link.href || (link.href !== '/' && pathname?.startsWith(link.href));
            const hovered = hoveredHref === link.href || (link.hasDropdown && servicesOpen);

            if (link.hasDropdown) {
              return (
                <div
                  key={link.href}
                  ref={servicesMenuRef}
                  className="relative flex items-center"
                  onMouseEnter={openServicesMenu}
                  onMouseLeave={scheduleCloseServicesMenu}
                  onBlur={(event) => {
                    if (!servicesMenuRef.current?.contains(event.relatedTarget as Node)) {
                      setServicesOpen(false);
                      setHoveredHref(null);
                    }
                  }}
                >
                  <button
                    ref={servicesButtonRef}
                    type="button"
                    aria-expanded={servicesOpen}
                    aria-haspopup="true"
                    aria-controls="desktop-services-dropdown"
                    onClick={() => setServicesOpen((prev) => !prev)}
                    onFocus={() => setHoveredHref(link.href)}
                    onKeyDown={(event) => {
                      if (event.key === 'ArrowDown') {
                        event.preventDefault();
                        openServicesMenu();
                        window.requestAnimationFrame(() => {
                          firstMenuItemRef.current?.focus();
                        });
                      }
                    }}
                    className={`relative inline-flex items-center gap-1 whitespace-nowrap shrink-0 px-3 xl:px-3.5 py-2 rounded-full transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#042F5E] ${
                      active || servicesOpen ? 'text-[#042F5E] font-semibold' : 'hover:text-[#042F5E]'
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
                    <ChevronDown
                      className={`relative w-3.5 h-3.5 transition-transform duration-200 ${
                        servicesOpen ? 'rotate-180 text-[#0CA42D]' : 'text-slate-500'
                      }`}
                      aria-hidden="true"
                    />
                    {active && (
                      <motion.span
                        layoutId="header-active-underline"
                        transition={{ duration: 0.3, ease: LUXURY_EASE }}
                        className="absolute left-2.5 right-2.5 xl:left-3.5 xl:right-3.5 -bottom-px h-0.5 bg-gradient-to-r from-[#0CA42D] to-[#34D663] rounded-full shadow-[0_0_10px_rgba(12,164,45,0.55)]"
                      />
                    )}
                  </button>

                  {/* Hover-safe bridge + Elevated White Dropdown Panel */}
                  <AnimatePresence>
                    {servicesOpen && (
                      <motion.div
                        id="desktop-services-dropdown"
                        role="region"
                        aria-label="Services menu"
                        initial={{ opacity: 0, y: 8, scale: 0.985 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.985 }}
                        transition={{ duration: 0.18, ease: LUXURY_EASE }}
                        className="absolute left-1/2 -translate-x-1/2 top-full pt-3 z-50 w-[620px] xl:w-[660px]"
                      >
                        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_24px_48px_-14px_rgba(4,47,94,0.2),0_6px_16px_-4px_rgba(4,47,94,0.08)] overflow-hidden">
                          <div className="p-3 grid grid-cols-2 gap-1.5">
                            {SERVICES_DROPDOWN_ITEMS.map((item, idx) => (
                              <Link
                                key={item.id}
                                ref={idx === 0 ? firstMenuItemRef : undefined}
                                prefetch={false}
                                href={item.href}
                                onClick={closeAllMenus}
                                className="group/item flex items-start gap-3.5 rounded-xl p-3 transition-all duration-200 hover:bg-[#F3F6F9] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#042F5E]"
                              >
                                <span className="w-9 h-9 rounded-lg bg-[#0CA42D]/10 text-[#0CA42D] group-hover/item:bg-[#0CA42D] group-hover/item:text-white flex items-center justify-center shrink-0 transition-colors duration-200">
                                  <DropdownCategoryIcon icon={item.icon} className="w-[18px] h-[18px]" />
                                </span>
                                <span className="min-w-0">
                                  <span className="block text-[13px] font-semibold text-[#042F5E] leading-snug group-hover/item:text-[#042F5E]">
                                    {item.title}
                                  </span>
                                  <span className="block mt-0.5 text-xs text-slate-600 leading-relaxed line-clamp-2">
                                    {item.description}
                                  </span>
                                </span>
                              </Link>
                            ))}
                          </div>

                          <div className="border-t border-slate-100 bg-[#F3F6F9]/80 px-5 py-3 flex items-center justify-between gap-4">
                            <span className="text-xs font-medium text-slate-600">
                              Customised business systems built around how your SME operates
                            </span>
                            <Link
                              prefetch={false}
                              href="/services"
                              onClick={closeAllMenus}
                              className="group/all inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-semibold text-[#042F5E] hover:text-[#0CA42D] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#042F5E] rounded-md"
                            >
                              <span>View All Services</span>
                              <ArrowRight className="w-3.5 h-3.5 text-[#0CA42D] transition-transform duration-200 group-hover/all:translate-x-0.5" />
                            </Link>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            }

            return (
              <Link
                prefetch={false}
                key={link.href}
                href={link.href}
                onMouseEnter={() => {
                  clearCloseTimer();
                  setServicesOpen(false);
                  setHoveredHref(link.href);
                }}
                onFocus={() => setHoveredHref(link.href)}
                onBlur={() => setHoveredHref(null)}
                onClick={closeAllMenus}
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
                    className="absolute left-2.5 right-2.5 xl:left-3.5 xl:right-3.5 -bottom-px h-0.5 bg-gradient-to-r from-[#0CA42D] to-[#34D663] rounded-full shadow-[0_0_10px_rgba(12,164,45,0.55)]"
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
            onClick={() => {
              closeAllMenus();
              trackConversionEvent('consultation_cta', pathname || '/', 'Header CTA');
            }}
            className="btn-shine btn-glow btn-lift group hidden sm:inline-flex items-center justify-center gap-2 px-4 xl:px-5 py-2.5 rounded-full bg-gradient-to-b from-[#10B534] to-[#0A9628] hover:from-[#0CA42D] hover:to-[#098924] text-white text-[13px] xl:text-sm font-semibold whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#042F5E]"
          >
            <span>{siteSettings.primaryCtaLabel || 'Book a Consultation'}</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" />
          </Link>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="glass-chip lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-full text-[#042F5E] hover:bg-white transition-colors duration-200 active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#042F5E]"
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
            transition={{ duration: 0.3, ease: LUXURY_EASE }}
            className="lg:hidden overflow-hidden border-t border-white/60"
          >
            <motion.div
              variants={drawerList}
              initial="hidden"
              animate="show"
              className="max-h-[calc(100dvh-5rem)] overflow-y-auto px-4 py-4 space-y-1.5"
            >
              {TOP_NAV_LINKS.map((link) => {
                const isAnchorLink = link.href.startsWith('/#');
                const active = isAnchorLink
                  ? false
                  : pathname === link.href || (link.href !== '/' && pathname?.startsWith(link.href));

                if (link.hasDropdown) {
                  return (
                    <motion.div key={link.href} variants={drawerItem} className="space-y-1">
                      <button
                        type="button"
                        aria-expanded={mobileServicesOpen}
                        aria-controls="mobile-services-accordion"
                        onClick={() => setMobileServicesOpen((prev) => !prev)}
                        className={`flex items-center justify-between w-full px-4 py-3 rounded-xl text-sm transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#042F5E] ${
                          active || mobileServicesOpen
                            ? 'glass-panel font-semibold text-[#042F5E]'
                            : 'font-medium text-slate-700 hover:bg-white/70 hover:text-[#042F5E]'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span>{link.label}</span>
                          {active && (
                            <span className="w-1.5 h-1.5 rounded-full bg-[#0CA42D] shadow-[0_0_8px_rgba(12,164,45,0.8)]" />
                          )}
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 transition-transform duration-200 ${
                            mobileServicesOpen ? 'rotate-180 text-[#0CA42D]' : 'text-slate-500'
                          }`}
                          aria-hidden="true"
                        />
                      </button>

                      <AnimatePresence initial={false}>
                        {mobileServicesOpen && (
                          <motion.div
                            id="mobile-services-accordion"
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.24, ease: LUXURY_EASE }}
                            className="overflow-hidden"
                          >
                            <div className="bg-white rounded-xl border border-slate-200/90 shadow-sm p-2 space-y-1">
                              {SERVICES_DROPDOWN_ITEMS.map((item) => (
                                <Link
                                  key={item.id}
                                  prefetch={false}
                                  href={item.href}
                                  onClick={closeAllMenus}
                                  className="flex items-start gap-3 px-3 py-2.5 rounded-lg hover:bg-[#F3F6F9] transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#042F5E]"
                                >
                                  <span className="w-8 h-8 rounded-lg bg-[#0CA42D]/10 text-[#0CA42D] flex items-center justify-center shrink-0 mt-0.5">
                                    <DropdownCategoryIcon icon={item.icon} className="w-4 h-4" />
                                  </span>
                                  <span className="min-w-0">
                                    <span className="block text-[13px] font-semibold text-[#042F5E] leading-snug">
                                      {item.title}
                                    </span>
                                    <span className="block mt-0.5 text-xs text-slate-600 leading-snug">
                                      {item.description}
                                    </span>
                                  </span>
                                </Link>
                              ))}

                              <div className="pt-1 mt-1 border-t border-slate-100">
                                <Link
                                  prefetch={false}
                                  href="/services"
                                  onClick={closeAllMenus}
                                  className="flex items-center justify-between px-3 py-2.5 rounded-lg text-[13px] font-semibold text-[#042F5E] hover:bg-[#F3F6F9] hover:text-[#0CA42D] transition-colors"
                                >
                                  <span>View All Services</span>
                                  <ArrowRight className="w-4 h-4 text-[#0CA42D]" />
                                </Link>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                }

                return (
                  <motion.div key={link.href} variants={drawerItem}>
                    <Link
                      prefetch={false}
                      href={link.href}
                      onClick={closeAllMenus}
                      className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#042F5E] ${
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
              <motion.div variants={drawerItem} className="pt-2.5">
                <Link
                  prefetch={false}
                  href="/consultation"
                  onClick={() => {
                    closeAllMenus();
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
