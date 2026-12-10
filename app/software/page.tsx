import type { Metadata } from 'next';
import { SoftwareDirectory } from '@/components/SoftwareDirectory';
import { getPublishedSoftware } from '@/lib/public-firestore';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata: Metadata = {
  title: 'Business Software Solutions & Reviews',
  description:
    'Honest evaluations of accounting, POS, inventory, and manufacturing software options for Nigerian SMEs.',
  alternates: { canonical: '/software' },
};

export default async function SoftwarePage() {
  const listings = await getPublishedSoftware();
  return <SoftwareDirectory initialListings={listings} />;
}
