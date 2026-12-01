"use client";

/**
 * MomentsScene — P5 Story Engine (Scene 4: "Memory line")
 *
 * Story: Photos hang from a string with small champagne pegs, like prints
 * drying in a darkroom. They gradually develop row-by-row as the user scrolls.
 * Tapping any photo opens an accessible bottom-sheet lightbox.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { SceneFrame } from "../SceneFrame";
import en from "@/lib/messages/en.json";
import type { SceneProps } from "../types";
import type { MockPhoto } from "@/lib/mock/gift-aarav";

// ─── Constants & Aspect Ratio Bounds ─────────────────────────────────────────

const MIN_RATIO = 0.6;
const MAX_RATIO = 1.5;
const DEFAULT_RATIO = 0.8; // 4:5

function clampRatio(aspectRatio?: number): number {
  if (aspectRatio && Number.isFinite(aspectRatio) && aspectRatio > 0) {
    return Math.min(MAX_RATIO, Math.max(MIN_RATIO, aspectRatio));
  }
  return DEFAULT_RATIO;
}

// ─── CSS Animations ──────────────────────────────────────────────────────────

const MOMENTS_CSS = `
@keyframes photoSwayAnim {
  0%   { transform: rotate(-1.5deg); }
  100% { transform: rotate(1.5deg); }
}

@keyframes photoDevelopAnim {
  0% {
    opacity: 0.35;
    filter: sepia(0.85) brightness(0.7) contrast(1.15);
  }
  100% {
    opacity: 1;
    filter: none;
  }
}

@keyframes sheetRiseAnim {
  from { transform: translateY(100%); opacity: 0; }
  to   { transform: translateY(0);    opacity: 1; }
}

@keyframes scrimFadeAnim {
  from { opacity: 0; }
  to   { opacity: 1; }
}

/* Sway only animates while scene is active AND row is intersecting */
[data-active="true"] [data-visible="true"] .photo-sway {
  animation: photoSwayAnim var(--sway-duration, 6s) ease-in-out infinite alternate;
  animation-delay: var(--sway-delay, 0s);
}

/* Development animation triggers once when data-developed="true" */
[data-developed="true"] .photo-develop {
  animation: photoDevelopAnim 1.6s var(--ease-cinematic) forwards;
  animation-delay: var(--dev-delay, 0ms);
}

.moments-row-scroll {
  width: 100%;
  overflow-x: auto;
  overflow-y: hidden;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  -ms-overflow-style: none;
  touch-action: pan-x pan-y;
}
.moments-row-scroll::-webkit-scrollbar {
  display: none;
}

@media (prefers-reduced-motion: reduce) {
  .photo-sway {
    animation: none !important;
    transform: none !important;
  }
  .photo-develop {
    animation: none !important;
    opacity: 1 !important;
    filter: none !important;
  }
  .sheet-rise {
    animation: none !important;
    transform: none !important;
  }
}
`;

// ─── Helper Hook for Responsive Columns (2 on mobile, 3 on >=640px) ──────────

function usePhotosPerRow() {
  const [perRow, setPerRow] = useState(() =>
    typeof window !== "undefined" && window.innerWidth >= 640 ? 3 : 2
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(min-width: 640px)");
    const handler = (e: MediaQueryListEvent) => setPerRow(e.matches ? 3 : 2);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  return perRow;
}

// ─── Main MomentsScene Component ─────────────────────────────────────────────

export function MomentsScene({
  gift,
  active,
  markDone,
  reducedMotion,
  mode,
}: SceneProps) {
  const t = en.storyScenes;
  const isDemo = mode === "demo";
  const photos = useMemo(
    () => (Array.isArray(gift.photos) ? gift.photos : []),
    [gift.photos]
  );

  const perRow = usePhotosPerRow();

  // Chunk photos into rows
  const rows = useMemo(() => {
    const result: MockPhoto[][] = [];
    for (let i = 0; i < photos.length; i += perRow) {
      result.push(photos.slice(i, i + perRow));
    }
    return result;
  }, [photos, perRow]);

  // Lightbox state
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // References
  const hasMarkedDone = useRef(false);
  const rowElementsRef = useRef<(HTMLDivElement | null)[]>([]);
  const photoButtonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const sheetContentRef = useRef<HTMLDivElement | null>(null);

  // Touch swipe tracking for lightbox
  const touchStartX = useRef<number | null>(null);

  // Mark done helper
  const triggerDone = useCallback(() => {
    if (!hasMarkedDone.current) {
      hasMarkedDone.current = true;
      markDone();
    }
  }, [markDone]);

  // Open lightbox (disabled in demo mode)
  const handleOpenPhoto = useCallback(
    (index: number) => {
      if (isDemo) return;
      setLightboxIndex(index);
      triggerDone(); // Completed when at least one photo is opened
    },
    [isDemo, triggerDone]
  );

  // Close lightbox
  const handleCloseLightbox = useCallback(() => {
    const prevIndex = lightboxIndex;
    setLightboxIndex(null);

    // Restore focus to trigger photo button
    if (prevIndex !== null) {
      setTimeout(() => {
        photoButtonRefs.current[prevIndex]?.focus();
      }, 50);
    }
  }, [lightboxIndex]);

  // Navigate photos in lightbox
  const handleNavigatePhoto = useCallback(
    (delta: number) => {
      setLightboxIndex((curr) => {
        if (curr === null) return null;
        const next = curr + delta;
        if (next < 0 || next >= photos.length) return curr;
        return next;
      });
    },
    [photos.length]
  );

  // IntersectionObserver for row visibility, development, and last row completion
  useEffect(() => {
    if (!active || typeof window === "undefined" || !("IntersectionObserver" in window)) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const target = entry.target as HTMLElement;
          const isIntersecting = entry.isIntersecting;

          // Update visibility DOM attribute (no React state used)
          target.setAttribute("data-visible", isIntersecting ? "true" : "false");

          // Trigger one-time development
          if (isIntersecting && !target.hasAttribute("data-developed")) {
            target.setAttribute("data-developed", "true");
          }

          // Check if last row entered viewport
          if (isIntersecting && target.getAttribute("data-last-row") === "true") {
            triggerDone();
          }
        }
      },
      {
        threshold: 0.15,
        rootMargin: "0px 0px 80px 0px",
      }
    );

    const elements = rowElementsRef.current;
    for (const el of elements) {
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [active, rows, triggerDone]);

  // Lightbox Focus Trapping and Keyboard Handlers (disabled in demo mode)
  useEffect(() => {
    if (lightboxIndex === null || isDemo) return;

    // Focus close button on open
    closeBtnRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleCloseLightbox();
        return;
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        handleNavigatePhoto(-1);
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        handleNavigatePhoto(1);
        return;
      }
      if (e.key === "Tab") {
        // Focus trap inside lightbox dialog
        const modal = sheetContentRef.current;
        if (!modal) return;
        const focusables = modal.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxIndex, isDemo, handleCloseLightbox, handleNavigatePhoto]);

  // Touch Swipe Handlers for Lightbox
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = e.changedTouches[0].clientX - touchStartX.current;
    const SWIPE_THRESHOLD = 45;

    if (diff < -SWIPE_THRESHOLD) {
      // Swipe left -> Next photo
      handleNavigatePhoto(1);
    } else if (diff > SWIPE_THRESHOLD) {
      // Swipe right -> Previous photo
      handleNavigatePhoto(-1);
    }
    touchStartX.current = null;
  };

  const totalPhotos = photos.length;
  const countPillText = t.momentsCount.replace("{count}", String(totalPhotos));

  return (
    <SceneFrame kicker={t.momentsKicker} title={t.momentsTitle}>
      <style>{MOMENTS_CSS}</style>

      {/* Main container with data-active for CSS control */}
      <div
        data-active={active ? "true" : "false"}
        style={{
          width: "100%",
          maxWidth: 720,
          margin: "0 auto",
          padding: "0 var(--space-4, 16px)",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          position: "relative",
          containerType: "inline-size",
        }}
      >
        {/* Photo Count Pill at top of scroll area */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            padding: "4px 14px",
            borderRadius: "999px",
            background: "var(--color-fill, rgba(168,90,100,0.06))",
            border: "1px solid var(--color-line, rgba(143,70,80,0.14))",
            fontFamily: "var(--font-ui)",
            fontSize: "0.75rem",
            fontWeight: 600,
            letterSpacing: "0.06em",
            color: "var(--color-accent-strong)",
            marginBottom: 28,
          }}
        >
          {countPillText}
        </div>

        {/* Rows of hanging photos */}
        <div
          style={{
            width: "100%",
            display: "flex",
            flexDirection: "column",
            gap: 36,
          }}
        >
          {rows.map((rowPhotos, rowIndex) => {
            const isLastRow = rowIndex === rows.length - 1;

            return (
              <div
                key={rowIndex}
                ref={(el) => {
                  rowElementsRef.current[rowIndex] = el;
                }}
                data-visible="false"
                data-last-row={isLastRow ? "true" : "false"}
                style={{
                  position: "relative",
                  width: "100%",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                }}
              >
                {/* Horizontal scroll wrapper scoped strictly to this hanging row */}
                <div
                  className="moments-row-scroll"
                  style={{
                    padding: "12px 4px",
                    margin: "-12px 0",
                    boxSizing: "border-box",
                  }}
                >
                  <div
                    style={{
                      width: "max-content",
                      minWidth: "100%",
                      margin: "0 auto",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                    }}
                  >
                    {/* SVG Hanging String with ~1.5px gentle sag */}
                    <div
                      style={{
                        position: "relative",
                        width: "100%",
                        height: 14,
                        overflow: "visible",
                        pointerEvents: "none",
                      }}
                      aria-hidden="true"
                    >
                      <svg
                        viewBox="0 0 100 12"
                        preserveAspectRatio="none"
                        style={{
                          width: "100%",
                          height: 12,
                          display: "block",
                          overflow: "visible",
                        }}
                      >
                        <path
                          d="M 0 3 Q 50 6.5 100 3"
                          fill="none"
                          stroke="color-mix(in srgb, var(--color-ink-strong) 35%, transparent)"
                          strokeWidth="1.2"
                        />
                      </svg>
                    </div>

                    {/* Photos hanging from this row's string */}
                    <div
                      style={{
                        width: "100%",
                        display: "flex",
                        justifyContent: "space-around",
                        alignItems: "flex-start",
                        gap: "clamp(10px, 3cqw, 16px)",
                        marginTop: -6,
                      }}
                    >
                      {rowPhotos.map((photo, colIndex) => {
                        const globalIndex = rowIndex * perRow + colIndex;
                        const ratio = clampRatio(photo.aspectRatio);

                        // Deterministic sway timing
                        const swayDuration = 5.2 + ((globalIndex * 7) % 19) * 0.1;
                        const swayDelay = ((globalIndex * 11) % 17) * 0.1;

                        // Stagger 250ms development delay per photo in the row
                        const devDelay = colIndex * 250;

                        return (
                          <div
                            key={photo.id || globalIndex}
                            style={{
                              position: "relative",
                              display: "flex",
                              flexDirection: "column",
                              alignItems: "center",
                              transformOrigin: "50% 0",
                              ["--sway-duration" as string]: `${swayDuration}s`,
                              ["--sway-delay" as string]: `${swayDelay}s`,
                            }}
                            className={!reducedMotion ? "photo-sway" : undefined}
                          >
                            {/* Champagne Peg */}
                            <div
                              style={{
                                position: "absolute",
                                top: -8,
                                left: "50%",
                                transform: "translateX(-50%)",
                                width: 8,
                                height: 16,
                                borderRadius: 2,
                                background: "#ECC86C",
                                border: "0.5px solid rgba(0,0,0,0.2)",
                                boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
                                zIndex: 10,
                                pointerEvents: "none",
                              }}
                              aria-hidden="true"
                            />

                            {/* Interactive Polaroid Button */}
                            <button
                              ref={(el) => {
                                photoButtonRefs.current[globalIndex] = el;
                              }}
                              type="button"
                              onClick={() => handleOpenPhoto(globalIndex)}
                              aria-label={`View photo ${globalIndex + 1}: ${photo.caption || "Memory"
                                }`}
                              style={{
                                padding: 0,
                                margin: 0,
                                background: "transparent",
                                border: "none",
                                cursor: "pointer",
                                outline: "none",
                                minWidth: 44,
                                minHeight: 44,
                                textAlign: "inherit",
                              }}
                            >
                              {/* Polaroid Card Frame */}
                              <div
                                style={{
                                  background: "var(--color-surface)",
                                  border: "1px solid var(--color-line)",
                                  boxShadow: "var(--shadow-card)",
                                  borderRadius: 4,
                                  padding: "8px 8px 16px 8px",
                                  display: "flex",
                                  flexDirection: "column",
                                  width:
                                    perRow === 3
                                      ? "clamp(96px, 28cqw, 175px)"
                                      : "clamp(130px, 42cqw, 195px)",
                                  boxSizing: "border-box",
                                  transition: "transform 200ms var(--ease-default)",
                                }}
                              >
                                {/* Photo Image Area */}
                                <div
                                  style={{
                                    position: "relative",
                                    width: "100%",
                                    aspectRatio: String(ratio),
                                    borderRadius: 2,
                                    overflow: "hidden",
                                    background: "rgba(0,0,0,0.04)",
                                    ["--dev-delay" as string]: `${devDelay}ms`,
                                  }}
                                  className={
                                    !reducedMotion ? "photo-develop" : undefined
                                  }
                                >
                                  <Image
                                    src={photo.src}
                                    alt={photo.caption || `Memory photo ${globalIndex + 1}`}
                                    fill
                                    sizes="(max-width: 640px) 45vw, 220px"
                                    style={{ objectFit: "cover" }}
                                    loading="lazy"
                                  />
                                </div>

                                {/* Caption */}
                                {photo.caption && (
                                  <p
                                    style={{
                                      margin: "8px 0 0",
                                      textAlign: "center",
                                      fontFamily: "var(--font-heading)",
                                      fontStyle: "italic",
                                      fontSize: "var(--type-ui-sm, 0.8125rem)",
                                      color: "var(--color-text-light)",
                                      lineHeight: 1.3,
                                      overflow: "hidden",
                                      textOverflow: "ellipsis",
                                      whiteSpace: "nowrap",
                                      minHeight: "1.2em",
                                    }}
                                  >
                                    {photo.caption}
                                  </p>
                                )}
                              </div>
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Lightbox / Bottom Sheet Dialog */}
      {lightboxIndex !== null && photos[lightboxIndex] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Photo lightbox"
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(14, 14, 16, 0.72)",
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter: "blur(8px)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
            alignItems: "center",
            zIndex: 80,
            boxSizing: "border-box",
            animation: !reducedMotion
              ? "scrimFadeAnim 200ms ease-out"
              : undefined,
          }}
          onClick={(e) => {
            // Dismiss when backdrop / scrim is clicked
            if (e.target === e.currentTarget) handleCloseLightbox();
          }}
        >
          <div
            ref={sheetContentRef}
            className={!reducedMotion ? "sheet-rise" : undefined}
            style={{
              position: "relative",
              width: "100%",
              maxWidth: 480,
              maxHeight: "90vh",
              background: "var(--color-surface)",
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              border: "1px solid var(--color-line)",
              boxShadow: "var(--shadow-card)",
              padding: "16px 20px 28px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              boxSizing: "border-box",
              overflowY: "auto",
              animation: !reducedMotion
                ? "sheetRiseAnim 300ms var(--ease-cinematic) forwards"
                : undefined,
            }}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            {/* Top Toolbar: Counter & Close Button */}
            <div
              style={{
                width: "100%",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 16,
              }}
            >
              {/* Photo Counter */}
              <span
                style={{
                  fontFamily: "var(--font-ui)",
                  fontSize: "var(--type-ui-sm, 0.8125rem)",
                  fontWeight: 600,
                  letterSpacing: "0.08em",
                  color: "var(--color-muted)",
                }}
              >
                {t.lightboxCounter
                  .replace("{current}", String(lightboxIndex + 1))
                  .replace("{total}", String(totalPhotos))}
              </span>

              {/* Close Button */}
              <button
                ref={closeBtnRef}
                type="button"
                onClick={handleCloseLightbox}
                aria-label={t.lightboxClose}
                style={{
                  minWidth: 44,
                  minHeight: 44,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  fontSize: "1.25rem",
                  color: "var(--color-ink-strong)",
                  lineHeight: 1,
                  padding: 8,
                }}
              >
                ✕
              </button>
            </div>

            {/* Large Polaroid Frame in Bottom Sheet */}
            <div
              style={{
                background: "var(--color-surface)",
                border: "1px solid var(--color-line)",
                boxShadow: "var(--shadow-soft)",
                borderRadius: 6,
                padding: "10px 10px 20px 10px",
                width: "min(88vw, 360px)",
                display: "flex",
                flexDirection: "column",
                boxSizing: "border-box",
              }}
            >
              <div
                style={{
                  position: "relative",
                  width: "100%",
                  aspectRatio: String(
                    clampRatio(photos[lightboxIndex].aspectRatio)
                  ),
                  borderRadius: 3,
                  overflow: "hidden",
                  background: "rgba(0,0,0,0.05)",
                }}
              >
                <Image
                  src={photos[lightboxIndex].src}
                  alt={
                    photos[lightboxIndex].caption ||
                    `Photo ${lightboxIndex + 1}`
                  }
                  fill
                  sizes="(max-width: 640px) 90vw, 380px"
                  style={{ objectFit: "cover" }}
                  loading="lazy"
                />
              </div>

              {/* Photo Caption */}
              {photos[lightboxIndex].caption && (
                <p
                  style={{
                    margin: "12px 0 0",
                    textAlign: "center",
                    fontFamily: "var(--font-heading)",
                    fontStyle: "italic",
                    fontSize: "var(--type-ui-md, 1rem)",
                    lineHeight: 1.4,
                    color: "var(--color-ink-strong)",
                    textWrap: "pretty",
                  }}
                >
                  {photos[lightboxIndex].caption}
                </p>
              )}
            </div>

            {/* Navigation Controls: Prev / Next Buttons */}
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                gap: 20,
                marginTop: 20,
                width: "100%",
              }}
            >
              <button
                type="button"
                onClick={() => handleNavigatePhoto(-1)}
                disabled={lightboxIndex === 0}
                aria-label={t.lightboxPrev}
                style={{
                  minWidth: 44,
                  minHeight: 44,
                  padding: "8px 20px",
                  borderRadius: 999,
                  background: "var(--color-fill, rgba(168,90,100,0.06))",
                  border: "1px solid var(--color-line)",
                  color:
                    lightboxIndex === 0
                      ? "var(--color-muted)"
                      : "var(--color-ink-strong)",
                  fontFamily: "var(--font-ui)",
                  fontSize: "var(--type-ui-sm, 0.875rem)",
                  fontWeight: 600,
                  cursor: lightboxIndex === 0 ? "not-allowed" : "pointer",
                  opacity: lightboxIndex === 0 ? 0.45 : 1,
                  transition: "opacity 200ms ease",
                }}
              >
                {t.lightboxPrev}
              </button>

              <button
                type="button"
                onClick={() => handleNavigatePhoto(1)}
                disabled={lightboxIndex === totalPhotos - 1}
                aria-label={t.lightboxNext}
                style={{
                  minWidth: 44,
                  minHeight: 44,
                  padding: "8px 20px",
                  borderRadius: 999,
                  background: "var(--color-fill, rgba(168,90,100,0.06))",
                  border: "1px solid var(--color-line)",
                  color:
                    lightboxIndex === totalPhotos - 1
                      ? "var(--color-muted)"
                      : "var(--color-ink-strong)",
                  fontFamily: "var(--font-ui)",
                  fontSize: "var(--type-ui-sm, 0.875rem)",
                  fontWeight: 600,
                  cursor:
                    lightboxIndex === totalPhotos - 1 ? "not-allowed" : "pointer",
                  opacity: lightboxIndex === totalPhotos - 1 ? 0.45 : 1,
                  transition: "opacity 200ms ease",
                }}
              >
                {t.lightboxNext}
              </button>
            </div>
          </div>
        </div>
      )}
    </SceneFrame>
  );
}
