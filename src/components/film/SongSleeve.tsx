"use client";

// ============================================================
// Birthday Film — Song Record Sleeve Preview Component
// Shared tactile cardboard record sleeve with peeking vinyl disc.
// Used in Studio (Step 3) and reusable for Recipient Film (Part B).
// ============================================================

import React, { useEffect, useState } from "react";
import { SongPreview } from "@/lib/studio/draftTypes";

export interface SongSleeveProps {
  song: SongPreview | {
    provider: "youtube" | "spotify";
    kind?: string;
    id?: string;
    title: string;
    artist?: string | null;
    thumbUrl?: string | null;
    thumbnailUrl?: string | null;
    canonicalUrl?: string;
    url?: string;
  };
  onRemove?: () => void;
  removeLabel?: string;
  testLabel?: string;
  compact?: boolean;
  variant?: "default" | "large" | "compact";
  isPlaying?: boolean;
  embed?: React.ReactNode;
  hideDetails?: boolean;
  className?: string;
  style?: React.CSSProperties;
  accessibleName?: string;
}

const CSS = `
@keyframes sleeveEntrance {
  0% {
    opacity: 0;
    transform: translateY(12px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes recordSlideOut {
  0% {
    transform: translateX(0);
  }
  100% {
    transform: translateX(46px);
  }
}

@keyframes recordSlideOutCompact {
  0% {
    transform: translateX(0);
  }
  100% {
    transform: translateX(34px);
  }
}

@keyframes recordSlideOutLarge {
  0% {
    transform: translateX(0);
  }
  100% {
    transform: translateX(58px);
  }
}

@keyframes vinylSpin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

@keyframes eqBar1 { 0%, 100% { transform: scaleY(0.2); } 50% { transform: scaleY(1); } }
@keyframes eqBar2 { 0%, 100% { transform: scaleY(0.8); } 50% { transform: scaleY(0.25); } }
@keyframes eqBar3 { 0%, 100% { transform: scaleY(0.35); } 50% { transform: scaleY(0.95); } }
@keyframes eqBar4 { 0%, 100% { transform: scaleY(0.9); } 50% { transform: scaleY(0.3); } }

.song-sleeve-root {
  animation: sleeveEntrance 420ms var(--ease-default, cubic-bezier(0.25, 0.1, 0.25, 1)) both;
}

.song-record-slider {
  animation: recordSlideOut 700ms cubic-bezier(0.22, 1, 0.36, 1) 120ms both;
}

.song-record-slider-compact {
  animation: recordSlideOutCompact 700ms cubic-bezier(0.22, 1, 0.36, 1) 120ms both;
}

.song-record-slider-large {
  animation: recordSlideOutLarge 700ms cubic-bezier(0.22, 1, 0.36, 1) 120ms both;
}

.song-vinyl-disc {
  animation: vinylSpin 12s linear infinite;
}

.song-vinyl-disc.is-fast {
  animation: vinylSpin 3.5s linear infinite !important;
}

.song-vinyl-disc.is-paused {
  animation-play-state: paused !important;
}

.song-eq-bar {
  display: inline-block;
  width: 2.5px;
  height: 12px;
  border-radius: 1px;
  transform-origin: bottom;
}
.song-eq-1 { animation: eqBar1 0.7s ease-in-out infinite; }
.song-eq-2 { animation: eqBar2 0.85s ease-in-out infinite; }
.song-eq-3 { animation: eqBar3 0.65s ease-in-out infinite; }
.song-eq-4 { animation: eqBar4 0.9s ease-in-out infinite; }

@media (prefers-reduced-motion: reduce) {
  .song-sleeve-root {
    animation: none !important;
    transform: none !important;
  }
  .song-record-slider,
  .song-record-slider-compact,
  .song-record-slider-large {
    animation: none !important;
    transform: translateX(46px) !important;
  }
  .song-record-slider-compact {
    transform: translateX(34px) !important;
  }
  .song-record-slider-large {
    transform: translateX(58px) !important;
  }
  .song-vinyl-disc,
  .song-vinyl-disc.is-fast {
    animation: none !important;
  }
  .song-eq-1, .song-eq-2, .song-eq-3, .song-eq-4 {
    animation: none !important;
    transform: scaleY(0.5) !important;
  }
}
`;

export function SongSleeve({
  song,
  onRemove,
  removeLabel = "Remove",
  testLabel = "Listen",
  compact = false,
  variant = "default",
  isPlaying = false,
  embed,
  hideDetails = false,
  className = "",
  style = {},
  accessibleName,
}: SongSleeveProps) {
  const [tabHidden, setTabHidden] = useState(false);
  const [imgError, setImgError] = useState(false);

  // Tab visibility detection to pause rotation loop when tab is hidden
  useEffect(() => {
    const handleVis = () => setTabHidden(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", handleVis);
    return () => document.removeEventListener("visibilitychange", handleVis);
  }, []);

  // Guarded light haptic tick on preview appearance
  useEffect(() => {
    try {
      if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
        navigator.vibrate(10);
      }
    } catch {
      // Ignore if haptics are not permitted
    }
  }, []);

  const isSpotify = song.provider === "spotify";
  const brandColor = isSpotify ? "#1DB954" : "#FF0000";
  const title = song.title || "A song for you";
  const artist = song.artist || (isSpotify ? "Spotify" : "YouTube");
  const thumb = !imgError ? (song.thumbUrl || ("thumbnailUrl" in song ? (song.thumbnailUrl as string) : null)) : null;

  const isLarge = variant === "large";
  const isCompact = compact || variant === "compact";

  const sleeveSize = isLarge ? 210 : isCompact ? 100 : 124;
  const vinylSize = isLarge ? 196 : isCompact ? 92 : 116;
  const centerLabelSize = isLarge ? 70 : isCompact ? 34 : 42;
  const sliderClass = isLarge
    ? "song-record-slider-large"
    : isCompact
    ? "song-record-slider-compact"
    : "song-record-slider";

  return (
    <div
      role="region"
      aria-label={accessibleName || `Song: ${title}${artist ? ` by ${artist}` : ""}`}
      className={`song-sleeve-root ${className}`.trim()}
      style={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        gap: "var(--space-3, 12px)",
        padding: isLarge ? "var(--space-6, 24px)" : "var(--space-5, 20px)",
        borderRadius: "var(--radius-lg, 24px)",
        background: "rgba(18, 18, 22, 0.72)",
        border: "1px solid rgba(255, 255, 255, 0.08)",
        backdropFilter: "blur(16px)",
        boxShadow: "0 14px 40px rgba(0, 0, 0, 0.45)",
        overflow: "hidden",
        ...style,
      }}
    >
      <style>{CSS}</style>

      {/* Ambient background glow from thumbnail */}
      {thumb && (
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            top: "-20%",
            left: "-10%",
            width: "140%",
            height: "140%",
            backgroundImage: `url(${thumb})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            filter: "blur(40px) saturate(1.4)",
            opacity: 0.18,
            pointerEvents: "none",
            zIndex: 0,
          }}
        />
      )}

      {/* Top Bar: Provider Chip & Action Buttons (omitted if hideDetails is true) */}
      {!hideDetails && (
        <div
          style={{
            position: "relative",
            zIndex: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "8px",
          }}
        >
          {/* Provider Chip with Equalizer Bars when playing */}
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "3px 10px",
              borderRadius: "999px",
              background: isSpotify ? "rgba(29, 185, 84, 0.14)" : "rgba(255, 0, 0, 0.14)",
              border: `1px solid ${isSpotify ? "rgba(29, 185, 84, 0.35)" : "rgba(255, 0, 0, 0.35)"}`,
              color: isSpotify ? "#1ed760" : "#ff4b4b",
              fontSize: "var(--type-ui-xs, 11px)",
              fontWeight: 600,
              letterSpacing: "0.03em",
            }}
          >
            {isSpotify ? (
              /* Spotify SVG Mark */
              <svg
                width="14"
                height="14"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
                style={{ flexShrink: 0 }}
              >
                <circle cx="8" cy="8" r="7.5" fill="#1DB954" />
                <path
                  d="M4.5 6.2c2.2-.6 4.8-.4 6.9.7"
                  stroke="#0E0E10"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
                <path
                  d="M5 8.3c1.8-.4 3.8-.3 5.5.6"
                  stroke="#0E0E10"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
                <path
                  d="M5.5 10.3c1.4-.3 3.1-.2 4.4.5"
                  stroke="#0E0E10"
                  strokeWidth="1"
                  strokeLinecap="round"
                />
              </svg>
            ) : (
              /* YouTube SVG Mark */
              <svg
                width="15"
                height="11"
                viewBox="0 0 16 12"
                fill="none"
                aria-hidden="true"
                style={{ flexShrink: 0 }}
              >
                <rect width="16" height="12" rx="3.5" fill="#FF0000" />
                <polygon points="6.5,3.5 11,6 6.5,8.5" fill="#FFFFFF" />
              </svg>
            )}
            <span>{isSpotify ? "Spotify" : "YouTube"}</span>

            {/* Tiny 4-bar equalizer when isPlaying */}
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

          {/* Action Controls */}
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            {song.canonicalUrl && (
              <a
                href={song.canonicalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="studio-ghost-btn"
                style={{
                  minHeight: "44px",
                  padding: "0 12px",
                  fontSize: "var(--type-ui-xs, 11px)",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "5px",
                  textDecoration: "none",
                  borderRadius: "var(--radius-sm, 8px)",
                }}
                title="Open track in new tab"
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polygon points="5 3 19 12 5 21 5 3" />
                </svg>
                {testLabel}
              </a>
            )}

            {onRemove && (
              <button
                type="button"
                onClick={onRemove}
                className="studio-ghost-btn"
                style={{
                  minHeight: "44px",
                  padding: "0 12px",
                  fontSize: "var(--type-ui-xs, 11px)",
                  color: "var(--color-error, #E55353)",
                  borderColor: "rgba(229, 83, 83, 0.28)",
                  borderRadius: "var(--radius-sm, 8px)",
                }}
                aria-label={removeLabel}
              >
                {removeLabel}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Sleeve + Peeking Vinyl Record Layout */}
      <div
        style={{
          position: "relative",
          zIndex: 1,
          display: "flex",
          flexWrap: hideDetails ? "nowrap" : "wrap",
          alignItems: "center",
          justifyContent: hideDetails ? "center" : "flex-start",
          gap: "var(--space-6, 24px)",
          marginTop: hideDetails ? "0" : "4px",
        }}
      >
        {/* Vinyl Sleeve Container with Record Sliding Out to the Right */}
        <div
          style={{
            position: "relative",
            width: `${sleeveSize + (isLarge ? 64 : compact ? 36 : 48)}px`,
            height: `${sleeveSize}px`,
            flexShrink: 0,
          }}
        >
          {/* Peeking Vinyl Record (Underneath sleeve, sliding right) */}
          <div
            className={sliderClass}
            style={{
              position: "absolute",
              top: `${(sleeveSize - vinylSize) / 2}px`,
              left: 0,
              width: `${vinylSize}px`,
              height: `${vinylSize}px`,
              zIndex: 1,
            }}
          >
            {/* Spinning Vinyl Disc with Fine Grooves and Conic Light Sweep */}
            <div
              className={`song-vinyl-disc${isPlaying ? " is-fast" : ""}${tabHidden ? " is-paused" : ""}`}
              style={{
                position: "relative",
                width: "100%",
                height: "100%",
                borderRadius: "50%",
                background: `
                  conic-gradient(from 45deg, rgba(255,255,255,0.12) 0deg, transparent 65deg, rgba(255,255,255,0.14) 180deg, transparent 245deg, rgba(255,255,255,0.12) 360deg),
                  repeating-radial-gradient(circle at center, #111114 0px, #111114 2px, #1e1e24 3px, #111114 4px),
                  radial-gradient(circle at center, #24242a 0%, #0d0d10 55%, #050508 100%)
                `,
                boxShadow: "0 6px 20px rgba(0, 0, 0, 0.7), inset 0 0 1px 1px rgba(255, 255, 255, 0.15)",
                display: "grid",
                placeItems: "center",
              }}
            >
              {/* Centre Circular Record Label */}
              <div
                style={{
                  width: `${centerLabelSize}px`,
                  height: `${centerLabelSize}px`,
                  borderRadius: "50%",
                  overflow: "hidden",
                  position: "relative",
                  boxShadow: "0 0 0 1.5px rgba(255, 255, 255, 0.35), 0 2px 6px rgba(0, 0, 0, 0.8)",
                  background: brandColor,
                  display: "grid",
                  placeItems: "center",
                }}
              >
                {thumb ? (
                  /* Plain img without proxying, lazy and async */
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={thumb}
                    alt=""
                    aria-hidden="true"
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    decoding="async"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                ) : (
                  <span
                    style={{
                      fontSize: isLarge ? "14px" : "9px",
                      fontWeight: 700,
                      color: "#fff",
                      textTransform: "uppercase",
                    }}
                  >
                    ♪
                  </span>
                )}

                {/* Center Spindle Hole */}
                <div
                  style={{
                    position: "absolute",
                    top: "50%",
                    left: "50%",
                    transform: "translate(-50%, -50%)",
                    width: isLarge ? "8px" : "6px",
                    height: isLarge ? "8px" : "6px",
                    borderRadius: "50%",
                    background: "#0E0E10",
                    boxShadow: "0 0 0 1px rgba(255, 255, 255, 0.4)",
                  }}
                />
              </div>
            </div>
          </div>

          {/* Square Cardboard-like Sleeve (On top of vinyl) */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: `${sleeveSize}px`,
              height: `${sleeveSize}px`,
              borderRadius: "6px",
              overflow: "hidden",
              zIndex: 2,
              background: `
                radial-gradient(circle at 30% 30%, rgba(255, 255, 255, 0.05), transparent 70%),
                linear-gradient(145deg, #2b2723 0%, #171513 100%)
              `,
              border: "1px solid rgba(255, 255, 255, 0.16)",
              boxShadow: `
                inset 0 0 0 1px rgba(255, 255, 255, 0.08),
                inset -3px 0 6px rgba(0, 0, 0, 0.55),
                0 10px 28px rgba(0, 0, 0, 0.55)
              `,
            }}
          >
            {embed ? (
              <div
                style={{
                  position: "relative",
                  width: "100%",
                  height: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "#000",
                }}
              >
                {embed}
              </div>
            ) : thumb ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={thumb}
                alt={title}
                referrerPolicy="no-referrer"
                loading="lazy"
                decoding="async"
                onError={() => setImgError(true)}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: "center",
                  display: "block",
                }}
              />
            ) : (
              /* Tactile Branded Kraft Paper Sleeve Placeholder */
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "6px",
                  padding: "8px",
                  textAlign: "center",
                  color: "var(--color-text-dark, #F5F1E8)",
                  background: isSpotify
                    ? "radial-gradient(circle, rgba(29, 185, 84, 0.22) 0%, rgba(14, 14, 16, 0.95) 100%)"
                    : "radial-gradient(circle, rgba(255, 0, 0, 0.22) 0%, rgba(14, 14, 16, 0.95) 100%)",
                }}
              >
                <div
                  style={{
                    width: "32px",
                    height: "32px",
                    borderRadius: "50%",
                    background: brandColor,
                    display: "grid",
                    placeItems: "center",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.4)",
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="#FFFFFF">
                    <polygon points="5 3 19 12 5 21 5 3" />
                  </svg>
                </div>
                <span
                  style={{
                    fontSize: "10px",
                    fontFamily: "var(--font-ui, sans-serif)",
                    opacity: 0.75,
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                  }}
                >
                  {isSpotify ? "Spotify Track" : "Soundtrack"}
                </span>
              </div>
            )}

            {/* Subtle cardboard paper sheen overlay */}
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                inset: 0,
                pointerEvents: "none",
                background: "linear-gradient(135deg, rgba(255,255,255,0.06) 0%, transparent 40%, rgba(0,0,0,0.2) 100%)",
              }}
            />
          </div>
        </div>

        {/* Title & Artist typography (omitted if hideDetails is true) */}
        {!hideDetails && (
          <div
            style={{
              flex: "1 1 180px",
              minWidth: 0,
              display: "flex",
              flexDirection: "column",
              gap: "4px",
            }}
          >
            {/* Track Title */}
            <h4
              style={{
                margin: 0,
                fontFamily: "var(--font-display), var(--font-display-deva), Georgia, serif",
                fontSize: "clamp(1.15rem, 2.5vw, 1.35rem)",
                fontWeight: 500,
                lineHeight: 1.25,
                color: "var(--color-text-dark, #F5F1E8)",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
              title={title}
            >
              {title}
            </h4>

            {/* Artist Name */}
            <p
              style={{
                margin: 0,
                fontFamily: "var(--font-ui), var(--font-ui-deva), sans-serif",
                fontSize: "var(--type-ui-sm, 13px)",
                color: "var(--color-text-dark, #F5F1E8)",
                opacity: 0.7,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
              title={artist}
            >
              {artist}
            </p>

            <span
              style={{
                marginTop: "4px",
                fontFamily: "var(--font-ui, sans-serif)",
                fontSize: "var(--type-ui-xs, 11px)",
                color: brandColor,
                opacity: 0.9,
                display: "inline-flex",
                alignItems: "center",
                gap: "4px",
              }}
            >
              <span>●</span>
              Ready for your recipient’s surprise
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
