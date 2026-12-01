"use client";

// ============================================================
// Birthday Film — Gift Studio: Live Film Preview
// Renders the REAL StoryStage with draft data converted to a
// FilmGift. What the sender sees is what the recipient gets.
// ============================================================

import { useDraft } from "@/lib/studio/DraftContext";
import { draftToFilmGift } from "@/components/studio/draftToFilmGift";
import { StoryStage } from "@/components/film/story/StoryStage";
import type { SceneId } from "@/components/film/story/types";

interface LiveFilmPreviewProps {
  /** Which scene to start from, driven by the current studio step. */
  startAt?: SceneId;
}

export function LiveFilmPreview({ startAt }: LiveFilmPreviewProps) {
  const { draft } = useDraft();
  const gift = draftToFilmGift(draft);

  return (
    <div
      data-theme={draft.themeId}
      style={{ width: "100%", height: "100%", position: "relative" }}
    >
      <StoryStage gift={gift} mode="preview" startAt={startAt} embedded />
    </div>
  );
}
