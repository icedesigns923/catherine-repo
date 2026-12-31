'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { PublicPost, PublicService } from '@/lib/public-firestore';
import { SafeImage } from './SafeImage';
import { VideoEmbed } from './VideoEmbed';
import {
  HeroFade,
  ImageFade,
  RevealSection,
  SectionHeaderReveal,
  StaggerGrid,
  StaggerItem,
} from './MotionPrimitives';

function renderSafeArticleBlocks(body: string) {
  const blocks = body.split(/\n\n+/);
  return blocks.map((block, idx) => {
    const trimmed = block.trim();
    if (!trimmed) return null;
    if (trimmed.startsWith('### ')) {
      return (
        <h2 key={idx} className="text-xl font-bold text-[#042F5E] mt-8 mb-3">
          {trimmed.slice(4)}
        </h2>
      );
    }
    if (trimmed.startsWith('## ')) {
      return (
        <h2 key={idx} className="text-2xl font-bold text-[#042F5E] mt-8 mb-3">
          {trimmed.slice(3)}
        </h2>
      );
    }
    if (trimmed.split('\n').every((line) => line.trim().startsWith('- ') || /^\d+\.\s/.test(line.trim()))) {
      const items = trimmed.split('\n').map((line) => line.trim().replace(/^(- |\d+\.\s)/, ''));
      return (
        <ul key={idx} className="list-disc pl-6 space-y-2 my-4 text-slate-700 leading-relaxed">
          {items.map((item, i) => (
            <li key={i}>{item.replace(/\*\*/g, '')}</li>
          ))}
        </ul>
      );
    }
    return (
      <p key={idx} className="text-base text-slate-700 leading-relaxed my-4">
        {trimmed.replace(/\*\*/g, '')}
      </p>
    );
  });
}

export function BlogArticleView({
  post,
  relatedService,
  relatedPosts,
}: {
  post: PublicPost;
  relatedService: PublicService | null;
  relatedPosts: PublicPost[];
}) {
  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.metaDescription || post.excerpt,
    author: { '@type': 'Organization', name: post.authorName },
    datePublished: post.publishedAt,
    publisher: { '@type': 'Organization', name: 'ICE Digital Services' },
  };

  return (
    <article className="bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <header className="ice-aurora relative overflow-hidden bg-[#042F5E] text-white border-b border-[#032245] py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <HeroFade delayStep={0}>
            <Link
              prefetch={false}
              href="/blog"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-300 hover:text-white transition-colors duration-150"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Blog</span>
            </Link>

            <div className="mt-5 flex flex-wrap items-center gap-2 text-xs text-slate-300">
              <span className="font-semibold text-[#0CA42D]">{post.categoryName}</span>
              <span aria-hidden="true">·</span>
              <span>By {post.authorName}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{post.publishedAt}</span>
              <span aria-hidden="true">·</span>
              <span>{post.readTime}</span>
            </div>

            <h1
              className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-white leading-tight"
              style={{ textWrap: 'balance' }}
            >
              {post.title}
            </h1>
          </HeroFade>
          <HeroFade delayStep={1}>
            <p className="mt-4 text-base sm:text-lg text-slate-200 leading-relaxed">
              {post.excerpt}
            </p>
          </HeroFade>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <ImageFade
          priority
          className="relative h-64 sm:h-80 rounded-xl overflow-hidden border border-slate-200 bg-[#F3F6F9] mb-8"
        >
          <SafeImage
            src={post.featuredImage}
            alt={post.featuredImageAlt}
            fill
            priority
            className="object-cover"
          />
        </ImageFade>

        {post.videoUrl && <div className="mb-8 -mt-2"><VideoEmbed videoUrl={post.videoUrl} title={post.title} /></div>}

        <RevealSection className="max-w-none">{renderSafeArticleBlocks(post.body)}</RevealSection>

        {relatedService && (
          <RevealSection fast className="mt-12 glass-subtle rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <p className="text-xs font-semibold text-[#0CA42D] uppercase tracking-wider">
                Related Service
              </p>
              <h2 className="mt-1 text-xl font-bold text-[#042F5E]">{relatedService.title}</h2>
              <p className="mt-1.5 text-sm text-slate-600 max-w-xl">{relatedService.summary}</p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                prefetch={false}
                href={`/services/${relatedService.slug}`}
                className="px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-[#042F5E] text-sm font-semibold hover:bg-slate-50 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] whitespace-nowrap"
              >
                Service Scope
              </Link>
              <Link
                prefetch={false}
                href={`/consultation?service=${encodeURIComponent(relatedService.title)}`}
                className="btn-shine btn-glow btn-lift inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-gradient-to-b from-[#10B534] to-[#0A9628] hover:from-[#0CA42D] hover:to-[#098924] text-white text-sm font-semibold whitespace-nowrap"
              >
                <span>Book Consultation</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </RevealSection>
        )}

        {relatedPosts.length > 0 && (
          <div className="mt-14 pt-10 border-t border-slate-200">
            <SectionHeaderReveal>
              <h2 className="ice-seq-title text-xl font-bold text-[#042F5E]">More SME Guides</h2>
            </SectionHeaderReveal>
            <StaggerGrid fast className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-5">
              {relatedPosts.map((rp) => (
                <StaggerItem key={rp.slug} className="flex">
                  <Link
                    prefetch={false}
                    href={`/blog/${rp.slug}`}
                    className="w-full glass-panel glass-interactive glass-spotlight rounded-2xl p-4"
                  >
                    <p className="text-xs font-semibold text-[#0CA42D]">{rp.categoryName}</p>
                    <p className="mt-1.5 text-sm font-bold text-[#042F5E] leading-snug">{rp.title}</p>
                  </Link>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        )}
      </div>
    </article>
  );
}
