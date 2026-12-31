// Favicon / link-preview guards: ICE logo in browser tab + shared-link card.
// Brand images are generated at runtime from public/images/ice-logo.png
// (app/icon.tsx, app/apple-icon.tsx, app/opengraph-image.tsx,
// app/twitter-image.tsx via lib/brand-images.tsx) — no binary assets.
// Run: node scripts/favicon-guards.mjs
import { existsSync, readFileSync } from 'node:fs';
const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const exists = (p) => existsSync(new URL(p, import.meta.url));
const layout = read('../app/layout.tsx');
const manifest = read('../app/manifest.ts');
const brand = read('../lib/brand-images.tsx');
const icon = read('../app/icon.tsx');
const apple = read('../app/apple-icon.tsx');
const og = read('../app/opengraph-image.tsx');
const twitter = read('../app/twitter-image.tsx');
const checks = [
  ['icon route: 512x512 png', icon.includes('width: 512, height: 512') && icon.includes("contentType = 'image/png'")],
  ['apple icon route: 180x180 png', apple.includes('width: 180, height: 180') && apple.includes("contentType = 'image/png'")],
  ['og image route: 1200x630 png', og.includes('width: 1200, height: 630') && og.includes("contentType = 'image/png'")],
  ['twitter image route: 1200x630 png', twitter.includes('width: 1200, height: 630') && twitter.includes("contentType = 'image/png'")],
  ['brand images generated from existing logo', brand.includes('public/images/ice-logo.png') && brand.includes('data:image/png;base64')],
  ['no new binary brand assets', !exists('../app/favicon.ico') && !exists('../app/icon.png') && !exists('../app/apple-icon.png') && !exists('../public/images/ice-og-banner.png')],
  ['layout: metadataBase defaults to live domain', layout.includes("'https://icedigitalservices.vercel.app'")],
  ['layout: no localhost fallback', !layout.includes('http://localhost')],
  ['layout: APP_URL still overrides', layout.includes('process.env.APP_URL')],
  ['layout: icons metadata', layout.includes("url: '/icon'") && layout.includes("url: '/apple-icon'")],
  ['layout: OG banner 1200x630', layout.includes("'/opengraph-image', width: 1200, height: 630")],
  ['layout: twitter banner', layout.includes("images: ['/twitter-image']")],
  ['layout: OG url set', layout.includes('url: appBaseUrl,')],
  ['manifest: name + icon', manifest.includes("name: 'ICE Digital Services'") && manifest.includes("src: '/icon'")],
];
let failed = 0;
for (const [name, ok] of checks) { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`); if (!ok) failed += 1; }
if (failed) process.exit(1);
console.log(`${checks.length}/${checks.length} favicon guards pass`);
