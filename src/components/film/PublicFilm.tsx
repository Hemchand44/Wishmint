"use client";

// ============================================================
// PublicFilm — thin client wrapper.
// Scene logic lives in StoryStage / sceneRegistry.
// data-theme on the root preserves gift theme tokens.
// ============================================================

import dynamic from "next/dynamic";
import { StoryStage } from "@/components/film/story/StoryStage";

// Sorry film scenes load ONLY for sorry films — birthday films
// never download this code (performance architecture).
const SorryFilm = dynamic(
  () => import("@/components/film/SorryFilm").then((m) => m.SorryFilm),
  { ssr: false }
);
// Valentine scenes load ONLY for valentine films.
const ValentineFilm = dynamic(
  () => import("@/components/film/ValentineFilm").then((m) => m.ValentineFilm),
  { ssr: false }
);
// Anniversary scenes load ONLY for anniversary films.
const AnniversaryFilm = dynamic(
  () => import("@/components/film/AnniversaryFilm").then((m) => m.AnniversaryFilm),
  { ssr: false }
);
import type { FilmGift } from "@/lib/gifts";
import type { MockGift } from "@/lib/mock/gift-aarav";

const FRAME_CSS = `
/* Mobile: full bleed — locked to viewport height so window never scrolls */
.story-page-wrap { background: var(--color-bg); height: 100dvh; width: 100%; overflow: hidden; }
.story-page-inner { position: relative; width: 100%; height: 100%; overflow: hidden; }

/* Desktop: centred card */
@media (min-width: 640px) {
  .story-page-wrap {
    display: flex;
    align-items: flex-start;
    justify-content: center;
    padding: 24px 0;
    box-sizing: border-box;
    height: 100dvh;
    overflow: hidden;
  }
  .story-page-inner {
    width: min(430px, 100%);
    height: min(calc(100dvh - 48px), 860px);
    border-radius: 36px;
    overflow: hidden;
    box-shadow: var(--shadow-soft);
  }
}
`;

export function PublicFilm({ gift }: { gift: FilmGift | MockGift }) {
  return (
    <main data-theme={gift.theme} className="story-page-wrap">
      <style>{FRAME_CSS}</style>
      <div className="story-page-inner">
        {gift.occasion === "sorry" ? (
          <SorryFilm gift={gift} />
        ) : gift.occasion === "valentine" ? (
          <ValentineFilm gift={gift} />
        ) : gift.occasion === "anniversary" ? (
          <AnniversaryFilm gift={gift} />
        ) : (
          <StoryStage gift={gift} mode="public" />
        )}
      </div>
    </main>
  );
}
