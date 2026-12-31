"use client";

import dynamic from "next/dynamic";
import type { SceneDef, AnyGift } from "./types";
import { OCCASIONS, asOccasion } from "@/lib/config/occasions";

/**
 * Ordered scene registry for the story engine.
 * The ORDER of this array is the ORDER scenes play.
 * Later steps will flip isAvailable for mints / candles without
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
    id: "scratch",
    bg: "butter",
    displayName: "Secret",
    isAvailable: () => true,
    Component: dynamic(
      () => import("./scenes/ScratchScene").then((m) => m.ScratchScene),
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
    id: "balloons",
    bg: "rose",
    displayName: "Balloons",
    isAvailable: (gift: AnyGift) =>
      Array.isArray(gift.photos) && gift.photos.length > 0,
    Component: dynamic(
      () => import("./scenes/BalloonPopScene").then((m) => m.BalloonPopScene),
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
    // Birthday-cake candles belong to birthday films only.
    isAvailable: (gift: AnyGift) =>
      OCCASIONS[asOccasion(gift.occasion)].hasCandles,
    Component: dynamic(
      () =>
        import("./scenes/CandlesScene").then(
          (m) => m.CandlesScene
        ),
      { ssr: false }
    ),
  },
  {
    id: "wheel",
    bg: "rose",
    displayName: "Promise wheel",
    isAvailable: () => true,
    Component: dynamic(
      () => import("./scenes/PromiseWheelScene").then((m) => m.PromiseWheelScene),
      { ssr: false }
    ),
  },
  {
    id: "reply",
    bg: "blush",
    displayName: "Reply",
    isAvailable: () => true,
    Component: dynamic(
      () => import("./scenes/ReplyScene").then((m) => m.ReplyScene),
      { ssr: false }
    ),
  },
  {
    id: "finale",
    bg: "blush",
    displayName: "Keepsake",
    isAvailable: () => true,
    Component: dynamic(
      () =>
        import("./scenes/FinaleScene").then((m) => m.FinaleScene),
      { ssr: false }
    ),
  },
];
