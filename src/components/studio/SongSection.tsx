"use client";

// ============================================================
// Birthday Film — Gift Studio: Song Section (Step 3)
// Paste YouTube / Spotify link, debounced 400ms preview fetch,
// shimmer skeleton, and live record-sleeve preview card.
// Free for all tiers (Basic, Premium, Deluxe).
// ============================================================

import React, { useEffect, useRef, useState, useCallback } from "react";
import en from "@/lib/messages/en.json";
import { useDraft } from "@/lib/studio/DraftContext";
import { FieldLabel } from "./FieldLabel";
import { parseSongUrl } from "@/lib/song/parseSongUrl";
import { SongSleeve } from "@/components/film/SongSleeve";
import { SongPreview } from "@/lib/studio/draftTypes";

const CSS = `
@keyframes songShimmer {
  0% {
    background-position: -200% 0;
  }
  100% {
    background-position: 200% 0;
  }
}

.song-skeleton {
  background: linear-gradient(
    90deg,
    rgba(255, 255, 255, 0.04) 25%,
    rgba(255, 255, 255, 0.12) 50%,
    rgba(255, 255, 255, 0.04) 75%
  );
  background-size: 200% 100%;
  animation: songShimmer 1.4s ease-in-out infinite;
}

@media (prefers-reduced-motion: reduce) {
  .song-skeleton {
    animation: none;
    background: rgba(255, 255, 255, 0.06);
  }
}
`;

export function SongSection() {
  const { draft, dispatch } = useDraft();
  const t = en.studio.song;

  const [rawInput, setRawInput] = useState(draft.songUrl || "");
  const [isFetching, setIsFetching] = useState(false);
  const [inlineError, setInlineError] = useState<string | null>(null);

  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const [prevSongUrl, setPrevSongUrl] = useState(draft.songUrl);
  if (draft.songUrl !== prevSongUrl) {
    setPrevSongUrl(draft.songUrl);
    setRawInput(draft.songUrl || "");
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
      if (abortControllerRef.current) abortControllerRef.current.abort();
    };
  }, []);

  const executePreviewFetch = useCallback(
    async (urlCandidate: string) => {
      const trimmed = urlCandidate.trim();
      if (!trimmed) {
        setInlineError(null);
        setIsFetching(false);
        dispatch({ type: "SET_SONG_URL", url: "" });
        dispatch({ type: "SET_SONG_PREVIEW", preview: null });
        return;
      }

      // 1. Client-side fast parse validation
      const parsed = parseSongUrl(trimmed);
      if (!parsed) {
        setInlineError(t.invalidLink);
        setIsFetching(false);
        return;
      }

      setInlineError(null);
      setIsFetching(true);

      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        const res = await fetch("/api/song/preview", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: trimmed }),
          signal: controller.signal,
        });

        if (!res.ok) {
          const errData = (await res.json().catch(() => null)) as { error?: string } | null;
          setInlineError(errData?.error || t.invalidLink);
          setIsFetching(false);
          return;
        }

        const previewData = (await res.json()) as SongPreview;
        dispatch({ type: "SET_SONG_URL", url: previewData.canonicalUrl });
        dispatch({ type: "SET_SONG_PREVIEW", preview: previewData });
        setInlineError(null);
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        // Graceful fallback: If network is slow/failed, keep canonical URL and display placeholder
        const fallbackSnapshot: SongPreview = {
          provider: parsed.provider,
          kind: parsed.kind,
          id: parsed.id,
          canonicalUrl: parsed.canonicalUrl,
          title: "A song for you",
          artist: parsed.provider === "spotify" ? "Spotify" : "YouTube",
          thumbUrl:
            parsed.provider === "youtube"
              ? `https://i.ytimg.com/vi/${parsed.id}/hqdefault.jpg`
              : null,
        };
        dispatch({ type: "SET_SONG_URL", url: parsed.canonicalUrl });
        dispatch({ type: "SET_SONG_PREVIEW", preview: fallbackSnapshot });
      } finally {
        setIsFetching(false);
      }
    },
    [dispatch, t.invalidLink]
  );

  const handleInputChange = (value: string) => {
    setRawInput(value);
    setInlineError(null);

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    if (!value.trim()) {
      setIsFetching(false);
      dispatch({ type: "SET_SONG_URL", url: "" });
      dispatch({ type: "SET_SONG_PREVIEW", preview: null });
      return;
    }

    // Debounce preview fetch by 400ms
    debounceTimerRef.current = setTimeout(() => {
      executePreviewFetch(value);
    }, 400);
  };

  const handlePasteClick = async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.readText) {
        const text = await navigator.clipboard.readText();
        if (text) {
          setRawInput(text);
          setInlineError(null);
          if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
          executePreviewFetch(text);
        }
      }
    } catch {
      // Fail silently as required
    }
  };

  const handleRemove = () => {
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    if (abortControllerRef.current) abortControllerRef.current.abort();
    setRawInput("");
    setInlineError(null);
    setIsFetching(false);
    dispatch({ type: "SET_SONG_URL", url: "" });
    dispatch({ type: "SET_SONG_PREVIEW", preview: null });
  };

  const introStyle = {
    fontFamily: "var(--font-ui)",
    fontSize: "var(--type-ui-sm)",
    color: "var(--color-text-dark)",
    opacity: 0.55,
  } as const;

  const currentPreview = draft.songPreview;

  return (
    <div
      className="s3-song-section"
      style={{
        marginTop: "var(--space-8)",
        padding: "var(--space-6)",
        borderRadius: "var(--radius-lg)",
        border: "1px solid var(--color-border)",
        background: "transparent",
      }}
    >
      <style>{CSS}</style>

      {/* Field Label with quiet (optional) tag */}
      <FieldLabel
        label={t.label}
        required={false}
        as="h3"
        htmlFor="studio-song-input"
        style={{
          fontFamily: "var(--font-display), var(--font-display-deva), serif",
          fontSize: "var(--type-display-md)",
          fontWeight: 400,
          color: "var(--color-text-dark)",
          margin: 0,
        }}
      />

      <p style={{ ...introStyle, marginTop: "var(--space-2)", marginBottom: "var(--space-4)" }}>
        {t.helperText}
      </p>

      {/* Live Record Sleeve Preview or Skeleton or Empty Input Form */}
      {currentPreview && !isFetching ? (
        <SongSleeve
          song={currentPreview}
          onRemove={handleRemove}
          removeLabel={t.removeButton}
          testLabel={t.listenButton}
        />
      ) : isFetching ? (
        /* Shimmer Skeleton Card */
        <div
          role="status"
          aria-label={t.checking}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "var(--space-4)",
            padding: "var(--space-5)",
            borderRadius: "var(--radius-lg)",
            background: "rgba(255, 255, 255, 0.02)",
            border: "1px solid rgba(255, 255, 255, 0.08)",
          }}
        >
          <div
            className="song-skeleton"
            style={{
              width: "110px",
              height: "110px",
              borderRadius: "8px",
              flexShrink: 0,
            }}
          />
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "10px" }}>
            <div
              className="song-skeleton"
              style={{ width: "35%", height: "18px", borderRadius: "999px" }}
            />
            <div
              className="song-skeleton"
              style={{ width: "75%", height: "24px", borderRadius: "6px" }}
            />
            <div
              className="song-skeleton"
              style={{ width: "50%", height: "16px", borderRadius: "6px" }}
            />
          </div>
        </div>
      ) : (
        /* Input Field with Paste & Clear Buttons */
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "var(--space-2)",
              flexWrap: "wrap",
            }}
          >
            <div style={{ position: "relative", flex: "1 1 260px" }}>
              <input
                id="studio-song-input"
                type="url"
                value={rawInput}
                onChange={(e) => handleInputChange(e.target.value)}
                onPaste={(e) => {
                  const pasted = e.clipboardData.getData("text");
                  if (pasted) {
                    setRawInput(pasted);
                    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
                    executePreviewFetch(pasted);
                  }
                }}
                placeholder={t.placeholder}
                aria-invalid={!!inlineError}
                aria-describedby={inlineError ? "song-input-error" : undefined}
                className="studio-input"
                style={{
                  width: "100%",
                  minHeight: "44px",
                  padding: "0 14px",
                  fontFamily: "var(--font-ui)",
                  fontSize: "var(--type-ui-sm)",
                  borderRadius: "var(--radius-md, 12px)",
                  border: inlineError
                    ? "1px solid var(--color-error, #E55353)"
                    : "1px solid rgba(255, 255, 255, 0.18)",
                  background: "transparent",
                  color: "var(--color-text-dark)",
                }}
              />
            </div>

            <button
              type="button"
              onClick={handlePasteClick}
              className="studio-ghost-btn"
              style={{
                minHeight: "44px",
                padding: "0 16px",
                fontSize: "var(--type-ui-sm)",
                borderRadius: "var(--radius-md, 12px)",
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
              }}
              title="Paste from clipboard"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
                <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
              </svg>
              {t.pasteButton}
            </button>

            {rawInput && (
              <button
                type="button"
                onClick={handleRemove}
                className="studio-ghost-btn"
                style={{
                  minHeight: "44px",
                  padding: "0 14px",
                  fontSize: "var(--type-ui-sm)",
                  borderRadius: "var(--radius-md, 12px)",
                  color: "var(--color-error, #E55353)",
                  borderColor: "rgba(229, 83, 83, 0.28)",
                }}
                aria-label={t.removeButton}
              >
                {t.removeButton}
              </button>
            )}
          </div>

          {/* Friendly Inline Error Message */}
          {inlineError && (
            <p
              id="song-input-error"
              role="alert"
              style={{
                margin: "4px 0 0",
                fontFamily: "var(--font-ui)",
                fontSize: "var(--type-ui-xs)",
                color: "var(--color-error, #E55353)",
              }}
            >
              {inlineError}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
