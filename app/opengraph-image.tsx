import { ImageResponse } from 'next/og';
import { BrandBanner } from '@/lib/brand-images';

export const alt = 'ICE Digital Services — Systems | Support | Growth';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(<BrandBanner />, size);
}
