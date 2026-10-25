"use client";

import { useState } from "react";
import { ChapterSection } from "@/components/film/ChapterSection";
import { DemoShell } from "../_components/DemoShell";
import { giftAarav } from "@/lib/mock/gift-aarav";

export default function ChapterSectionDemo() {
  const [current, setCurrent] = useState(0);
  const [seen, setSeen] = useState<Set<number>>(new Set());

  const handleNavigate = (index: number) => {
    setSeen((prev) => new Set(prev).add(current));
    setCurrent(index);
  };

  return (
    <DemoShell
      title="ChapterSection"
      location="film/"
      description="Photo memory chapters with a polaroid-on-desk layout. Auto-advances every 6s. Previous photos stack dimmed behind. Swipe, arrow keys, or tap left/right to navigate."
      fullWidth
    >
      {/* Sticky hint bar */}
      <div
        className="sticky top-14 z-20 flex items-center justify-center gap-4 px-4 py-2"
        style={{
          background: "rgba(14,14,16,0.85)",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        <span
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: "var(--type-ui-xs)",
            color: "var(--color-muted)",
          }}
        >
          Mock: Aarav&apos;s gift (Playful Polaroid theme) — 3 photos
        </span>
        <button
          onClick={() => { setCurrent(0); setSeen(new Set()); }}
          className="px-3 py-1 rounded-full border text-xs transition-all duration-200"
          style={{
            borderColor: "rgba(255,255,255,0.15)",
            color: "var(--color-muted)",
            fontFamily: "var(--font-ui)",
            transitionTimingFunction: "var(--ease-default)",
          }}
        >
          Reset
        </button>
      </div>

      <div data-theme="playful-polaroid">
        <ChapterSection
          photos={giftAarav.photos}
          currentIndex={current}
          onNavigate={handleNavigate}
          seenIndices={seen}
          hasTapeStrips={true}
        />
      </div>
    </DemoShell>
  );
}
