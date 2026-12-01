"use client";

/**
 * LetterScene — P3 rich reveal (scene 2)
 *
 * Layout:
 *  - Lower region: small open envelope illustration (decorative).
 *  - Upper region: letter card rises from the envelope opening
 *    (translateY 100% → 0, 600 ms). Rise starts automatically after
 *    600 ms OR immediately when the user taps "Read the letter".
 *  - TypewriterLetter types the gift.letter text.
 *  - "Skip typing" button shows full text at once.
 *  - Calls markDone() when typing completes.
 *
 * Reduced motion: letter card appears instantly, full text shown at once.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { TypewriterLetter } from "@/components/film/TypewriterLetter";
import en from "@/lib/messages/en.json";
import type { SceneProps } from "../types";

// ─── CSS ──────────────────────────────────────────────────────────────────────

const LETTER_CSS = `
@keyframes letterRise {
  from { transform: translateY(100%); opacity: 0; }
  to   { transform: translateY(0);   opacity: 1; }
}
.letter-card-rising {
  animation: letterRise 600ms cubic-bezier(0.22,1,0.36,1) forwards;
}
@media (prefers-reduced-motion: reduce) {
  .letter-card-rising {
    animation: none !important;
    transform: translateY(0) !important;
    opacity: 1 !important;
  }
}
`;

// ─── Mini open envelope illustration ─────────────────────────────────────────

function MiniEnvelope() {
  return (
    <svg
      viewBox="0 0 120 72"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{ width: "100%", maxWidth: 180, display: "block" }}
    >
      {/* Back panel */}
      <rect x="2" y="18" width="116" height="52" rx="6" fill="var(--color-fill-muted, #E8DDD5)" />
      {/* Flap — open (rotated up) */}
      <path d="M2 18 L60 46 L118 18" fill="var(--color-surface, #F7F2EE)" stroke="var(--color-line, #D9CFC8)" strokeWidth="1" />
      {/* V pocket fold lines */}
      <line x1="2" y1="70" x2="60" y2="42" stroke="var(--color-line, #D9CFC8)" strokeWidth="0.8" />
      <line x1="118" y1="70" x2="60" y2="42" stroke="var(--color-line, #D9CFC8)" strokeWidth="0.8" />
      {/* Front face */}
      <path d="M2 18 L2 70 L118 70 L118 18 L60 46 Z" fill="var(--color-surface, #F7F2EE)" />
      {/* Rim */}
      <rect x="2" y="18" width="116" height="52" rx="6" stroke="var(--color-line, #D9CFC8)" strokeWidth="1" fill="none" />
    </svg>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

export function LetterScene({ gift, active, markDone, reducedMotion, mode }: SceneProps) {
  const t = en.storyScenes;
  const isDemo = mode === "demo";

  const [risen, setRisen] = useState(() => reducedMotion);
  const [showAll, setShowAll] = useState(() => reducedMotion);
  const autoRiseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Auto-rise after 600 ms when active (unless reduced motion — handled via lazy initial state)
  useEffect(() => {
    if (!active || reducedMotion) {
      if (autoRiseTimer.current) {
        clearTimeout(autoRiseTimer.current);
        autoRiseTimer.current = null;
      }
      return;
    }
    autoRiseTimer.current = setTimeout(() => setRisen(true), 600);
    return () => {
      if (autoRiseTimer.current) clearTimeout(autoRiseTimer.current);
    };
  }, [active, reducedMotion]);

  const handleRead = useCallback(() => {
    if (autoRiseTimer.current) {
      clearTimeout(autoRiseTimer.current);
      autoRiseTimer.current = null;
    }
    setRisen(true);
  }, []);

  const handleSkip = useCallback(() => setShowAll(true), []);

  const handleComplete = useCallback(() => markDone(), [markDone]);

  const lang = "lang" in gift ? (gift.lang as string | undefined) : undefined;
  const letter = gift.letter ?? "";

  return (
    <div
      style={{
        position: "relative",
        minHeight: "100dvh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: isDemo ? "center" : "flex-end",
        padding: isDemo
          ? "120px var(--space-4, 16px) 96px"
          : "calc(env(safe-area-inset-top, 0px) + 56px) var(--space-4, 16px) calc(env(safe-area-inset-bottom, 0px) + 24px)",
        boxSizing: "border-box",
        overflow: "hidden",
      }}
    >
      <style>{LETTER_CSS}</style>

      {/* Scene kicker + title (above the envelope) */}
      <div
        style={{
          position: "absolute",
          top: "calc(env(safe-area-inset-top, 0px) + 64px)",
          left: 0,
          right: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 4,
          pointerEvents: "none",
          zIndex: 10,
        }}
      >
        <p
          style={{
            margin: 0,
            fontFamily: "var(--font-ui), sans-serif",
            fontSize: "clamp(10px, 2.4cqw, 11px)",
            fontWeight: 600,
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            color: "var(--theme-accent-text, var(--color-accent-strong))",
          }}
        >
          {t.letterKicker}
        </p>
        <h1
          style={{
            margin: 0,
            fontFamily: "var(--font-display), serif",
            fontSize: "clamp(26px, 6cqw, 40px)",
            fontWeight: 300,
            color: "var(--color-text-dark)",
          }}
        >
          {t.letterTitle}
        </h1>
      </div>

      {/* Main vertical stack: envelope below, letter card above */}
      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: 540,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 0,
        }}
      >
        {/* Letter card — rises from behind the envelope */}
        <div
          style={{
            position: "relative",
            width: "100%",
            zIndex: 10,
            // 78dvh cap in full view; bounded cleanly inside embedded phone demo
            maxHeight: isDemo ? "460px" : "78dvh",
            overflowY: risen ? "auto" : "hidden",
            overflowX: "hidden",
            // Clip overflow during rise animation
            borderRadius: "clamp(10px, 2cqw, 16px)",
            // Animate rise
            ...(risen
              ? { opacity: 1, transform: "translateY(0)" }
              : { opacity: 0, transform: "translateY(100%)" }),
          }}
          className={risen && !reducedMotion ? "letter-card-rising" : undefined}
        >
          <div
            style={{
              background: "linear-gradient(180deg, #FFFDFB 0%, #FFF7F3 100%)",
              border: "1px solid var(--color-line)",
              boxShadow: "0 12px 32px -8px rgba(168, 90, 100, 0.14)",
              borderRadius: "inherit",
              overflow: "hidden",
            }}
          >
            <TypewriterLetter
              text={letter}
              lang={lang}
              speed={reducedMotion || showAll ? 0 : 40}
              onComplete={handleComplete}
              showAll={showAll || reducedMotion}
              variant="blush"
            />
          </div>
        </div>

        {/* Mini envelope illustration below the letter card */}
        <div
          style={{
            width: "clamp(120px, 36cqw, 180px)",
            marginTop: -16,
            zIndex: 1,
            opacity: risen ? 0.6 : 1,
            transition: "opacity 400ms",
            pointerEvents: "none",
          }}
          aria-hidden="true"
        >
          <MiniEnvelope />
        </div>
      </div>

      {/* Action buttons */}
      <div
        style={{
          position: "absolute",
          bottom: "calc(env(safe-area-inset-bottom, 0px) + 100px)",
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 25,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 10,
          pointerEvents: "none",
        }}
      >
        {/* "Read the letter" — visible until the card has risen */}
        {!risen && (
          <button
            onClick={handleRead}
            style={{
              pointerEvents: "auto",
              padding: "12px 28px",
              borderRadius: 999,
              background: "var(--theme-accent, var(--color-accent))",
              color: "#fff",
              fontFamily: "var(--font-ui), sans-serif",
              fontSize: "var(--type-ui, 14px)",
              fontWeight: 600,
              letterSpacing: "0.06em",
              border: "none",
              cursor: "pointer",
              minHeight: 44,
              minWidth: 44,
              boxShadow: "var(--shadow-card)",
            }}
          >
            {t.letterRead}
          </button>
        )}

        {/* "Skip typing" — visible once risen but not yet done */}
        {risen && !showAll && (
          <button
            onClick={handleSkip}
            style={{
              pointerEvents: "auto",
              padding: "8px 20px",
              borderRadius: 999,
              background: "transparent",
              color: "var(--theme-accent-text, var(--color-accent-strong))",
              fontFamily: "var(--font-ui), sans-serif",
              fontSize: "var(--type-ui-sm, 12px)",
              fontWeight: 500,
              border: "none",
              cursor: "pointer",
              minHeight: 44,
              minWidth: 44,
              textDecoration: "underline",
              textUnderlineOffset: 3,
            }}
          >
            {t.letterSkip}
          </button>
        )}
      </div>
    </div>
  );
}
