import { parseVideoUrl } from '@/lib/video-link';

/** Embedded YouTube/Vimeo player. Blank/invalid URL renders nothing. No autoplay. */
export function VideoEmbed({ videoUrl, title }: { videoUrl?: string; title: string }) {
  const video = videoUrl ? parseVideoUrl(videoUrl) : null;
  if (!video) return null;
  return (
    <div className="mt-6 aspect-video w-full overflow-hidden rounded-2xl bg-slate-900">
      <iframe
        src={video.embedUrl}
        title={title}
        className="h-full w-full"
        loading="lazy"
        allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
    </div>
  );
}
