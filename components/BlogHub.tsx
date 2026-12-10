'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Search, ArrowRight, BookOpen } from 'lucide-react';
import { CategorySeed } from '@/lib/content';
import { PublicPost } from '@/lib/public-firestore';
import { SafeImage } from './SafeImage';
import { HeroFade, RevealSection, StaggerGrid, StaggerItem } from './MotionPrimitives';

export function BlogHub({
  initialPosts,
  initialCategories,
}: {
  initialPosts: PublicPost[];
  initialCategories: CategorySeed[];
}) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const categorySet = new Set<string>(initialCategories.map((c) => c.name).filter(Boolean));
  for (const post of initialPosts) {
    if (post.categoryName) categorySet.add(post.categoryName);
  }
  const categoryNames = ['All', ...Array.from(categorySet)];

  const filteredPosts = initialPosts.filter((post) => {
    const matchesCategory =
      selectedCategory === 'All' || post.categoryName === selectedCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      post.title.toLowerCase().includes(q) ||
      post.excerpt.toLowerCase().includes(q) ||
      post.categoryName.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="bg-white">
      <section className="ice-aurora relative overflow-hidden bg-[#042F5E] text-white border-b border-[#032245] py-14 lg:py-18">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <HeroFade delayStep={0}>
            <div className="glass-chip-dark inline-flex items-center gap-2.5 pl-3 pr-4 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold tracking-[0.18em] text-[#5BE07F] uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-[#34D663] shadow-[0_0_8px_rgba(52,214,99,0.9)]" />
              <span>Blog &amp; SME Resources</span>
            </div>
            <h1
              className="mt-3 text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-white max-w-3xl leading-[1.15]"
              style={{ textWrap: 'balance' }}
            >
              Practical guides on bookkeeping, inventory, production, and business controls.
            </h1>
          </HeroFade>
          <HeroFade delayStep={1}>
            <p className="mt-3 text-base text-slate-200 max-w-2xl">
              Written specifically for Nigerian SME owners, finance clerks, storekeepers, and production leads.
            </p>
          </HeroFade>

          {/* Search & Category Controls */}
          <HeroFade delayStep={2} className="mt-8 flex flex-col lg:flex-row gap-4 lg:items-center justify-between">
            <div className="relative max-w-md w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                aria-label="Search articles"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search articles by topic or keyword..."
                className="w-full rounded-lg border border-white/20 bg-white pl-10 pr-4 py-2.5 text-sm text-[#042F5E] placeholder:text-slate-400 focus:border-[#0CA42D] focus:outline-none transition-colors duration-150"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {categoryNames.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-[#0CA42D] text-white shadow-sm'
                      : 'bg-white/10 border border-white/20 text-slate-100 hover:bg-white/20'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </HeroFade>
        </div>
      </section>

      {/* Checklist Lead Banner */}
      <section className="border-b border-slate-200 bg-white py-6">
        <RevealSection fast className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="glass-subtle rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <BookOpen className="w-5 h-5 text-[#0CA42D] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-[#042F5E]">
                  Downloadable: Nigerian SME Business Records Checklist
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  Run a 20-point self-audit on daily POS reconciliations, physical stock counts, and batch production logs.
                </p>
              </div>
            </div>
            <Link
              prefetch={false}
              href="/checklist"
              className="btn-shine btn-glow btn-lift inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-gradient-to-b from-[#10B534] to-[#0A9628] hover:from-[#0CA42D] hover:to-[#098924] text-white text-xs font-semibold whitespace-nowrap shrink-0"
            >
              <span>Open Checklist</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </RevealSection>
      </section>

      {/* Articles Grid */}
      <section className="ice-ambient py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {filteredPosts.length === 0 ? (
            <div
              key="empty"
              className="ice-card-swap glass-subtle rounded-2xl p-10 text-center"
            >
              <p className="text-base font-semibold text-[#042F5E]">
                {initialPosts.length === 0 ? 'No published articles yet' : 'No matching articles found'}
              </p>
              <p className="mt-1 text-sm text-slate-600">
                {initialPosts.length === 0
                  ? 'New operational guides and playbooks will appear here once published.'
                  : 'Try clearing your search or selecting a different category.'}
              </p>
              {initialPosts.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('All');
                    setSearchQuery('');
                  }}
                  className="mt-4 px-4 py-2 rounded-lg bg-[#042F5E] hover:bg-[#032245] text-white text-xs font-semibold transition-all duration-200 active:scale-[0.98] cursor-pointer"
                >
                  Reset Filters
                </button>
              )}
            </div>
          ) : (
            <StaggerGrid
              key={selectedCategory}
              fast
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {filteredPosts.map((post) => (
                <StaggerItem key={post.slug} className="flex">
                  <Link
                    prefetch={false}
                    href={`/blog/${post.slug}`}
                    className="group w-full glass-panel glass-interactive glass-spotlight rounded-2xl flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative h-44 bg-[#F3F6F9] overflow-hidden rounded-t-[15px]">
                        <SafeImage
                          src={post.featuredImage}
                          alt={post.featuredImageAlt}
                          fill
                          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      </div>
                      <div className="p-5">
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <span className="font-semibold text-[#0CA42D]">{post.categoryName}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{post.publishedAt}</span>
                          <span aria-hidden="true">·</span>
                          <span>{post.readTime}</span>
                        </div>
                        <h2 className="mt-2 text-base font-bold text-[#042F5E] group-hover:text-[#0CA42D] transition-colors duration-200 leading-snug">
                          {post.title}
                        </h2>
                        <p className="mt-2 text-sm text-slate-600 line-clamp-3 leading-relaxed">
                          {post.excerpt}
                        </p>
                      </div>
                    </div>
                    <div className="px-5 pb-5 pt-2 flex items-center gap-1.5 text-xs font-semibold text-[#042F5E] group-hover:text-[#0CA42D] transition-colors duration-200">
                      <span>Read full guide</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                    </div>
                  </Link>
                </StaggerItem>
              ))}
            </StaggerGrid>
          )}
        </div>
      </section>
    </div>
  );
}
