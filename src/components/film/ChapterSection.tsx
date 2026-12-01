"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { PolaroidPhoto } from "./PolaroidPhoto";
import { MockPhoto } from "@/lib/mock/gift-aarav";
import { triggerSideSparkles } from "@/lib/film/sideSparkles";

interface ChapterSectionProps {
  photos: MockPhoto[];
  currentIndex: number;
  onNavigate: (index: number) => void;
  /** Whether each photo has been seen before (skip develop animation) */
  seenIndices?: Set<number>;
  hasTapeStrips?: boolean;
}

const AUTO_ADVANCE_DELAY = 6000; // 6s

/**
 * ChapterSection — Photo memory chapters.
 *
 * Displays one polaroid per chapter on a dark "desk" with grain.
 * Previous photos stack dimmed behind.
 * Auto-advance every 6s; pauses on manual nav or press-hold.
 * Swipe-left = next, swipe-right = prev.
 * Arrow keys navigate.
 */
export function ChapterSection({
  photos,
  currentIndex,
  onNavigate,
  seenIndices = new Set(),
  hasTapeStrips = false,
}: ChapterSectionProps) {
  const [paused, setPaused] = useState(false);
  const [manuallyNavigated, setManuallyNavigated] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const holdRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Touch swipe state
  const touchStartX = useRef<number | null>(null);
  const SWIPE_THRESHOLD = 50;

  const go = useCallback(
    (delta: number) => {
      const next = currentIndex + delta;
      if (next < 0 || next >= photos.length) return;
      if (delta > 0) {
        triggerSideSparkles();
      }
      setManuallyNavigated(true);
      onNavigate(next);
    },
    [currentIndex, photos.length, onNavigate]
  );

  // Auto-advance
  useEffect(() => {
    if (manuallyNavigated || paused) return;
    timerRef.current = setTimeout(() => {
      if (currentIndex < photos.length - 1) {
        onNavigate(currentIndex + 1);
      }
    }, AUTO_ADVANCE_DELAY);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [currentIndex, manuallyNavigated, paused, photos.length, onNavigate]);

  // Keyboard navigation
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [go]);

  // Touch handlers
  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    holdRef.current = setTimeout(() => setPaused(true), 300);
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (holdRef.current) clearTimeout(holdRef.current);
    if (paused) { setPaused(false); return; }
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(dx) > SWIPE_THRESHOLD) {
      go(dx < 0 ? 1 : -1);
    }
    touchStartX.current = null;
  };

  // Tap-zone navigation (left/right half)
  const onTapZone = (side: "left" | "right") => {
    go(side === "right" ? 1 : -1);
  };

  const navButtonStyle = {
    minHeight: "44px",
    borderColor: "var(--theme-accent-text, var(--color-accent-strong))",
    color: "var(--theme-accent-text, var(--color-accent-strong))",
    fontFamily: "var(--font-ui)",
    fontSize: "var(--type-ui-sm)",
    background: "transparent",
    transitionTimingFunction: "var(--ease-default)",
  } as const;

  return (
    <div
      className="grain-overlay relative flex flex-col items-center justify-center w-full min-h-dvh overflow-hidden select-none"
      style={{ background: "var(--color-bg)" }}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {/* Desk with stacked previous polaroids */}
      <div className="relative flex items-center justify-center" style={{ minHeight: "min(85dvh, 600px)" }}>
        {/* Previous photos stack (dimmed, behind) */}
        {photos.slice(0, currentIndex).map((photo, i) => {
          const depthIndex = currentIndex - i;
          return (
            <div
              key={photo.id}
              className="absolute"
              style={{
                transform: `rotate(${photo.tiltSeed * 0.5}deg) scale(${Math.max(0.82, 1 - depthIndex * 0.06)})`,
                zIndex: photos.length - depthIndex,
                opacity: Math.max(0.15, 0.35 - depthIndex * 0.06),
                filter: "brightness(0.5)",
                pointerEvents: "none",
              }}
              aria-hidden="true"
            >
              <div
                style={{
                  background: "var(--theme-surface, var(--color-surface))",
                  padding: "10px 10px 24px 10px",
                  borderRadius: "4px",
                  width: "min(78vw, 280px)",
                  aspectRatio: "4/5",
                  boxShadow: "var(--theme-shadow)",
                }}
              />
            </div>
          );
        })}

        {/* Current polaroid */}
        <div className="relative" style={{ zIndex: photos.length + 1 }}>
          <PolaroidPhoto
            key={currentIndex}
            src={photos[currentIndex].src}
            caption={photos[currentIndex].caption}
            tilt={photos[currentIndex].tiltSeed}
            developed={seenIndices.has(currentIndex)}
            isLast={currentIndex === photos.length - 1}
            hasTapeStrips={hasTapeStrips}
            aspectRatio={photos[currentIndex].aspectRatio}
            alt={photos[currentIndex].caption || `Photo ${currentIndex + 1}`}
          />
        </div>
      </div>

      {/* Paused indicator */}
      {paused && (
        <p
          className="absolute top-12 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-xs"
          style={{
            background: "var(--color-surface)",
            color: "var(--color-ink-strong)",
            fontFamily: "var(--font-ui)",
            border: "1px solid var(--color-line)",
            backdropFilter: "blur(8px)",
          }}
          aria-live="polite"
        >
          Paused
        </p>
      )}

      {/* Tap zones — left/right halves for desktop/a11y */}
      <button
        className="absolute left-0 top-0 h-full w-1/2 opacity-0 cursor-w-resize"
        onClick={() => onTapZone("left")}
        aria-label="Previous memory"
        tabIndex={-1}
      />
      <button
        className="absolute right-0 top-0 h-full w-1/2 opacity-0 cursor-e-resize"
        onClick={() => onTapZone("right")}
        aria-label="Next memory"
        tabIndex={-1}
      />

      {/* Navigation row: Back, counter, Next. One row, so nothing overlaps. */}
      <div
        className="absolute left-1/2 flex items-center justify-center gap-4"
        style={{
          bottom: "calc(40px + env(safe-area-inset-bottom, 0px))",
          transform: "translateX(-50%)",
          width: "max-content",
          maxWidth: "calc(100% - 32px)",
        }}
        aria-label="Memory navigation"
      >
        <button
          onClick={() => go(-1)}
          disabled={currentIndex === 0}
          className="px-4 py-2 rounded-full border transition-all duration-200 disabled:opacity-25"
          style={navButtonStyle}
          aria-label="Previous memory"
        >
          ← Back
        </button>

        <p
          className="text-center tracking-widest uppercase m-0"
          style={{
            minWidth: "56px",
            fontFamily: "var(--font-ui)",
            fontSize: "var(--type-ui-xs)",
            color: "var(--color-text-dark)",
            opacity: 0.55,
            letterSpacing: "0.16em",
            fontVariantNumeric: "tabular-nums",
            whiteSpace: "nowrap",
          }}
          aria-live="polite"
          aria-atomic="true"
        >
          {currentIndex + 1} / {photos.length}
        </p>

        <button
          onClick={() => go(1)}
          disabled={currentIndex === photos.length - 1}
          className="px-4 py-2 rounded-full border transition-all duration-200 disabled:opacity-25"
          style={navButtonStyle}
          aria-label="Next memory"
        >
          Next →
        </button>
      </div>

      {/* Swipe hint */}
      <p
        className="absolute left-1/2 -translate-x-1/2 text-center m-0"
        style={{
          bottom: "calc(14px + env(safe-area-inset-bottom, 0px))",
          fontFamily: "var(--font-ui)",
          fontSize: "var(--type-ui-xs)",
          color: "var(--color-text-dark)",
          opacity: 0.3,
          whiteSpace: "nowrap",
        }}
        aria-hidden="true"
      >
        swipe to navigate ›
      </p>
    </div>
  );
}