import { DraftSong } from "@/lib/studio/draftTypes";

/**
 * Parses YouTube and Spotify links and extracts IDs, thumbnails, and metadata.
 */
export async function parseSongLink(rawUrl: string): Promise<DraftSong | null> {
  const url = rawUrl.trim();
  if (!url) return null;

  // ── YouTube Check ───────────────────────────────────────────
  // Supports: youtube.com/watch?v=..., youtu.be/..., embed, shorts, music.youtube.com
  const ytMatch = url.match(
    /(?:(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|v\/))|(?:youtu\.be\/)|(?:music\.youtube\.com\/watch\?(?:.*&)?v=))([a-zA-Z0-9_-]{11})/i
  );

  if (ytMatch && ytMatch[1]) {
    const videoId = ytMatch[1];
    const thumbnailUrl = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
    let title = "YouTube Soundtrack";

    // Attempt to fetch real video title via YouTube oEmbed
    try {
      const res = await fetch(
        `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`
      );
      if (res.ok) {
        const data = await res.json();
        if (data.title) title = data.title;
      }
    } catch {
      /* fallback to default title */
    }

    return {
      url,
      provider: "youtube",
      videoId,
      title,
      thumbnailUrl,
    };
  }

  // ── Spotify Check ───────────────────────────────────────────
  // Supports: open.spotify.com/track/..., open.spotify.com/album/..., etc.
  const spotifyMatch = url.match(
    /(?:open\.spotify\.com\/(track|album|playlist)\/|spotify:(track|album|playlist):)([a-zA-Z0-9]+)/i
  );

  if (spotifyMatch && spotifyMatch[3]) {
    const spotifyType = spotifyMatch[1] || spotifyMatch[2] || "track";
    const spotifyId = spotifyMatch[3];
    let title = `Spotify ${spotifyType === "track" ? "Track" : "Music"}`;
    let artist: string | undefined;
    let thumbnailUrl: string | undefined;

    // Fetch official Spotify oEmbed metadata
    try {
      const res = await fetch(
        `https://open.spotify.com/oembed?url=${encodeURIComponent(url)}`
      );
      if (res.ok) {
        const data = await res.json();
        if (data.title) title = data.title;
        if (data.thumbnail_url) thumbnailUrl = data.thumbnail_url;
      }
    } catch {
      /* fallback */
    }

    // High quality Spotify dark album fallback if oEmbed thumbnail not reachable
    if (!thumbnailUrl) {
      thumbnailUrl =
        "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&q=80";
    }

    return {
      url,
      provider: "spotify",
      spotifyId,
      title,
      artist,
      thumbnailUrl,
    };
  }

  return null;
}
