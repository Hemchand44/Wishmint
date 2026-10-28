"use client";

// ============================================================
// Birthday Film — Song Scene ("A song for you")
// Large tactile record sleeve with ambient glow, official
// YouTube / Spotify embed on play, background music pause/resume,
// and accessible cinematic action buttons.
// ============================================================

import React, { useEffect, useRef, useState } from "react";
import en from "@/lib/messages/en.json";
import { SongSleeve } from "./SongSleeve";
import { CinematicButton } from "@/components/ui/CinematicButton";
import type { FilmSong } from "@/lib/gifts";
import type { DraftSong } from "@/lib/studio/draftTypes";

export interface SongSceneProps {
  song: FilmSong | DraftSong;
  onPlayStart?: () => void;
  onContinue: () => void;
}

const CSS = `
@keyframes songSceneFadeIn {
  from {
    opacity: 0;
    transform: translateY(16px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.song-scene-container {
  animation: songSceneFadeIn 500ms var(--ease-cinematic) both;
}

@media (prefers-reduced-motion: reduce) {
  .song-scene-container {
    animation: none !important;
    transform: none !important;
  }
}
`;

export function SongScene({ song, onPlayStart, onContinue }: SongSceneProps) {
  const t = en.publicFilm;
  const primaryButtonRef = useRef<HTMLButtonElement>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [embedError, setEmbedError] = useState(false);

  // Extract song properties cleanly
  const provider = song.provider;
  const isSpotify = provider === "spotify";
  const brandColor = isSpotify ? "#1DB954" : "#FF0000";

  const canonicalUrl =
    ("canonicalUrl" in song ? song.canonicalUrl : song.url) || song.url || "";
  const id =
    ("id" in song && song.id
      ? song.id
      : provider === "youtube"
      ? song.videoId
      : song.spotifyId) || "";
  const kind =
    ("kind" in song && song.kind
      ? song.kind
      : provider === "youtube"
      ? "video"
      : "track") || "track";

  const title = song.title || "A song for you";
  const artist = song.artist || (isSpotify ? "Spotify" : "YouTube");
  const thumbUrl =
    ("thumbUrl" in song ? song.thumbUrl : song.thumbnailUrl) || null;

  // Accessibility: Focus moves to primary action button when scene appears
  useEffect(() => {
    primaryButtonRef.current?.focus();
  }, []);

  const handlePlayHere = () => {
    if (!isPlaying) {
      setIsPlaying(true);
      onPlayStart?.();
    }
  };

  // Build the embed player element (lazy-mounted only after user's tap)
  const embedElement = isPlaying && id ? (
    <div style={{ width: "100%", height: "100%", position: "relative", overflow: "hidden", borderRadius: "6px" }}>
      {provider === "youtube" ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1`}
          title={`${title} - YouTube player`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          onError={() => setEmbedError(true)}
          style={{
            width: "100%",
            height: "100%",
            border: 0,
            display: "block",
            minWidth: "200px",
            minHeight: "200px",
          }}
        />
      ) : (
        <iframe
          src={`https://open.spotify.com/embed/${kind}/${id}?utm_source=generator&theme=0`}
          title={`${title} - Spotify player`}
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          loading="lazy"
          onError={() => setEmbedError(true)}
          style={{
            width: "100%",
            height: "100%",
            border: 0,
            display: "block",
            borderRadius: "6px",
          }}
        />
      )}
    </div>
  ) : null;

  return (
    <section
      aria-label={`Song for you: ${title}${artist ? ` by ${artist}` : ""}`}
      className="song-scene-container"
      style={{
        position: "relative",
        minHeight: "100dvh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "calc(env(safe-area-inset-top, 0px) + 72px) var(--space-6) calc(env(safe-area-inset-bottom, 0px) + 64px)",
        textAlign: "center",
        boxSizing: "border-box",
        overflow: "hidden",
      }}
    >
      <style>{CSS}</style>

      {/* Ambient Blurred Glow filling the background softly */}
      {thumbUrl && (
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            top: "42%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: "min(125vw, 680px)",
            height: "min(125vw, 680px)",
            borderRadius: "50%",
            backgroundImage: `url(${thumbUrl})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            filter: "blur(72px) saturate(1.5)",
            opacity: 0.22,
            pointerEvents: "none",
            zIndex: 0,
          }}
        />
      )}

      {/* Content wrapper */}
      <div
        style={{
          position: "relative",
          zIndex: 1,
          width: "100%",
          maxWidth: "460px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "var(--space-5, 20px)",
        }}
      >
        {/* Eyebrow */}
        <p
          className="film-kicker"
          style={{
            margin: 0,
            color: "var(--theme-accent, var(--color-accent))",
            opacity: 0.9,
          }}
        >
          {t.songEyebrow}
        </p>

        {/* Large Centred SongSleeve Card (min(78vw, 300px)) */}
        <div
          style={{
            width: "min(78vw, 300px)",
            display: "flex",
            justifyContent: "center",
          }}
        >
          <SongSleeve
            song={{
              provider,
              title,
              artist,
              thumbUrl,
              canonicalUrl,
            }}
            variant="large"
            isPlaying={isPlaying}
            embed={embedElement}
            hideDetails={true}
            accessibleName={`Song: ${title}${artist ? ` by ${artist}` : ""}`}
            style={{
              width: "100%",
              maxWidth: "300px",
            }}
          />
        </div>

        {/* Details Under the Card */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "var(--space-2, 8px)",
            width: "100%",
            padding: "0 var(--space-4)",
          }}
        >
          {/* Provider Chip */}
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "4px 12px",
              borderRadius: "999px",
              background: isSpotify ? "rgba(29, 185, 84, 0.14)" : "rgba(255, 0, 0, 0.14)",
              border: `1px solid ${isSpotify ? "rgba(29, 185, 84, 0.35)" : "rgba(255, 0, 0, 0.35)"}`,
              color: isSpotify ? "#1ed760" : "#ff4b4b",
              fontSize: "var(--type-ui-xs, 11px)",
              fontWeight: 600,
              letterSpacing: "0.04em",
              textTransform: "uppercase",
            }}
          >
            {isSpotify ? (
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <circle cx="8" cy="8" r="7.5" fill="#1DB954" />
                <path d="M4.5 6.2c2.2-.6 4.8-.4 6.9.7" stroke="#0E0E10" strokeWidth="1.4" strokeLinecap="round" />
                <path d="M5 8.3c1.8-.4 3.8-.3 5.5.6" stroke="#0E0E10" strokeWidth="1.2" strokeLinecap="round" />
                <path d="M5.5 10.3c1.4-.3 3.1-.2 4.4.5" stroke="#0E0E10" strokeWidth="1" strokeLinecap="round" />
              </svg>
            ) : (
              <svg width="15" height="11" viewBox="0 0 16 12" fill="none" aria-hidden="true">
                <rect width="16" height="12" rx="3.5" fill="#FF0000" />
                <polygon points="6.5,3.5 11,6 6.5,8.5" fill="#FFFFFF" />
              </svg>
            )}
            <span>{isSpotify ? "Spotify" : "YouTube"}</span>

            {/* Equalizer bars while playing */}
            {isPlaying && (
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "flex-end",
                  gap: "2px",
                  height: "12px",
                  marginLeft: "4px",
                }}
                aria-hidden="true"
              >
                <span className="song-eq-bar song-eq-1" style={{ background: brandColor }} />
                <span className="song-eq-bar song-eq-2" style={{ background: brandColor }} />
                <span className="song-eq-bar song-eq-3" style={{ background: brandColor }} />
                <span className="song-eq-bar song-eq-4" style={{ background: brandColor }} />
              </div>
            )}
          </div>

          {/* Title */}
          <h2
            className="film-title"
            style={{
              margin: 0,
              maxWidth: "100%",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
            title={title}
          >
            {title}
          </h2>

          {/* Artist */}
          {artist && (
            <p
              style={{
                margin: 0,
                fontFamily: "var(--font-ui), var(--font-ui-deva), sans-serif",
                fontSize: "var(--type-ui-sm)",
                color: "var(--color-text-dark)",
                opacity: 0.65,
                maxWidth: "100%",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
              title={artist}
            >
              {artist}
            </p>
          )}

          {/* Neutral note for Spotify non-signed-in listeners */}
          {isSpotify && (
            <p
              style={{
                margin: "4px 0 0",
                fontFamily: "var(--font-ui)",
                fontSize: "var(--type-ui-xs)",
                color: "var(--color-text-dark)",
                opacity: 0.5,
                lineHeight: 1.4,
              }}
            >
              {t.songSpotifyNotice}
            </p>
          )}

          {/* Embed error fallback message */}
          {embedError && (
            <p
              role="alert"
              style={{
                margin: "4px 0 0",
                fontFamily: "var(--font-ui)",
                fontSize: "var(--type-ui-xs)",
                color: "var(--color-error, #E55353)",
              }}
            >
              {t.songEmbedFallback}
            </p>
          )}
        </div>

        {/* Action Controls */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "var(--space-3, 12px)",
            width: "100%",
            marginTop: "var(--space-2, 8px)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "var(--space-3, 12px)",
              flexWrap: "wrap",
              width: "100%",
            }}
          >
            {/* Primary Action: Play Here */}
            <CinematicButton
              ref={primaryButtonRef}
              variant="primary"
              size="md"
              onClick={handlePlayHere}
              disabled={isPlaying}
              aria-label={isPlaying ? t.songPlaying : t.songPlayHere}
              style={{ minWidth: "140px" }}
            >
              {!isPlaying && (
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                  style={{ marginRight: "8px" }}
                >
                  <polygon points="5 3 19 12 5 21 5 3" />
                </svg>
              )}
              {isPlaying ? t.songPlaying : t.songPlayHere}
            </CinematicButton>

            {/* Secondary Action: Open in YouTube / Spotify */}
            {canonicalUrl && (
              <a
                href={canonicalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="relative inline-flex items-center justify-center rounded-full transition-all duration-200 cursor-pointer select-none px-6 py-3 text-[var(--type-ui-md)] min-h-[44px] border border-[var(--theme-accent,var(--color-accent))] text-[var(--theme-accent,var(--color-accent))] hover:bg-[var(--theme-accent,var(--color-accent))]/10"
                style={{
                  textDecoration: "none",
                  fontFamily: "var(--font-ui)",
                  transitionTimingFunction: "var(--ease-default)",
                }}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  style={{ marginRight: "8px" }}
                >
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                  <polyline points="15 3 21 3 21 9" />
                  <line x1="10" y1="14" x2="21" y2="3" />
                </svg>
                {isSpotify ? t.songOpenInSpotify : t.songOpenInYouTube}
              </a>
            )}
          </div>

          {/* Quiet Continue button: Always visible, never blocks the film */}
          <CinematicButton
            variant="text"
            size="md"
            onClick={onContinue}
            aria-label="Continue to next scene"
            style={{
              color: "var(--color-text-dark)",
              opacity: 0.65,
              marginTop: "var(--space-2)",
            }}
          >
            {t.continue}
          </CinematicButton>
        </div>
      </div>
    </section>
  );
}
