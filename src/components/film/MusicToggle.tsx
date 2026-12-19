"use client";

import { useEffect, useRef, useState } from "react";

interface MusicToggleProps {
  /** Audio src URL. Can be undefined / placeholder in Phase 1. */
  src?: string;
  defaultMuted?: boolean;
  paused?: boolean;
  placement?: "fixed" | "stage";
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
export function MusicToggle({
  src,
  defaultMuted = true,
  paused = false,
  placement = "fixed",
}: MusicToggleProps) {
  const isStage = placement === "stage";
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

  // Audio courtesy: pause background audio when song or voice note starts
  useEffect(() => {
    const handleAudioStart = () => {
      audioRef.current?.pause();
    };
    window.addEventListener("wishmint:audio-start", handleAudioStart);
    return () => window.removeEventListener("wishmint:audio-start", handleAudioStart);
  }, []);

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
        className={`${
          isStage
            ? "absolute top-3 right-3"
            : "fixed bottom-6 right-5 sm:bottom-8 sm:right-8"
        } w-11 h-11 rounded-full flex items-center justify-center border transition-[color,border-color,background-color,transform] duration-200`}
        style={{
          position: isStage ? "absolute" : "fixed",
          top: isStage ? "12px" : undefined,
          right: isStage ? "12px" : undefined,
          zIndex: isStage ? 25 : 50, // above scenes (1-2) and below dock (30) when on stage
          background: "color-mix(in srgb, var(--color-surface) 88%, transparent)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          border: "1px solid var(--color-line)",
          boxShadow: "var(--shadow-card)",
          color: enabled
            ? "var(--color-accent-strong)"
            : "var(--color-text-dark)",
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
          0%, 100% {
            transform: scale(1);
            box-shadow: 0 0 0 0 color-mix(in srgb, var(--color-accent) 40%, transparent);
          }
          50% {
            transform: scale(1.08);
            box-shadow: 0 0 0 6px color-mix(in srgb, var(--color-accent) 0%, transparent);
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
