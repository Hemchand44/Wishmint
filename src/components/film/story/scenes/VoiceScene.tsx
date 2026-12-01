"use client";

/**
 * VoiceScene — P6 Story Engine (Scene 6: "A voice note")
 *
 * Story: The sender's voice message enclosed in an elegant paper card.
 * Features a 64px dark CTA play button, animated rose waveform, real audio duration,
 * and audio courtesy coordinating with background music and mixtape playback.
 */

import { useCallback, useEffect, useRef } from "react";
import { SceneFrame } from "../SceneFrame";
import { VoiceNotePlayer } from "@/components/film/VoiceNotePlayer";
import { STORY_ASSETS } from "@/lib/config/story-assets";
import en from "@/lib/messages/en.json";
import type { SceneProps } from "../types";

// ─── Scoped Styling for the 64px Play Button & Card Layout ───────────────────

const VOICE_CSS = `
.voice-card-wrapper button[aria-label*="voice note"] {
  width: 64px !important;
  height: 64px !important;
  min-width: 64px !important;
  min-height: 64px !important;
  background: var(--color-cta-bg) !important;
  color: var(--color-cta-text, #FFF9F3) !important;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.16) !important;
  transition: transform 150ms var(--ease-default), background 150ms var(--ease-default) !important;
}

.voice-card-wrapper button[aria-label*="voice note"]:hover {
  background: var(--color-cta-bg-hover, #2B2420) !important;
  transform: scale(1.04);
}

.voice-card-wrapper button[aria-label*="voice note"] svg {
  width: 22px !important;
  height: 22px !important;
}
`;

// ─── Main VoiceScene Component ───────────────────────────────────────────────

export function VoiceScene({
  gift,
  active,
  next,
  markDone,
  mode,
}: SceneProps) {
  const t = en.storyScenes;
  const isDemo = mode === "demo";
  const cardRef = useRef<HTMLDivElement | null>(null);
  const hasTriggeredDone = useRef(false);

  // Pause audio if scene becomes inactive
  useEffect(() => {
    if (!active && !isDemo) {
      const pauseBtn = cardRef.current?.querySelector(
        'button[aria-label*="Pause voice note"]'
      ) as HTMLButtonElement | null;
      pauseBtn?.click();
    }
  }, [active, isDemo]);

  const triggerDone = useCallback(() => {
    if (!hasTriggeredDone.current) {
      hasTriggeredDone.current = true;
      markDone();
    }
  }, [markDone]);

  // Handle Skip action
  const handleSkip = useCallback(() => {
    if (isDemo) return;
    triggerDone();
    next();
  }, [isDemo, next, triggerDone]);

  // Audio courtesy: Listen for audio-start from other sources and pause voice playback
  useEffect(() => {
    if (isDemo) return;
    const handleAudioStart = (e: Event) => {
      const customEvent = e as CustomEvent<string>;
      if (customEvent.detail !== "voice") {
        // Find active pause button inside player to cleanly trigger pause
        const pauseBtn = cardRef.current?.querySelector(
          'button[aria-label*="Pause voice note"]'
        ) as HTMLButtonElement | null;
        if (pauseBtn) {
          pauseBtn.click();
        }
      }
    };

    window.addEventListener("wishmint:audio-start", handleAudioStart);
    return () => window.removeEventListener("wishmint:audio-start", handleAudioStart);
  }, [isDemo]);

  // Intercept play button click to dispatch audio-start event & mark done
  const handleCardClick = (e: React.MouseEvent) => {
    if (isDemo) return;
    const target = e.target as HTMLElement;
    const playBtn = target.closest('button[aria-label*="Play voice note"]');
    if (playBtn) {
      window.dispatchEvent(
        new CustomEvent("wishmint:audio-start", { detail: "voice" })
      );
      triggerDone();
    }
  };

  const realDuration = gift.voiceDurationSeconds;
  const vinylAsset =
    typeof STORY_ASSETS.vinylPlayer === "string" ? STORY_ASSETS.vinylPlayer : null;

  return (
    <SceneFrame kicker={t.voiceKicker} title={t.voiceTitle}>
      <style>{VOICE_CSS}</style>

      <div
        style={{
          width: "100%",
          maxWidth: 460,
          margin: "0 auto",
          padding: "0 var(--space-4, 16px)",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 16,
        }}
      >
        {/* Vintage Vinyl Player Illustration */}
        {vinylAsset && (
          <div
            style={{
              width: "clamp(150px, 48cqw, 210px)",
              display: "flex",
              justifyContent: "center",
              filter: "drop-shadow(0 12px 24px rgba(143, 70, 80, 0.16))",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={vinylAsset}
              alt="Vintage vinyl record player"
              loading="lazy"
              sizes="(max-width: 640px) 48vw, 210px"
              style={{ width: "100%", height: "auto", display: "block" }}
            />
          </div>
        )}

        {/* Paper-Style Voice Card */}
        <div
          ref={cardRef}
          onClick={handleCardClick}
          className="voice-card-wrapper"
          style={{
            width: "100%",
            background: "var(--color-surface)",
            border: "1px solid var(--color-line)",
            boxShadow: "var(--shadow-card)",
            borderRadius: "24px",
            padding: "36px 24px 28px",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          {/* Reused VoiceNotePlayer with 64px button, waveform and real duration */}
          <VoiceNotePlayer
            src={gift.voiceSrc}
            duration={realDuration}
            onSkip={handleSkip}
          />
        </div>
      </div>
    </SceneFrame>
  );
}
