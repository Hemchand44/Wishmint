// ============================================================
// Birthday Film — Song URL Parser
// Pure, deterministic parsing for YouTube and Spotify URLs.
// ============================================================
//
// Examples / Test cases:
//
// parseSongUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ")
// => { provider: "youtube", kind: "video", id: "dQw4w9WgXcQ", canonicalUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" }
//
// parseSongUrl("https://youtu.be/dQw4w9WgXcQ?t=42")
// => { provider: "youtube", kind: "video", id: "dQw4w9WgXcQ", canonicalUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" }
//
// parseSongUrl("https://youtube.com/shorts/dQw4w9WgXcQ")
// => { provider: "youtube", kind: "video", id: "dQw4w9WgXcQ", canonicalUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" }
//
// parseSongUrl("https://music.youtube.com/watch?v=dQw4w9WgXcQ&list=RDdQw4w9WgXcQ")
// => { provider: "youtube", kind: "video", id: "dQw4w9WgXcQ", canonicalUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" }
//
// parseSongUrl("https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT?si=abc123")
// => { provider: "spotify", kind: "track", id: "4cOdK2wGLETKBW3PvgPWqT", canonicalUrl: "https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT" }
//
// parseSongUrl("https://open.spotify.com/intl-es/album/4cOdK2wGLETKBW3PvgPWqT")
// => { provider: "spotify", kind: "album", id: "4cOdK2wGLETKBW3PvgPWqT", canonicalUrl: "https://open.spotify.com/album/4cOdK2wGLETKBW3PvgPWqT" }
//
// parseSongUrl("spotify:track:4cOdK2wGLETKBW3PvgPWqT")
// => { provider: "spotify", kind: "track", id: "4cOdK2wGLETKBW3PvgPWqT", canonicalUrl: "https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT" }
//
// parseSongUrl("http://youtube.com/watch?v=dQw4w9WgXcQ") // not https
// => null
//
// parseSongUrl("https://evil.com/fake?v=dQw4w9WgXcQ") // unapproved host
// => null
// ============================================================

export type SongProvider = "youtube" | "spotify";
export type SongKind = "track" | "album" | "playlist" | "episode" | "video";

export interface ParsedSong {
  provider: SongProvider;
  kind: SongKind;
  id: string;
  canonicalUrl: string;
}

export const MAX_SONG_URL_LENGTH = 300;

export const YOUTUBE_ID_REGEX = /^[A-Za-z0-9_-]{11}$/;
export const SPOTIFY_ID_REGEX = /^[A-Za-z0-9]{22}$/;

const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "music.youtube.com",
  "youtu.be",
]);

const SPOTIFY_KINDS = new Set(["track", "album", "playlist", "episode"]);

/**
 * Parses a YouTube or Spotify URL or URI into a canonical structured representation.
 * Returns null if the URL is invalid, unsafe, unsupported, or exceeds 300 characters.
 */
export function parseSongUrl(raw: unknown): ParsedSong | null {
  if (typeof raw !== "string") return null;

  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > MAX_SONG_URL_LENGTH) return null;

  // 1. Spotify URI support (e.g. spotify:track:4cOdK2wGLETKBW3PvgPWqT)
  if (trimmed.startsWith("spotify:")) {
    const parts = trimmed.split(":");
    // Expect: spotify:<kind>:<id>
    if (parts.length === 3 && parts[0] === "spotify") {
      const kind = parts[1].toLowerCase();
      const id = parts[2];
      if (SPOTIFY_KINDS.has(kind) && SPOTIFY_ID_REGEX.test(id)) {
        return {
          provider: "spotify",
          kind: kind as SongKind,
          id,
          canonicalUrl: `https://open.spotify.com/${kind}/${id}`,
        };
      }
    }
    return null;
  }

  // 2. Must be https protocol for all web URLs
  if (!trimmed.startsWith("https://")) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== "https:") return null;

  const hostname = parsed.hostname.toLowerCase();

  // 3. YouTube parsing
  if (YOUTUBE_HOSTS.has(hostname)) {
    // 3a. youtu.be/<id>
    if (hostname === "youtu.be") {
      const id = parsed.pathname.slice(1).split("/")[0]?.trim();
      if (id && YOUTUBE_ID_REGEX.test(id)) {
        return {
          provider: "youtube",
          kind: "video",
          id,
          canonicalUrl: `https://www.youtube.com/watch?v=${id}`,
        };
      }
      return null;
    }

    // 3b. /shorts/<id>
    if (parsed.pathname.startsWith("/shorts/")) {
      const id = parsed.pathname.replace(/^\/shorts\//, "").split("/")[0]?.trim();
      if (id && YOUTUBE_ID_REGEX.test(id)) {
        return {
          provider: "youtube",
          kind: "video",
          id,
          canonicalUrl: `https://www.youtube.com/watch?v=${id}`,
        };
      }
      return null;
    }

    // 3c. /watch?v=<id>
    if (parsed.pathname === "/watch" || parsed.pathname.startsWith("/watch/")) {
      const id = parsed.searchParams.get("v")?.trim();
      if (id && YOUTUBE_ID_REGEX.test(id)) {
        return {
          provider: "youtube",
          kind: "video",
          id,
          canonicalUrl: `https://www.youtube.com/watch?v=${id}`,
        };
      }
      return null;
    }

    return null;
  }

  // 4. Spotify Web parsing: open.spotify.com/(intl-xx/)?(track|album|playlist|episode)/<id>
  if (hostname === "open.spotify.com") {
    // Path segments: e.g. ["intl-es", "track", "4cOdK2wGLETKBW3PvgPWqT"] or ["track", "4cOdK2wGLETKBW3PvgPWqT"]
    const segments = parsed.pathname
      .split("/")
      .filter(Boolean)
      .map((s) => s.trim());

    if (segments.length === 0) return null;

    let kindIndex = 0;
    // Check for locale prefix like intl-en, intl-es
    if (segments[0].startsWith("intl-") || segments[0].length === 2) {
      kindIndex = 1;
    }

    const kind = segments[kindIndex]?.toLowerCase();
    const id = segments[kindIndex + 1];

    if (kind && SPOTIFY_KINDS.has(kind) && id && SPOTIFY_ID_REGEX.test(id)) {
      return {
        provider: "spotify",
        kind: kind as SongKind,
        id,
        canonicalUrl: `https://open.spotify.com/${kind}/${id}`,
      };
    }

    return null;
  }

  return null;
}
