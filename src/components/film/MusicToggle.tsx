"use client";

import { useEffect, useRef, useState } from "react";

interface MusicToggleProps {
  /** Audio src URL. Can be undefined / placeholder in Phase 1. */
  src?: string;
  defaultMuted?: boolean;
  paused?: boolean;
}

const SESSION_KEY = "music-enabled";

/**
 * MusicToggle
 *
 * A small fixed music icon button shown on the public film page.
 * Muted by default (autoplay policy compliance).
 * Gentle pulse animation on the icon when music is playing.
 * Remembers user choice for the visit via sessionStorage.
 * prefers-reduced-motion: pulse disabled; icon is static.
 */
export function MusicToggle({ src, defaultMuted = true, paused = false }: MusicToggleProps) {
  const [enabled, setEnabled] = useState(() => {
    if (typeof window === "undefined") return false;
    const saved = sessionStorage.getItem(SESSION_KEY);
    return saved !== null ? saved === "true" : !defaultMuted;
  });

  const audioRef = useRef<HTMLAudioElement | null>(null);

  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Sync audio with enabled and paused state
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !src) return;
    if (enabled && !paused) {
      audio.volume = 0.35;
      audio.loop = true;
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }, [enabled, paused, src]);

  const toggle = () => {
    setEnabled((prev) => {
      const next = !prev;
      sessionStorage.setItem(SESSION_KEY, String(next));
      return next;
    });
  };

  return (
    <>
      <button
        onClick={toggle}
        aria-label={enabled ? "Mute background music" : "Play background music"}
        aria-pressed={enabled}
        className="fixed bottom-6 right-5 sm:bottom-8 sm:right-8 w-11 h-11 rounded-full flex items-center justify-center border transition-all duration-200"
        style={{
          zIndex: 50, // above confetti canvas
          background: "rgba(14,14,16,0.75)",
          backdropFilter: "blur(12px)",
          borderColor: enabled
            ? "var(--theme-accent, var(--color-accent))"
            : "rgba(255,255,255,0.15)",
          color: enabled
            ? "var(--theme-accent, var(--color-accent))"
            : "rgba(255,255,255,0.45)",
          transitionTimingFunction: "var(--ease-default)",
          // Pulse animation only when playing and not reduced motion
          animation: enabled && !prefersReduced
            ? "musicPulse 2s var(--ease-default) infinite"
            : "none",
        }}
      >
        {enabled ? <MusicNoteIcon /> : <MusicNoteMutedIcon />}
      </button>

      {/* Audio element */}
      {src && (
        <audio ref={audioRef} src={src} preload="none" loop />
      )}

      <style>{`
        @keyframes musicPulse {
          0%, 100% { transform: scale(1); box-shadow: 0 0 0 0 var(--theme-accent, #B76E79); }
          50% {
            transform: scale(1.08);
            box-shadow: 0 0 0 6px rgba(183,110,121,0);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          @keyframes musicPulse {
            0%, 100% { transform: scale(1); }
          }
        }
      `}</style>
    </>
  );
}

function MusicNoteIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M9 17H5a2 2 0 0 0 0 4 2 2 0 0 0 2-2V5l12-2v13"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="17" cy="18" r="2" stroke="currentColor" strokeWidth="2"/>
    </svg>
  );
}

function MusicNoteMutedIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M9 17H5a2 2 0 0 0 0 4 2 2 0 0 0 2-2V5l12-2v10"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line x1="3" y1="3" x2="21" y2="21" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  );
}
