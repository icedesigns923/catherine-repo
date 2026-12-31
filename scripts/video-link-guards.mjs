// Video link guards: YouTube/Vimeo only, optional, no autoplay, rules gate.
// Run: node scripts/video-link-guards.mjs
import { readFileSync } from 'node:fs';
const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const lib = read('../lib/video-link.ts');
const embed = read('../components/VideoEmbed.tsx');
const rules = read('../firestore.rules');
const portfolioAdmin = read('../components/admin/AdminPortfolio.tsx');
const contentAdmin = read('../components/admin/AdminContentManager.tsx');
const portfolioPage = read('../app/portfolio/[slug]/page.tsx');
const blogView = read('../components/BlogArticleView.tsx');
const pub = read('../lib/public-firestore.ts');
const checks = [
  ['lib: youtube-nocookie embed', lib.includes('youtube-nocookie.com/embed/')],
  ['lib: vimeo player embed', lib.includes('player.vimeo.com/video/')],
  ['lib: https only', lib.includes("url.protocol !== 'https:'")],
  ['lib: blank allowed', lib.includes("if (!raw.trim()) return null")],
  ['lib: other hosts refused', lib.includes('return null;\n}') && !lib.includes('autoplay')],
  ['embed: no autoplay, lazy', !embed.includes('autoplay=') && !embed.includes('allow="autoplay') && embed.includes('loading="lazy"')],
  ['embed: invalid renders nothing', embed.includes('if (!video) return null')],
  ['admin portfolio: video field', portfolioAdmin.includes('Video URL (optional')],
  ['admin blog: video field + validation', contentAdmin.includes('Video URL (optional') && contentAdmin.includes('validateVideoUrl(postForm.videoUrl')],
  ['public portfolio: embed rendered', portfolioPage.includes('<VideoEmbed videoUrl={project.videoUrl}')],
  ['public blog: embed rendered', blogView.includes('<VideoEmbed videoUrl={post.videoUrl}')],
  ['public mapping: videoUrl read twice', (pub.match(/videoUrl: readString/g) || []).length === 2],
  ['rules: videoUrl allowed both validators', (rules.match(/'videoUrl',/g) || []).length === 2],
  ['rules: host-restricted matches', (rules.match(/youtube/g) || []).length >= 4 && rules.includes("!('videoUrl' in data)")],
];
let failed = 0;
for (const [name, ok] of checks) { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`); if (!ok) failed += 1; }
if (failed) process.exit(1);
console.log(`${checks.length}/${checks.length} video-link guards pass`);
