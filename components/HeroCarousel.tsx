'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowRight, Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { trackConversionEvent } from '@/lib/analytics';
import { SafeImage } from './SafeImage';
import { useBrandIntro } from './BrandIntroOverlay';

interface HeroSlide {
  id: string;
  number: string;
  pillar: string;
  shortLabel: string;
  headline: string;
  /** Trailing words of `headline` rendered with the animated brand gradient. */
  headlineAccent: string;
  description: string;
  serviceLabels: readonly [string, string, string];
  imageSrc: string;
  imageAlt: string;
}

const SLIDE_DURATION_MS = 5000;

export const HERO_SLIDES: readonly HeroSlide[] = [
  {
    id: 'financial-management',
    number: '01',
    pillar: 'Financial Management',
    shortLabel: 'Financial Management',
    headline: 'Know Your Numbers. Grow With Confidence.',
    headlineAccent: 'Grow With Confidence.',
    description:
      'We help Nigerian businesses organise their finances, maintain accurate records and understand where their money goes.',
    serviceLabels: ['Bookkeeping', 'Financial Reporting', 'Reconciliation'],
    imageSrc: '/images/hero_slide_financial_1796841979109.jpg',
    imageAlt:
      'Nigerian business owner and accountant reviewing financial reports and accounting analytics on a laptop',
  },
  {
    id: 'inventory-operations',
    number: '02',
    pillar: 'Inventory & Operations',
    shortLabel: 'Inventory & Operations',
    headline: 'Take Control of Your Stock and Operations.',
    headlineAccent: 'Stock and Operations.',
    description:
      'From inventory tracking to production management, we help businesses reduce waste, improve accountability and operate more efficiently.',
    serviceLabels: ['Inventory', 'Production', 'Internal Controls'],
    imageSrc: '/images/hero_slide_inventory_1796841978226.jpg',
    imageAlt:
      'Operations manager auditing neatly organised stock pallets in a modern Nigerian distribution warehouse',
  },
  {
    id: 'business-technology-growth',
    number: '03',
    pillar: 'Business Technology & Growth',
    shortLabel: 'Technology & Growth',
    headline: 'The Right Technology. The Right Support. Better Growth.',
    headlineAccent: 'Better Growth.',
    description:
      'We help businesses choose, implement and use the right digital systems, with practical training and ongoing support.',
    serviceLabels: ['Digital Systems', 'Implementation', 'Staff Training'],
    imageSrc: '/images/hero_slide_technology_1796841978824.jpg',
    imageAlt:
      'African entrepreneurs and business professionals collaborating around a laptop in a modern office',
  },
];

export function HeroCarousel() {
  const pathname = usePathname();
  const { introReady } = useBrandIntro();

  const [activeIndex, setActiveIndex] = useState(0);
  const [slideRevision, setSlideRevision] = useState(0);
  const [isTabHidden, setIsTabHidden] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [loadDeferredSlides, setLoadDeferredSlides] = useState(false);

  const prevIntroReadyRef = useRef(introReady);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const sectionRef = useRef<HTMLElement>(null);

  // Subtle depth parallax as the hero scrolls out of view
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end start'] });
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '16%']);
  const contentY = useTransform(scrollYProgress, [0, 1], ['0px', '70px']);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0.35]);

  // Track prefers-reduced-motion live
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setPrefersReducedMotion(media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

  // Pause rotation cleanly when the browser tab is hidden
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const handleVisibility = () => {
      setIsTabHidden(document.visibilityState !== 'visible');
    };
    handleVisibility();
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  // Re-trigger slide 1 staggered entrance cleanly once the branded intro finishes
  useEffect(() => {
    if (!prevIntroReadyRef.current && introReady) {
      const id = window.setTimeout(() => {
        setSlideRevision((prev) => prev + 1);
      }, 0);
      prevIntroReadyRef.current = introReady;
      return () => window.clearTimeout(id);
    }
    prevIntroReadyRef.current = introReady;
    return undefined;
  }, [introReady]);

  // Lazy-load slides 2 & 3 shortly after slide 1 priority load settles
  useEffect(() => {
    if (!introReady || loadDeferredSlides) return;
    const id = window.setTimeout(() => {
      setLoadDeferredSlides(true);
    }, 450);
    return () => window.clearTimeout(id);
  }, [introReady, loadDeferredSlides]);

  const goToSlide = useCallback((nextIndex: number) => {
    const normalized = (nextIndex + HERO_SLIDES.length) % HERO_SLIDES.length;
    setLoadDeferredSlides(true);
    setActiveIndex(normalized);
    setSlideRevision((prev) => prev + 1);
  }, []);

  const goNext = useCallback(() => {
    goToSlide(activeIndex + 1);
  }, [activeIndex, goToSlide]);

  const goPrev = useCallback(() => {
    goToSlide(activeIndex - 1);
  }, [activeIndex, goToSlide]);

  const isAutoRotationActive = introReady && !prefersReducedMotion && !isTabHidden;

  // Automatic continuous 5-second rotation; resets cleanly on every manual slide change
  useEffect(() => {
    if (!isAutoRotationActive) return;

    const timeoutId = window.setTimeout(() => {
      setLoadDeferredSlides(true);
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
      setSlideRevision((prev) => prev + 1);
    }, SLIDE_DURATION_MS);

    return () => window.clearTimeout(timeoutId);
  }, [isAutoRotationActive, activeIndex, slideRevision]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    } else if (e.key === 'Home') {
      e.preventDefault();
      goToSlide(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      goToSlide(HERO_SLIDES.length - 1);
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    if (!touchStartRef.current) return;
    const touch = e.changedTouches[0];
    if (!touch) return;

    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) {
        goNext();
      } else {
        goPrev();
      }
    }
  };

  const activeSlide = HERO_SLIDES[activeIndex];
  const shouldAnimateContent = introReady && !prefersReducedMotion;
  const accent = activeSlide.headline.endsWith(activeSlide.headlineAccent)
    ? activeSlide.headlineAccent
    : '';
  const headlineLead = activeSlide.headline.slice(0, activeSlide.headline.length - accent.length);

  return (
    <section
      ref={sectionRef}
      data-spotlight
      aria-roledescription="carousel"
      aria-label="ICE Digital Services featured solutions"
      onKeyDown={handleKeyDown}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative overflow-hidden bg-[#042F5E] text-white border-b border-[#032245] min-h-[580px] sm:min-h-[610px] lg:min-h-[650px] xl:min-h-[690px] flex flex-col justify-between select-none"
    >
      {/* Background Slide Layers */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
        style={prefersReducedMotion ? undefined : { y: bgY }}
      >
        {HERO_SLIDES.map((slide, idx) => {
          const isActive = idx === activeIndex;
          const shouldRenderImage = idx === 0 || isActive || loadDeferredSlides;

          return (
            <div
              key={slide.id}
              className={`absolute inset-0 transition-opacity ${
                prefersReducedMotion
                  ? 'duration-150'
                  : 'duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]'
              } ${isActive ? 'opacity-100 z-[1]' : 'opacity-0 z-0'}`}
            >
              {shouldRenderImage && (
                <div
                  key={isActive ? `${slide.id}-bg-${slideRevision}` : slide.id}
                  className={`absolute inset-0 ${
                    isActive && shouldAnimateContent ? 'ice-carousel-bg-zoom' : ''
                  } ${!isAutoRotationActive ? 'ice-carousel-paused' : ''}`}
                >
                  <SafeImage
                    src={slide.imageSrc}
                    alt={slide.imageAlt}
                    fill
                    priority={idx === 0}
                    loading="eager"
                    sizes="100vw"
                    className="object-cover object-center sm:object-[62%_center]"
                  />
                </div>
              )}
            </div>
          );
        })}

        {/* Multi-layered deep navy contrast scrims for crisp WCAG AA+ readability */}
        <div className="absolute inset-0 z-[2] bg-gradient-to-r from-[#042F5E]/96 via-[#042F5E]/84 to-[#042F5E]/62 lg:via-[#042F5E]/76 lg:to-[#042F5E]/22" />
        <div className="absolute inset-0 z-[2] bg-gradient-to-t from-[#032245]/92 via-[#042F5E]/15 to-[#042F5E]/40" />
      </motion.div>

      {/* Ambient aurora, architectural grid and cursor-following glow */}
      <div className="ice-hero-decor z-[3]" aria-hidden="true" />
      <div className="ice-hero-spot z-[3]" aria-hidden="true" />

      {/* Main Slide Content */}
      <motion.div
        style={prefersReducedMotion ? undefined : { y: contentY, opacity: contentOpacity }}
        className="relative z-10 flex-1 flex items-center w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10 sm:pt-20 sm:pb-14"
      >
        <div
          key={`slide-content-${activeSlide.id}-${slideRevision}`}
          role="group"
          aria-roledescription="slide"
          aria-label={`Slide ${activeIndex + 1} of ${HERO_SLIDES.length}: ${activeSlide.pillar}`}
          aria-live={!isAutoRotationActive ? 'polite' : 'off'}
          className={`w-full max-w-2xl lg:max-w-[660px] select-text ${
            !introReady ? 'opacity-0' : ''
          }`}
        >
          {/* Quiet editorial slide kicker */}
          <div
            className={`glass-chip-dark inline-flex items-center gap-2.5 pl-2 pr-4 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold tracking-[0.14em] text-[#5BE07F] uppercase ${
              shouldAnimateContent ? 'ice-carousel-kicker' : ''
            }`}
          >
            <span className="relative flex w-2 h-2 ml-1 shrink-0" aria-hidden="true">
              <span className="absolute inset-0 rounded-full bg-[#34D663] opacity-75 motion-safe:animate-ping" />
              <span className="relative w-2 h-2 rounded-full bg-[#34D663]" />
            </span>
            <span>{activeSlide.pillar}</span>
          </div>

          {/* Primary Slide Headline */}
          <h1
            className={`mt-5 text-[2rem] sm:text-4xl lg:text-[56px] font-bold tracking-[-0.025em] text-white leading-[1.06] ${
              shouldAnimateContent ? 'ice-carousel-headline' : ''
            }`}
            style={{ textWrap: 'balance' }}
          >
            {headlineLead}
            {accent && <span className="text-gradient-brand">{accent}</span>}
          </h1>

          {/* Supporting Description */}
          <p
            className={`mt-5 text-base sm:text-lg text-slate-200 leading-relaxed max-w-xl ${
              shouldAnimateContent ? 'ice-carousel-copy' : ''
            }`}
          >
            {activeSlide.description}
          </p>

          {/* Dual CTAs on Every Slide */}
          <div
            className={`mt-8 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3.5 sm:gap-4 ${
              shouldAnimateContent ? 'ice-carousel-cta' : ''
            }`}
          >
            <Link
              prefetch={false}
              href="/services"
              onClick={() =>
                trackConversionEvent(
                  'consultation_cta',
                  pathname || '/',
                  `Hero Slide ${activeSlide.number}: Explore Our Services`,
                )
              }
              className="btn-shine btn-glow btn-lift group inline-flex items-center justify-center gap-2.5 px-6 sm:px-7 py-3.5 rounded-full bg-[#0CA42D] hover:bg-[#098924] text-white text-sm sm:text-[15px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#042F5E] whitespace-nowrap shrink-0"
            >
              <span>Explore Our Services</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>

            <Link
              prefetch={false}
              href="/consultation"
              onClick={() =>
                trackConversionEvent(
                  'consultation_cta',
                  pathname || '/',
                  `Hero Slide ${activeSlide.number}: Book a Consultation`,
                )
              }
              className="btn-lift inline-flex items-center justify-center gap-2 px-6 sm:px-7 py-3.5 rounded-full bg-transparent border border-white/85 hover:bg-white text-white hover:text-[#042F5E] text-sm sm:text-[15px] font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#042F5E] whitespace-nowrap shrink-0"
            >
              <span>Book a Consultation</span>
            </Link>
          </div>

          {/* Supporting Service Labels */}
          <ul
            aria-label="Included services"
            className={`mt-9 flex flex-wrap items-center gap-2 sm:gap-2.5 text-xs sm:text-[13px] font-medium text-slate-100 tracking-wide ${
              shouldAnimateContent ? 'ice-carousel-labels' : ''
            }`}
          >
            {activeSlide.serviceLabels.map((label) => (
              <li
                key={label}
                className="glass-chip-dark inline-flex items-center gap-1.5 pl-2 pr-3 py-1.5 rounded-full"
              >
                <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#0CA42D]/25 text-[#5BE07F]">
                  <Check className="w-3 h-3" strokeWidth={3} aria-hidden="true" />
                </span>
                <span>{label}</span>
              </li>
            ))}
          </ul>
        </div>
      </motion.div>

      {/* Bottom Architectural Carousel Controls Bar */}
      <div className="relative z-10 w-full border-t border-white/10 bg-[#021B38]/45 backdrop-blur-2xl backdrop-saturate-150 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 sm:py-4 flex items-center justify-between gap-4 sm:gap-8">
          {/* Three Subtle Non-Numerical Short Progress Indicators */}
          <div
            role="tablist"
            aria-label="Choose a hero slide"
            className="grid grid-cols-3 gap-3 sm:gap-4 w-44 sm:w-56"
          >
            {HERO_SLIDES.map((slide, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={slide.pillar}
                  onClick={() => goToSlide(idx)}
                  className="group min-h-[44px] flex items-center py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0CA42D] rounded cursor-pointer"
                >
                  {/* Short Progress Line */}
                  <span
                    className={`block h-[3.5px] w-full rounded-full overflow-hidden transition-colors duration-200 ${
                      isActive
                        ? 'bg-white/20'
                        : 'bg-white/25 group-hover:bg-white/45'
                    }`}
                  >
                    {isActive ? (
                      prefersReducedMotion ? (
                        <span className="block h-full w-full rounded-full bg-[#0CA42D]" />
                      ) : (
                        <span
                          key={`progress-${slide.id}-${slideRevision}`}
                          className={`block h-full w-full rounded-full bg-[#0CA42D] shadow-[0_0_8px_rgba(12,164,45,0.65)] ${
                            introReady ? 'ice-carousel-progress-bar' : 'scale-x-0'
                          } ${!isAutoRotationActive ? 'ice-carousel-paused' : ''}`}
                        />
                      )
                    ) : null}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Previous and Next Arrows Only */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous slide"
              className="glass-chip-dark group/arrow w-11 h-11 rounded-full hover:bg-white/20 hover:border-white/30 text-white flex items-center justify-center transition-[background-color,border-color,transform] duration-300 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0CA42D] cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5 transition-transform duration-300 group-hover/arrow:-translate-x-0.5" />
            </button>

            <button
              type="button"
              onClick={goNext}
              aria-label="Next slide"
              className="glass-chip-dark group/arrow w-11 h-11 rounded-full hover:bg-white/20 hover:border-white/30 text-white flex items-center justify-center transition-[background-color,border-color,transform] duration-300 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0CA42D] cursor-pointer"
            >
              <ChevronRight className="w-5 h-5 transition-transform duration-300 group-hover/arrow:translate-x-0.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
