"use client";

/**
 * SongScene — P6 Story Engine (Scene 5: "Your mixtape")
 *
 * Story: The sender's chosen soundtrack displayed as a vintage cassette mixtape.
 * Tapping "Press play" mounts the authentic third-party embed player (YouTube / Spotify).
 * Rotating reels animate during active playback.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SceneFrame } from "../SceneFrame";
import { STORY_ASSETS } from "@/lib/config/story-assets";
import en from "@/lib/messages/en.json";
import type { SceneProps } from "../types";

// ─── Reel Spin Keyframe ──────────────────────────────────────────────────────

const SONG_CSS = `
@keyframes cassetteReelSpin {
  from { transform: rotate(0deg); }
  to   { transform: rotate(360deg); }
}

.reel-left-spinning {
  animation: cassetteReelSpin 3.5s linear infinite;
  transform-origin: 110px 114px;
}

.reel-right-spinning {
  animation: cassetteReelSpin 3.5s linear infinite;
  transform-origin: 210px 114px;
}

@media (prefers-reduced-motion: reduce) {
  .reel-left-spinning,
  .reel-right-spinning {
    animation: none !important;
  }
}
`;

// ─── Cassette SVG Component ──────────────────────────────────────────────────

function CassetteSvg({
  title,
  artist,
  isPlaying,
}: {
  title: string;
  artist: string;
  isPlaying: boolean;
}) {
  return (
    <svg
      viewBox="0 0 320 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ width: "100%", maxWidth: 320, display: "block" }}
      aria-hidden="true"
    >
      {/* Soft Drop Shadow */}
      <rect x="14" y="16" width="292" height="172" rx="14" fill="rgba(168,90,100,0.12)" />

      {/* Main Blush Cassette Body */}
      <rect
        x="10"
        y="12"
        width="300"
        height="176"
        rx="16"
        fill="var(--color-bg-blush, #FDEEE7)"
        stroke="var(--color-line, rgba(143,70,80,0.22))"
        strokeWidth="1.5"
      />

      {/* Four Corner Screws */}
      <circle cx="24" cy="26" r="3.5" fill="var(--color-surface, #FFFDFB)" stroke="rgba(143,70,80,0.3)" strokeWidth="0.8" />
      <circle cx="296" cy="26" r="3.5" fill="var(--color-surface, #FFFDFB)" stroke="rgba(143,70,80,0.3)" strokeWidth="0.8" />
      <circle cx="24" cy="174" r="3.5" fill="var(--color-surface, #FFFDFB)" stroke="rgba(143,70,80,0.3)" strokeWidth="0.8" />
      <circle cx="296" cy="174" r="3.5" fill="var(--color-surface, #FFFDFB)" stroke="rgba(143,70,80,0.3)" strokeWidth="0.8" />

      {/* Bottom Trapezoid Notch */}
      <path
        d="M 52 188 L 68 152 L 252 152 L 268 188 Z"
        fill="var(--color-fill, rgba(168,90,100,0.06))"
        stroke="var(--color-line, rgba(143,70,80,0.18))"
        strokeWidth="1"
      />

      {/* Cream Cassette Label */}
      <rect
        x="34"
        y="28"
        width="252"
        height="116"
        rx="8"
        fill="var(--color-surface, #FFFDFB)"
        stroke="var(--color-line, rgba(143,70,80,0.18))"
        strokeWidth="1"
      />

      {/* Vintage Rose Label Stripes */}
      <rect x="42" y="36" width="236" height="3" rx="1.5" fill="var(--color-accent, #B76E79)" opacity="0.6" />
      <rect x="42" y="42" width="236" height="1.5" rx="0.75" fill="var(--color-accent, #B76E79)" opacity="0.3" />

      {/* Handwritten-Style Label Text */}
      <text
        x="160"
        y="60"
        textAnchor="middle"
        fill="var(--color-ink-strong, #1F1612)"
        fontSize="13"
        fontFamily="var(--font-heading), Georgia, serif"
        fontStyle="italic"
        fontWeight="500"
      >
        {title.length > 26 ? `${title.slice(0, 24)}…` : title}
      </text>

      <text
        x="160"
        y="75"
        textAnchor="middle"
        fill="var(--color-muted, #6B5A57)"
        fontSize="10"
        fontFamily="var(--font-heading), Georgia, serif"
        fontStyle="italic"
      >
        {artist.length > 30 ? `${artist.slice(0, 28)}…` : artist}
      </text>

      {/* Center Reel Cutout Window */}
      <rect
        x="80"
        y="88"
        width="160"
        height="48"
        rx="6"
        fill="#231E1B"
        stroke="var(--color-line, rgba(143,70,80,0.2))"
        strokeWidth="1"
      />

      {/* Magnetic Tape Bridge */}
      <rect x="130" y="106" width="60" height="12" fill="#3D322B" />

      {/* Left Reel Cog */}
      <g className={isPlaying ? "reel-left-spinning" : undefined}>
        <circle cx="110" cy="114" r="17" fill="var(--color-surface, #FFFDFB)" stroke="#B8AFA9" strokeWidth="1" />
        <circle cx="110" cy="114" r="8" fill="#231E1B" />
        {/* Cog Teeth */}
        <path d="M 110 99 L 110 105 M 110 123 L 110 129" stroke="#B8AFA9" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M 97 106.5 L 102.2 109.5 M 117.8 118.5 L 123 121.5" stroke="#B8AFA9" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M 97 121.5 L 102.2 118.5 M 117.8 109.5 L 123 106.5" stroke="#B8AFA9" strokeWidth="2.5" strokeLinecap="round" />
      </g>

      {/* Right Reel Cog */}
      <g className={isPlaying ? "reel-right-spinning" : undefined}>
        <circle cx="210" cy="114" r="17" fill="var(--color-surface, #FFFDFB)" stroke="#B8AFA9" strokeWidth="1" />
        <circle cx="210" cy="114" r="8" fill="#231E1B" />
        {/* Cog Teeth */}
        <path d="M 210 99 L 210 105 M 210 123 L 210 129" stroke="#B8AFA9" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M 197 106.5 L 202.2 109.5 M 217.8 118.5 L 223 121.5" stroke="#B8AFA9" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M 197 121.5 L 202.2 118.5 M 217.8 109.5 L 223 106.5" stroke="#B8AFA9" strokeWidth="2.5" strokeLinecap="round" />
      </g>

      {/* Center Reel Window Glass Glare */}
      <line x1="88" y1="92" x2="108" y2="132" stroke="rgba(255,255,255,0.12)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

// ─── Main SongScene Component ────────────────────────────────────────────────

export function SongScene({
  gift,
  active,
  mode,
  markDone,
}: SceneProps) {
  const t = en.storyScenes;
  const song = gift.song;

  // Extract song fields cleanly
  const provider = song?.provider ?? "youtube";
  const title = song?.title || "A song for you";
  const artist = song?.artist || (provider === "spotify" ? "Spotify" : "YouTube");

  const id = useMemo(() => {
    if (!song) return "";
    if ("id" in song && song.id) return song.id;
    if (provider === "youtube" && "videoId" in song && song.videoId) return song.videoId;
    if (provider === "spotify" && "spotifyId" in song && song.spotifyId) return song.spotifyId;
    return "";
  }, [song, provider]);

  const kind = useMemo(() => {
    if (!song) return "track";
    if ("kind" in song && song.kind) return song.kind;
    return provider === "youtube" ? "video" : "track";
  }, [song, provider]);

  const canonicalUrl = useMemo(() => {
    if (!song) return "";
    if ("canonicalUrl" in song && song.canonicalUrl) return song.canonicalUrl;
    if (song.url) return song.url;
    return "";
  }, [song]);

  const hasEmbed = Boolean(id);
  const isPreview = mode === "preview" || mode === "demo";

  const [isPlaying, setIsPlaying] = useState(false);
  const hasTriggeredDone = useRef(false);

  // Audio courtesy: pause song playback when another audio source starts (skipped in preview/demo)
  useEffect(() => {
    if (isPreview) return;
    const handleAudioStart = (e: Event) => {
      const customEvent = e as CustomEvent<string>;
      if (customEvent.detail !== "song") {
        setIsPlaying(false);
      }
    };

    window.addEventListener("wishmint:audio-start", handleAudioStart);
    return () => window.removeEventListener("wishmint:audio-start", handleAudioStart);
  }, [isPreview]);

  const triggerDone = useCallback(() => {
    if (!hasTriggeredDone.current) {
      hasTriggeredDone.current = true;
      markDone();
    }
  }, [markDone]);

  // Handle Play tap / link tap
  const handleAction = () => {
    if (isPreview || !active) return;

    if (hasEmbed) {
      if (!isPlaying) {
        // Dispatch audio courtesy event to pause background music & voice note
        window.dispatchEvent(
          new CustomEvent("wishmint:audio-start", { detail: "song" })
        );
        setIsPlaying(true);
        triggerDone();
      } else {
        setIsPlaying(false);
      }
    } else if (canonicalUrl) {
      // External link only mechanism
      window.open(canonicalUrl, "_blank", "noopener,noreferrer");
      triggerDone();
    }
  };

  const cassetteAsset =
    typeof STORY_ASSETS.cassette === "string" ? STORY_ASSETS.cassette : null;

  return (
    <SceneFrame kicker={t.songKicker} title={t.songTitle}>
      <style>{SONG_CSS}</style>

      <div
        style={{
          width: "100%",
          maxWidth: 440,
          margin: "0 auto",
          padding: "0 var(--space-4, 16px)",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 24,
        }}
      >
        {/* Screen Reader Summary */}
        <div className="sr-only">
          <p>{`Song title: ${title}`}</p>
          <p>{`Artist: ${artist}`}</p>
          <p>{`Platform: ${provider}`}</p>
        </div>

        {/* Cassette Tape Illustration */}
        <div
          style={{
            position: "relative",
            width: "clamp(240px, 78cqw, 310px)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 12,
          }}
        >
          {cassetteAsset ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={cassetteAsset}
                alt={title}
                loading="lazy"
                sizes="(max-width: 640px) 78vw, 310px"
                style={{
                  width: "100%",
                  height: "auto",
                  display: "block",
                  filter: isPlaying && active && !isPreview
                    ? "drop-shadow(0 18px 34px rgba(143, 70, 80, 0.28))"
                    : "drop-shadow(0 12px 24px rgba(143, 70, 80, 0.16))",
                  transform:
                    isPlaying && active && !isPreview ? "scale(1.02)" : "scale(1)",
                  transition: "transform 300ms var(--ease-default), filter 300ms var(--ease-default)",
                }}
              />
              <div style={{ textAlign: "center", maxWidth: "100%" }}>
                <p
                  style={{
                    margin: 0,
                    fontFamily: "var(--font-heading), Georgia, serif",
                    fontStyle: "italic",
                    fontWeight: 500,
                    fontSize: "1.125rem",
                    lineHeight: 1.3,
                    color: "var(--color-ink-strong)",
                    textWrap: "balance",
                  }}
                >
                  {title}
                </p>
                {artist && (
                  <p
                    style={{
                      margin: "4px 0 0",
                      fontFamily: "var(--font-ui), sans-serif",
                      fontSize: "0.8125rem",
                      color: "var(--color-muted)",
                    }}
                  >
                    {artist}
                  </p>
                )}
              </div>
            </>
          ) : (
            <CassetteSvg
              title={title}
              artist={artist}
              isPlaying={isPlaying && active && hasEmbed && !isPreview}
            />
          )}
        </div>

        {/* Active Embed Player (Only mounted after explicit user tap) */}
        {isPlaying && active && hasEmbed && !isPreview && (
          <div
            style={{
              width: "100%",
              maxWidth: 360,
              height: provider === "spotify" ? 152 : 200,
              borderRadius: 16,
              overflow: "hidden",
              border: "1px solid var(--color-line)",
              boxShadow: "var(--shadow-card)",
              background: "#000",
            }}
          >
            {provider === "youtube" ? (
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1&autoplay=1`}
                title={`${title} - YouTube player`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                style={{
                  width: "100%",
                  height: "100%",
                  border: 0,
                  display: "block",
                }}
              />
            ) : (
              <iframe
                src={`https://open.spotify.com/embed/${kind}/${id}?utm_source=generator&theme=0`}
                title={`${title} - Spotify player`}
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                loading="lazy"
                style={{
                  width: "100%",
                  height: "100%",
                  border: 0,
                  display: "block",
                }}
              />
            )}
          </div>
        )}

        {/* Action Controls */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 12,
            width: "100%",
          }}
        >
          {isPreview ? (
            // Preview Mode: Disabled notice
            <div
              style={{
                padding: "10px 20px",
                borderRadius: 999,
                background: "var(--color-fill, rgba(168,90,100,0.06))",
                border: "1px solid var(--color-line)",
                fontFamily: "var(--font-ui)",
                fontSize: "var(--type-ui-sm, 0.8125rem)",
                color: "var(--color-muted)",
                textAlign: "center",
              }}
            >
              {t.songPreviewDisabled}
            </div>
          ) : (
            // Live Mode: Press play or Open song button (minimum 56px touch target)
            <button
              type="button"
              onClick={handleAction}
              aria-label={
                hasEmbed
                  ? isPlaying
                    ? "Pause song playback"
                    : t.songPressPlay
                  : t.songOpenLink
              }
              style={{
                minHeight: 56,
                minWidth: 56,
                padding: "14px 36px",
                borderRadius: 999,
                background: "var(--theme-accent, var(--color-accent))",
                color: "var(--color-bg)",
                fontFamily: "var(--font-ui)",
                fontSize: "var(--type-ui-md, 1rem)",
                fontWeight: 600,
                letterSpacing: "0.04em",
                border: "none",
                cursor: "pointer",
                boxShadow: "var(--shadow-soft)",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 10,
                transition: "transform 150ms ease, opacity 150ms ease",
              }}
            >
              {hasEmbed ? (
                isPlaying ? (
                  <>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <rect x="6" y="4" width="4" height="16" rx="1" />
                      <rect x="14" y="4" width="4" height="16" rx="1" />
                    </svg>
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <polygon points="5 3 19 12 5 21 5 3" />
                    </svg>
                    <span>{t.songPressPlay}</span>
                  </>
                )
              ) : (
                <>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                    <polyline points="15 3 21 3 21 9" />
                    <line x1="10" y1="14" x2="21" y2="3" />
                  </svg>
                  <span>{t.songOpenLink}</span>
                </>
              )}
            </button>
          )}

          {/* External Track Link (Optional Secondary Link when embed is present) */}
          {hasEmbed && canonicalUrl && !isPreview && (
            <a
              href={canonicalUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                fontFamily: "var(--font-ui)",
                fontSize: "var(--type-ui-xs, 0.75rem)",
                color: "var(--color-muted)",
                textDecoration: "underline",
                textUnderlineOffset: 3,
                marginTop: 4,
              }}
            >
              {`Open on ${provider === "spotify" ? "Spotify" : "YouTube"}`}
            </a>
          )}
        </div>
      </div>
    </SceneFrame>
  );
}
