export interface ParsedYouTubeVideo {
  videoId: string;
  embedUrl: string;
  watchUrl: string;
  isShort: boolean;
}

/**
 * Extracts a YouTube video ID and returns embed metadata.
 * Supports youtube.com/watch?v=..., youtu.be/..., youtube.com/shorts/..., and youtube.com/embed/...
 */
export function parseYouTubeVideo(url?: string | null): ParsedYouTubeVideo | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    const hostname = parsed.hostname.replace(/^www\./, '').toLowerCase();

    let videoId: string | null = null;
    let isShort = false;

    if (hostname === 'youtu.be') {
      videoId = parsed.pathname.split('/').filter(Boolean)[0] || null;
    } else if (hostname === 'youtube.com' || hostname === 'm.youtube.com') {
      const parts = parsed.pathname.split('/').filter(Boolean);
      if (parts[0] === 'shorts' && parts[1]) {
        videoId = parts[1];
        isShort = true;
      } else if (parts[0] === 'embed' && parts[1]) {
        videoId = parts[1];
      } else if (parsed.pathname === '/watch') {
        videoId = parsed.searchParams.get('v');
      }
    }

    if (!videoId) return null;

    // Clean any accidental query/hash suffixes
    videoId = videoId.replace(/[^a-zA-Z0-9_-]/g, '');
    if (!videoId) return null;

    return {
      videoId,
      embedUrl: `https://www.youtube.com/embed/${videoId}?rel=0&enablejsapi=1&playsinline=1`,
      watchUrl: isShort
        ? `https://www.youtube.com/shorts/${videoId}`
        : `https://www.youtube.com/watch?v=${videoId}`,
      isShort,
    };
  } catch {
    return null;
  }
}
