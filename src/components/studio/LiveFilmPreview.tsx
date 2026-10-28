"use client";

// ============================================================
// Birthday Film — Gift Studio: Live Film Preview
// Renders the draft data using the real film components inside
// a themed container. Placeholder content when fields are empty.
// ============================================================

import { useDraft } from "@/lib/studio/DraftContext";
import { THEMES, applyTheme } from "@/lib/config/themes";
import { useEffect, useRef } from "react";
import { SongSleeve } from "@/components/film/SongSleeve";

const PLACEHOLDER_NAME = "Someone special";
const PLACEHOLDER_LETTER = "Start writing your letter in Step 5 and it will appear here…";

/**
 * LiveFilmPreview
 *
 * Renders a scrollable film preview using real components.
 * The theme is applied via data-theme on a wrapper div so
 * only the preview changes theme — not the whole studio.
 * Empty fields show tasteful placeholder content.
 */
export function LiveFilmPreview() {
  const { draft } = useDraft();
  const themeWrapRef = useRef<HTMLDivElement>(null);

  const theme = THEMES[draft.themeId];
  const recipientName = draft.recipientName.trim() || PLACEHOLDER_NAME;
  const letter = draft.letter.trim() || PLACEHOLDER_LETTER;
  const coverPhotoSrc =
    draft.coverPhotoMobile ||
    draft.coverPhoto ||
    draft.coverPhotoDesktop ||
    draft.photos[0]?.objectUrl;

  // Apply theme to wrapper element
  useEffect(() => {
    if (themeWrapRef.current) {
      applyTheme(themeWrapRef.current, draft.themeId);
    }
  }, [draft.themeId]);

  return (
    <div
      ref={themeWrapRef}
      data-theme={draft.themeId}
      className="w-full h-full flex flex-col"
      style={{ background: "var(--color-bg)", minHeight: "100%" }}
    >
      {/* Envelope scene (always shown) */}
      <section
        aria-label="Envelope preview"
        style={{
          minHeight: "360px",
          position: "relative",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "var(--space-8) var(--space-6)",
          gap: "var(--space-4)",
          background: "var(--color-bg)",
        }}
      >
        {/* Full-bleed background cover photo behind envelope */}
        {coverPhotoSrc && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              overflow: "hidden",
              zIndex: 0,
              pointerEvents: "none",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={coverPhotoSrc}
              alt=""
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                filter: "brightness(0.62) saturate(1.15)",
              }}
            />
            {/* Dark vignette overlay */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                background:
                  "radial-gradient(circle at center, rgba(14,14,14,0.35) 0%, rgba(10,10,10,0.8) 100%)",
              }}
            />
          </div>
        )}

        {/* For [Name] label */}
        <p
          style={{
            position: "relative",
            zIndex: 1,
            fontFamily: "var(--font-display), var(--font-display-deva), serif",
            fontSize: "1.2rem",
            fontWeight: 300,
            color: "var(--theme-accent, var(--color-accent))",
            letterSpacing: "0.04em",
            opacity: 0.95,
            margin: "0 0 var(--space-1) 0",
            textShadow: "0 2px 12px rgba(0,0,0,0.7)",
          }}
        >
          For {recipientName}
        </p>

        {/* Mini envelope */}
        <div
          style={{
            position: "relative",
            zIndex: 1,
            width: "min(88%, 240px)",
            transition: "width 300ms var(--ease-default)",
          }}
        >
          <svg
            viewBox="0 0 240 165"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            style={{ width: "100%", height: "auto", display: "block" }}
            aria-label={`Sealed envelope for ${recipientName}`}
            role="img"
          >
            <rect
              x="3"
              y="3"
              width="234"
              height="159"
              rx="10"
              fill="var(--theme-surface, var(--color-surface))"
              stroke="var(--theme-accent, var(--color-accent))"
              strokeWidth="1.5"
              opacity="0.95"
            />
            <path
              d="M3 75 L120 112 L237 75"
              stroke="var(--color-muted)"
              strokeWidth="1"
              opacity="0.35"
            />
            <path
              d="M3 3 L120 78 L237 3"
              fill="var(--theme-surface, var(--color-surface))"
              stroke="var(--theme-accent, var(--color-accent))"
              strokeWidth="1.5"
              strokeLinejoin="round"
              opacity="0.98"
            />
            {/* Wax seal */}
            <circle
              cx="120"
              cy="82"
              r="17"
              fill="var(--theme-accent, var(--color-accent))"
              opacity="0.9"
            />
            <circle
              cx="120"
              cy="82"
              r="13"
              fill="none"
              stroke="var(--color-bg)"
              strokeWidth="1"
              opacity="0.4"
            />
            <line x1="120" y1="72" x2="120" y2="92" stroke="var(--color-bg)" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
            <line x1="110" y1="77" x2="130" y2="87" stroke="var(--color-bg)" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
            <line x1="110" y1="87" x2="130" y2="77" stroke="var(--color-bg)" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
          </svg>
        </div>

        {/* Tap hint */}
        <p
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: "var(--type-ui-xs)",
            color: "var(--color-text-dark)",
            opacity: 0.4,
            letterSpacing: "0.15em",
            textTransform: "uppercase",
          }}
          aria-hidden="true"
        >
          Tap to open
        </p>
      </section>

      {/* Photos preview section */}
      {draft.photos.length > 0 && (
        <section
          aria-label="Photos preview"
          style={{
            background: "var(--color-bg)",
            padding: "var(--space-6)",
            display: "flex",
            flexDirection: "column",
            gap: "var(--space-4)",
            alignItems: "center",
          }}
        >
          <p
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: "var(--type-ui-xs)",
              color: "var(--color-text-dark)",
              opacity: 0.4,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
            }}
          >
            {draft.photos.length} moment{draft.photos.length !== 1 ? "s" : ""}
          </p>
          <div
            style={{
              display: "flex",
              gap: "var(--space-3)",
              flexWrap: "wrap",
              justifyContent: "center",
            }}
          >
            {draft.photos.slice(0, 3).map((photo, i) => (
              <div
                key={photo.id}
                style={{
                  background: "var(--theme-surface, var(--color-surface))",
                  padding: "6px 6px 18px 6px",
                  borderRadius: "3px",
                  boxShadow: "var(--theme-shadow, var(--shadow-polaroid))",
                  transform: `rotate(${photo.tilt}deg)`,
                  width: "90px",
                  flexShrink: 0,
                }}
                aria-hidden="true"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo.objectUrl}
                  alt={photo.caption || `Moment ${i + 1}`}
                  style={{
                    width: "100%",
                    aspectRatio: "4/5",
                    objectFit: "cover",
                    borderRadius: "2px",
                    display: "block",
                  }}
                />
                {photo.caption && (
                  <p
                    style={{
                      fontFamily: "var(--font-display), serif",
                      fontSize: "0.6rem",
                      fontStyle: "italic",
                      color: "var(--color-text-light)",
                      opacity: 0.7,
                      textAlign: "center",
                      marginTop: "4px",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {photo.caption}
                  </p>
                )}
              </div>
            ))}
            {draft.photos.length > 3 && (
              <div
                style={{
                  width: "90px",
                  aspectRatio: "4/5",
                  background: "rgba(255,255,255,0.06)",
                  borderRadius: "3px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <span
                  style={{
                    fontFamily: "var(--font-ui)",
                    fontSize: "var(--type-ui-xs)",
                    color: "var(--color-text-dark)",
                    opacity: 0.5,
                  }}
                >
                  +{draft.photos.length - 3}
                </span>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Song scene preview */}
      <section
        aria-label="Song preview"
        style={{
          background: "var(--color-bg)",
          padding: "var(--space-6) var(--space-4)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "var(--space-3)",
        }}
      >
        <p
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: "var(--type-ui-xs)",
            color: "var(--color-text-dark)",
            opacity: 0.45,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            margin: 0,
          }}
        >
          A song for you
        </p>

        {draft.songPreview ? (
          <div style={{ width: "min(100%, 280px)" }}>
            <SongSleeve
              song={draft.songPreview}
              compact={true}
              accessibleName={`Song preview: ${draft.songPreview.title}`}
            />
          </div>
        ) : draft.songUrl ? (
          /* Skeleton while url exists but preview is loading */
          <div
            style={{
              width: "min(100%, 260px)",
              height: "100px",
              borderRadius: "var(--radius-md)",
              background: "rgba(255, 255, 255, 0.04)",
              border: "1px solid rgba(255, 255, 255, 0.08)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "var(--space-3)",
              padding: "var(--space-3)",
            }}
          >
            <div
              style={{
                width: "60px",
                height: "60px",
                borderRadius: "6px",
                background: "rgba(255,255,255,0.08)",
              }}
            />
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "6px" }}>
              <div style={{ width: "80%", height: "12px", background: "rgba(255,255,255,0.08)", borderRadius: "4px" }} />
              <div style={{ width: "50%", height: "10px", background: "rgba(255,255,255,0.05)", borderRadius: "4px" }} />
            </div>
          </div>
        ) : (
          /* Placeholder when no song is added */
          <div
            style={{
              width: "min(100%, 260px)",
              padding: "var(--space-4)",
              borderRadius: "var(--radius-md)",
              border: "1px dashed rgba(255, 255, 255, 0.14)",
              textAlign: "center",
            }}
          >
            <p
              style={{
                fontFamily: "var(--font-ui)",
                fontSize: "var(--type-ui-xs)",
                color: "var(--color-text-dark)",
                opacity: 0.45,
                margin: 0,
              }}
            >
              Add a YouTube or Spotify song in Step 3
            </p>
          </div>
        )}
      </section>

      {/* Voice note placeholder */}
      {draft.voiceNote && (
        <section
          aria-label="Voice note preview"
          style={{
            background: "var(--color-bg)",
            padding: "var(--space-6)",
            display: "flex",
            alignItems: "center",
            gap: "var(--space-4)",
          }}
        >
          <div
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "50%",
              background: "var(--theme-accent, var(--color-accent))",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
            aria-hidden="true"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="var(--color-bg)">
              <path d="M8 5.14v14l11-7-11-7z" />
            </svg>
          </div>
          <div>
            <p
              style={{
                fontFamily: "var(--font-ui)",
                fontSize: "var(--type-ui-sm)",
                color: "var(--color-text-dark)",
                opacity: 0.8,
              }}
            >
              Voice note
            </p>
            <p
              style={{
                fontFamily: "var(--font-ui)",
                fontSize: "var(--type-ui-xs)",
                color: "var(--color-text-dark)",
                opacity: 0.4,
              }}
            >
              {Math.floor(draft.voiceNote.durationSeconds / 60)}:
              {String(Math.floor(draft.voiceNote.durationSeconds % 60)).padStart(2, "0")}
            </p>
          </div>
        </section>
      )}

      {/* Letter preview */}
      <section
        aria-label="Letter preview"
        style={{
          background: "var(--color-bg)",
          padding: "var(--space-6) var(--space-4)",
        }}
      >
        <div
          className="grain-overlay"
          style={{
            background: "var(--theme-surface, var(--color-surface))",
            borderRadius: "var(--radius-md)",
            padding: "var(--space-6)",
            boxShadow: "var(--theme-shadow, var(--shadow-card))",
            position: "relative",
          }}
        >
          <p
            style={{
              fontFamily: "var(--font-display), var(--font-display-deva), serif",
              fontSize: "0.9rem",
              fontStyle: "italic",
              fontWeight: 400,
              lineHeight: 1.7,
              color: "var(--color-text-light)",
              whiteSpace: "pre-wrap",
              opacity: draft.letter.trim() ? 1 : 0.4,
            }}
          >
            {letter}
          </p>
        </div>
      </section>

      {/* Theme accent line */}
      <div
        style={{
          height: "2px",
          background: "var(--theme-accent, var(--color-accent))",
          opacity: 0.3,
          margin: "0 var(--space-6)",
          borderRadius: "1px",
        }}
        aria-hidden="true"
      />

      {/* Theme label */}
      <div
        style={{
          padding: "var(--space-4) var(--space-6)",
          display: "flex",
          alignItems: "center",
          gap: "var(--space-2)",
        }}
      >
        <div
          style={{
            width: "10px",
            height: "10px",
            borderRadius: "50%",
            background: "var(--theme-accent, var(--color-accent))",
            flexShrink: 0,
          }}
          aria-hidden="true"
        />
        <p
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: "var(--type-ui-xs)",
            color: "var(--color-text-dark)",
            opacity: 0.45,
            letterSpacing: "0.1em",
          }}
        >
          {theme.label}
        </p>
      </div>

      {/* Spacer at bottom */}
      <div style={{ height: "var(--space-8)" }} />
    </div>
  );
}
