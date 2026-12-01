"use client";

import { TypewriterLetter } from "@/components/film/TypewriterLetter";
import type { SceneProps } from "../types";

export function LegacyLetterScene({ gift, markDone }: SceneProps) {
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
      <TypewriterLetter
        text={gift.letter}
        lang={gift.lang}
        onComplete={markDone}
      />
    </div>
  );
}

