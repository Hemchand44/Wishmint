"use client";

import dynamic from "next/dynamic";
import type { SceneDef, AnyGift } from "./types";

/**
 * Ordered scene registry for the story engine.
 * The ORDER of this array is the ORDER scenes play.
 * Later steps will flip isAvailable for mints / song / candles without
 * changing the array order.
 */
export const SCENE_REGISTRY: SceneDef[] = [
  {
    id: "envelope",
    bg: "blush",
    displayName: "Sealed",
    isAvailable: () => true,
    Component: dynamic(
      () =>
        import("./scenes/EnvelopeScene").then((m) => m.EnvelopeScene),
      { ssr: false }
    ),
  },
  {
    id: "letter",
    bg: "blush",
    displayName: "Letter",
    isAvailable: (gift: AnyGift) =>
      typeof gift.letter === "string" && gift.letter.trim().length > 0,
    Component: dynamic(
      () =>
        import("./scenes/LetterScene").then((m) => m.LetterScene),
      { ssr: false }
    ),
  },
  {
    id: "mints",
    bg: "mint",
    displayName: "Wish mints",
    isAvailable: (gift: AnyGift) =>
      Array.isArray(gift.memories) &&
      gift.memories.some((m) => typeof m === "string" && m.trim().length > 0),
    Component: dynamic(
      () =>
        import("./scenes/MintsScene").then(
          (m) => m.MintsScene
        ),
      { ssr: false }
    ),
  },
  {
    id: "moments",
    bg: "rose",
    displayName: "Memory line",
    isAvailable: (gift: AnyGift) =>
      Array.isArray(gift.photos) && gift.photos.length > 0,
    Component: dynamic(
      () =>
        import("./scenes/MomentsScene").then(
          (m) => m.MomentsScene
        ),
      { ssr: false }
    ),
  },
  {
    id: "song",
    bg: "butter",
    displayName: "Mixtape",
    isAvailable: (gift: AnyGift) =>
      Boolean(
        gift.song &&
          (gift.song.url ||
            ("canonicalUrl" in gift.song && gift.song.canonicalUrl) ||
            ("id" in gift.song && gift.song.id))
      ),
    Component: dynamic(
      () =>
        import("./scenes/SongScene").then(
          (m) => m.SongScene
        ),
      { ssr: false }
    ),
  },
  {
    id: "voice",
    bg: "blush",
    displayName: "Voice",
    isAvailable: (gift: AnyGift) => gift.hasVoiceNote === true,
    Component: dynamic(
      () =>
        import("./scenes/VoiceScene").then((m) => m.VoiceScene),
      { ssr: false }
    ),
  },
  {
    id: "candles",
    bg: "dusk",
    displayName: "Make a wish",
    isAvailable: () => true,
    Component: dynamic(
      () =>
        import("./scenes/CandlesScene").then(
          (m) => m.CandlesScene
        ),
      { ssr: false }
    ),
  },
  {
    id: "finale",
    bg: "blush",
    displayName: "Happy birthday",
    isAvailable: () => true,
    Component: dynamic(
      () =>
        import("./scenes/FinaleScene").then((m) => m.FinaleScene),
      { ssr: false }
    ),
  },
];
