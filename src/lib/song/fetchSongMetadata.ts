// ============================================================
// Birthday Film — Song Metadata Fetcher (Server-side Only)
// Fetches oEmbed metadata from fixed, whitelisted endpoints.
// Strict SSRF protection, 4s timeout, safe fallbacks.
// ============================================================

import { ParsedSong, SongProvider, SongKind } from "./parseSongUrl";

export interface SongMetadataSnapshot {
  provider: SongProvider;
  kind: SongKind;
  id: string;
  canonicalUrl: string;
  title: string;
  artist: string;
  thumbUrl: string | null;
}

const MAX_FIELD_LENGTH = 120;
const FETCH_TIMEOUT_MS = 4000;

const ALLOWED_OEMBED_HOSTS: Record<SongProvider, string> = {
  youtube: "www.youtube.com",
  spotify: "open.spotify.com",
};

/**
 * Safely fetches oEmbed JSON from YouTube or Spotify with:
 * - Fixed whitelisted endpoints (no SSRF)
 * - 4-second timeout via AbortSignal.timeout
 * - No redirects to untrusted hosts
 */
async function fetchOEmbedJson(
  url: string,
  expectedHost: string
): Promise<Record<string, unknown> | null> {
  const parsed = new URL(url);
  if (parsed.protocol !== "https:" || parsed.hostname.toLowerCase() !== expectedHost) {
    return null;
  }

  try {
    const res = await fetch(url, {
      method: "GET",
      redirect: "manual",
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      headers: {
        Accept: "application/json",
        "User-Agent": "WishMint-SongPreview/1.0",
      },
    });

    // Check for redirects (301, 302, 307, 308)
    if (res.status >= 300 && res.status < 400) {
      const location = res.headers.get("location");
      if (!location) return null;

      let redirectUrl: URL;
      try {
        redirectUrl = new URL(location, url);
      } catch {
        return null;
      }

      // Prohibit redirects to any other host (SSRF prevention)
      if (redirectUrl.hostname.toLowerCase() !== expectedHost) {
        return null;
      }

      // Single hop follow within the same whitelisted host
      const redirectRes = await fetch(redirectUrl.toString(), {
        method: "GET",
        redirect: "manual",
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
        headers: {
          Accept: "application/json",
          "User-Agent": "WishMint-SongPreview/1.0",
        },
      });

      if (!redirectRes.ok) return null;
      return (await redirectRes.json()) as Record<string, unknown>;
    }

    if (!res.ok) return null;
    return (await res.json()) as Record<string, unknown>;
  } catch {
    return null;
  }
}

/**
 * Fetches metadata for a parsed song URL from YouTube or Spotify oEmbed.
 * Never throws — always returns a valid SongMetadataSnapshot using required fallbacks.
 */
export async function fetchSongMetadata(parsed: ParsedSong): Promise<SongMetadataSnapshot> {
  const { provider, kind, id, canonicalUrl } = parsed;

  if (provider === "youtube") {
    const fallbackThumb = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
    const fallbackTitle = "A song for you";

    const endpoint = `https://${ALLOWED_OEMBED_HOSTS.youtube}/oembed?url=${encodeURIComponent(
      canonicalUrl
    )}&format=json`;

    const data = await fetchOEmbedJson(endpoint, ALLOWED_OEMBED_HOSTS.youtube);

    if (!data) {
      return {
        provider,
        kind,
        id,
        canonicalUrl,
        title: fallbackTitle,
        artist: "",
        thumbUrl: fallbackThumb,
      };
    }

    const rawTitle = typeof data.title === "string" && data.title.trim() ? data.title.trim() : fallbackTitle;
    const rawArtist = typeof data.author_name === "string" ? data.author_name.trim() : "";
    const rawThumb =
      typeof data.thumbnail_url === "string" && data.thumbnail_url.trim()
        ? data.thumbnail_url.trim()
        : fallbackThumb;

    return {
      provider,
      kind,
      id,
      canonicalUrl,
      title: rawTitle.slice(0, MAX_FIELD_LENGTH),
      artist: rawArtist.slice(0, MAX_FIELD_LENGTH),
      thumbUrl: rawThumb,
    };
  }

  // provider === "spotify"
  const fallbackTitle = "A song for you";
  const endpoint = `https://${ALLOWED_OEMBED_HOSTS.spotify}/oembed?url=${encodeURIComponent(
    canonicalUrl
  )}`;

  const data = await fetchOEmbedJson(endpoint, ALLOWED_OEMBED_HOSTS.spotify);

  if (!data) {
    return {
      provider,
      kind,
      id,
      canonicalUrl,
      title: fallbackTitle,
      artist: "",
      thumbUrl: null, // UI will display a branded placeholder
    };
  }

  const rawTitle = typeof data.title === "string" && data.title.trim() ? data.title.trim() : fallbackTitle;
  const rawArtist = typeof data.author_name === "string" ? data.author_name.trim() : "";
  const rawThumb =
    typeof data.thumbnail_url === "string" && data.thumbnail_url.trim()
      ? data.thumbnail_url.trim()
      : null;

  return {
    provider,
    kind,
    id,
    canonicalUrl,
    title: rawTitle.slice(0, MAX_FIELD_LENGTH),
    artist: rawArtist.slice(0, MAX_FIELD_LENGTH),
    thumbUrl: rawThumb,
  };
}
