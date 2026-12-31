# Video link (Portfolio + Blog)

Approved defaults (2026-12-31): Video URL field in Admin Portfolio Projects and
Blog Posts; YouTube/Vimeo only, embedded player; optional (blank hides video);
no autoplay.

- Paste the video page link, e.g. `https://www.youtube.com/watch?v=...`,
  `https://youtu.be/...`, `https://www.youtube.com/shorts/...`, or
  `https://vimeo.com/123456789`. No video file upload, no storage cost.
- Player uses `youtube-nocookie.com` / `player.vimeo.com`, lazy-loaded,
  fullscreen allowed, never autoplays.
- Invalid or non-YouTube/Vimeo links are refused in Admin with a named message;
  Firestore rules also restrict `videoUrl` to those hosts (≤500 chars, blank ok).
  Existing projects/posts without `videoUrl` keep working.
- Before first save with a video URL, publish the updated `firestore.rules`
  (split parts given to Catherine) to named database
  `ai-studio-86e3de77-a3a6-4931-b5fa-22d2ddd7c3f7`. Additive and compatible with
  running code.

Test: Admin → Portfolio Projects → paste a YouTube link → Save → Publish →
open `/portfolio/<slug>`, video plays embedded. Repeat in Blog Posts →
`/blog/<slug>`. Blank the field → Save → video gone. Paste a non-YouTube/Vimeo
link → refused with message.
