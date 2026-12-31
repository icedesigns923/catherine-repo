// Public image upload guards: staff/admin only, image-only, 5 MB,
// signature check, separate public bucket, private Media Library intact.
// Run: node scripts/public-image-guards.mjs
import { readFileSync } from 'node:fs';
const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const route = read('../app/api/public-images/route.ts');
const lib = read('../lib/public-images.ts');
const server = read('../lib/server-supabase-storage.ts');
const client = read('../lib/storage-files.ts');
const button = read('../components/admin/PublicImageUpload.tsx');
const portfolio = read('../components/admin/AdminPortfolio.tsx');
const content = read('../components/admin/AdminContentManager.tsx');
const pageCopy = read('../components/admin/AdminPageCopy.tsx');
const nextConfig = read('../next.config.ts');
const doc = read('../PUBLIC_IMAGE_UPLOAD.md');
const checks = [
  ['bucket: separate public bucket named', lib.includes("PUBLIC_IMAGE_BUCKET = 'ice-public-images'")],
  ['bucket: private bucket unchanged', server.includes("SUPABASE_BUCKET = 'ice-files'")],
  ['types: png/jpg/webp only', lib.includes("'image/png'") && lib.includes("'image/jpeg'") && lib.includes("'image/webp'") && !lib.includes('application/pdf')],
  ['route: staff/admin only', route.includes('verifyCallerFirebaseIdentity') && route.includes('!caller.isStaff')],
  ['route: 5 MB cap', route.includes('MAX_FILE_BYTES')],
  ['route: signature check', route.includes('imageContentMatchesDeclaredType')],
  ['route: server-generated path', route.includes('uploads/${crypto.randomUUID()}')],
  ['route: missing bucket named', route.includes('PUBLIC_IMAGE_BUCKET') && route.includes('PUBLIC_IMAGE_UPLOAD.md')],
  ['server: public upload returns public URL', server.includes('uploadPublicImage') && lib.includes('/storage/v1/object/public/')],
  ['client: upload helper posts to route', client.includes("fetch('/api/public-images'") && client.includes('uploadPublicImageFile')],
  ['client: private media helper intact', client.includes('uploadMediaFile') && client.includes("kind: 'media'")],
  ['button: upload my own image', button.includes('Upload my own image') && button.includes('PUBLIC_IMAGE_ACCEPT')],
  ['wired: portfolio', portfolio.includes('<PublicImageUpload')],
  ['wired: blog + services', (content.match(/<PublicImageUpload/g) || []).length >= 2],
  ['wired: slides/page-copy image fields', pageCopy.includes("name === 'image' || name === 'imageSrc'") && pageCopy.includes('<PublicImageUpload')],
  ['next/image: supabase public pattern', nextConfig.includes("'*.supabase.co'") && nextConfig.includes('/storage/v1/object/public/**')],
  ['doc: bucket instructions public ON', doc.includes('ice-public-images') && doc.includes('Public bucket: ON')],
  ['delete route: DELETE handler staff-only', route.includes('export async function DELETE') && (route.match(/!caller\.isStaff/g) || []).length >= 2],
  ['delete route: path recovered + shape-validated', route.includes('parsePublicImageStoragePath') && lib.includes('isValidPublicImagePath(storagePath)')],
  ['delete route: non-uploaded refused', route.includes('Only an uploaded public image can be deleted here')],
  ['delete server: public bucket only', server.includes('deletePublicImage') && server.includes('deleteFromSupabaseStorage(storagePath, PUBLIC_IMAGE_BUCKET)')],
  ['delete client: helper sends DELETE, throws on failure', client.includes('deletePublicImageFile') && client.includes("method: 'DELETE'")],
  ['delete button: confirm + labels', button.includes('window.confirm') && button.includes("'Delete image'") && button.includes("'Remove image'")],
  ['delete wired: value + onDeleted everywhere', [portfolio, content, pageCopy].every((s) => s.includes('onDeleted=')) && (content.match(/onDeleted=/g) || []).length >= 2],
  ['doc: delete behaviour documented', doc.includes('Delete image')],
];
let failed = 0;
for (const [name, ok] of checks) { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`); if (!ok) failed += 1; }
if (failed) process.exit(1);
console.log(`${checks.length}/${checks.length} public-image guards pass`);
