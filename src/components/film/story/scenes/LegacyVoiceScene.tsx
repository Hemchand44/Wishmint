"use client";

import { VoiceNotePlayer } from "@/components/film/VoiceNotePlayer";
import type { SceneProps } from "../types";

export function LegacyVoiceScene({ gift, next }: SceneProps) {
  return (
    <div
      className="story-legacy"
      style={{
        minHeight: "100%",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "var(--space-6)",
        padding: "72px var(--space-6) 140px",
        textAlign: "center",
      }}
    >
      <p
        style={{
          margin: 0,
          fontFamily: "var(--font-ui)",
          fontSize: "var(--type-ui-xs)",
          letterSpacing: "0.18em",
          textTransform: "uppercase",
          color: "var(--color-text-dark)",
          opacity: 0.45,
        }}
      >
        Just for you
      </p>
      <h2
        style={{
          margin: 0,
          fontFamily: "var(--font-display), var(--font-display-deva), serif",
          fontWeight: 300,
          fontSize: "var(--type-display-md)",
          color: "var(--color-text-dark)",
          lineHeight: 1.2,
        }}
      >
        A message, in their own voice
      </h2>
      <VoiceNotePlayer src={gift.voiceSrc} duration={8} onSkip={next} />
    </div>
  );
}

