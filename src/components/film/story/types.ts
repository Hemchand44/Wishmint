// Story engine — shared types
import type React from "react";
import type { FilmGift } from "@/lib/gifts";
import type { MockGift } from "@/lib/mock/gift-aarav";

export type SceneId =
  | "envelope"
  | "letter"
  | "mints"
  | "moments"
  | "voice"
  | "candles"
  | "finale"
  | "scratch"
  | "balloons"
  | "wheel"
  | "reply";

export type BgId = "blush" | "rose" | "mint" | "butter" | "dusk";

export type AnyGift = FilmGift | MockGift;

export interface SceneProps {
  gift: AnyGift;
  active: boolean;
  next(): void;
  prev(): void;
  markDone(): void;
  reducedMotion: boolean;
  mode: "public" | "preview" | "demo";
  /**
   * When true the scene should auto-animate its primary interaction
   * (envelope opens, mint unwraps, candles extinguish) without user input.
   * Passed by StoryStage when mode === "demo".
   */
  demoAuto?: boolean;
}

export interface SceneDef {
  id: SceneId;
  bg: BgId;
  displayName: string;
  isAvailable(gift: AnyGift): boolean;
  Component: React.ComponentType<SceneProps>;
}
