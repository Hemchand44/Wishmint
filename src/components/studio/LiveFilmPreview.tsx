"use client";

// ============================================================
// Birthday Film — Gift Studio: Live Film Preview
// Renders the REAL film (StoryStage, SorryFilm, ValentineFilm, or AnniversaryFilm) with draft data converted to a
// FilmGift. What the sender sees is what the recipient gets.
// ============================================================

import { useDraft } from "@/lib/studio/DraftContext";
import { draftToFilmGift } from "@/components/studio/draftToFilmGift";
import dynamic from "next/dynamic";
import { StoryStage } from "@/components/film/story/StoryStage";

// Sorry preview loads the sorry scenes only when sorry is chosen.
const SorryFilm = dynamic(
  () => import("@/components/film/SorryFilm").then((m) => m.SorryFilm),
  { ssr: false }
);
// Valentine preview loads the valentine scenes only when valentine is chosen.
const ValentineFilm = dynamic(
  () => import("@/components/film/ValentineFilm").then((m) => m.ValentineFilm),
  { ssr: false }
);
// Anniversary preview loads the anniversary scenes only when anniversary is chosen.
const AnniversaryFilm = dynamic(
  () => import("@/components/film/AnniversaryFilm").then((m) => m.AnniversaryFilm),
  { ssr: false }
);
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
      {draft.occasion === "sorry" ? (
        <SorryFilm gift={gift} />
      ) : draft.occasion === "valentine" ? (
        <ValentineFilm gift={gift} />
      ) : draft.occasion === "anniversary" ? (
        <AnniversaryFilm gift={gift} />
      ) : (
        <StoryStage gift={gift} mode="preview" startAt={startAt} embedded />
      )}
    </div>
  );
}
