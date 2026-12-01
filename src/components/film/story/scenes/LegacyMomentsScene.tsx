"use client";

import { useCallback, useState } from "react";
import { ChapterSection } from "@/components/film/ChapterSection";
import { ScrapbookBoard } from "@/components/film/ScrapbookBoard";
import { triggerSideSparkles } from "@/lib/film/sideSparkles";
import { THEMES } from "@/lib/config/themes";
import type { SceneProps } from "../types";

export function LegacyMomentsScene({ gift, next }: SceneProps) {
  const theme = THEMES[gift.theme];
  const n = gift.photos.length;

  const [chapter, setChapter] = useState(0);
  const [seen, setSeen] = useState<Set<number>>(() => new Set());
  const [showChapters, setShowChapters] = useState(false);

  const markSeen = useCallback((i: number) => {
    setSeen((prev) => (prev.has(i) ? prev : new Set(prev).add(i)));
  }, []);

  const handleNavigate = useCallback(
    (i: number) => {
      markSeen(chapter);
      setChapter(i);
    },
    [chapter, markSeen]
  );

  const handleBoardContinue = useCallback(() => {
    triggerSideSparkles();
    setShowChapters(true);
  }, []);

  const handleContinueToNext = useCallback(() => {
    markSeen(chapter);
    triggerSideSparkles();
    next();
  }, [chapter, markSeen, next]);

  const isLastPhoto = chapter === n - 1;

  if (!showChapters) {
    return (
      <div className="story-legacy">
        <ScrapbookBoard
          photos={gift.photos}
          recipientName={gift.recipientName}
          hasTapeStrips={theme.hasTapeStrips}
          tone={gift.tone}
          themeAccent={theme.accent}
          themeSurface={theme.surface}
          mouthPos={null}
          onContinue={handleBoardContinue}
        />
      </div>
    );
  }

  return (
    <div className="story-legacy">
      <ChapterSection
        photos={gift.photos}
        currentIndex={chapter}
        onNavigate={handleNavigate}
        seenIndices={seen}
        hasTapeStrips={theme.hasTapeStrips}
      />
      {isLastPhoto && (
        <button
          type="button"
          onClick={handleContinueToNext}
          style={{
            position: "absolute",
            left: "50%",
            transform: "translateX(-50%)",
            bottom: "calc(88px + env(safe-area-inset-bottom, 0px))",
            zIndex: 25,
            height: "48px",
            minWidth: "44px",
            padding: "0 28px",
            border: "0",
            borderRadius: "999px",
            background: "var(--theme-accent, var(--color-accent))",
            color: "var(--color-bg)",
            fontFamily: "var(--font-ui)",
            fontSize: "var(--type-ui-md)",
            fontWeight: 500,
            cursor: "pointer",
            boxShadow: "0 8px 32px rgba(0,0,0,.5)",
          }}
        >
          Continue
        </button>
      )}
    </div>
  );
}

