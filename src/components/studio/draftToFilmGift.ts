// ============================================================
// Birthday Film — Studio: Draft → FilmGift mapper
// Pure function, no network calls, no React hooks.
// Used by LiveFilmPreview to feed real draft data into StoryStage.
// ============================================================

import { THEMES } from "@/lib/config/themes";
import { occasionFinaleMessage } from "@/lib/config/occasions";
import type { DraftState } from "@/lib/studio/draftTypes";
import type { FilmGift } from "@/lib/gifts";
import {
  normalisePromiseOptions,
  normaliseSecretMessage,
} from "@/lib/film/activities";

const PLACEHOLDER_NAME = "Someone special";

/** Deterministic tilt from a string key — matches seededTilt in gifts.ts */
function seededTilt(id: string, max: number): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
  const n = (Math.abs(h) % 1000) / 1000;
  return Math.round((n * 2 - 1) * max * 10) / 10;
}

/** Detect Devanagari script — matches the seal route (/api/gifts) */
function detectLang(recipientName: string, letter: string): "en" | "hi" {
  return /[\u0900-\u097F]/.test(`${recipientName}${letter}`) ? "hi" : "en";
}

/**
 * Maps a studio DraftState to the FilmGift expected by StoryStage.
 * Missing data simply makes scenes unavailable (isAvailable returns false).
 */
export function draftToFilmGift(draft: DraftState): FilmGift {
  const recipientName = draft.recipientName.trim() || PLACEHOLDER_NAME;
  const letter = draft.letter.trim();
  const lang = detectLang(recipientName, letter);
  const tiltMax = THEMES[draft.themeId]?.tiltMax ?? 5;

  // Photos: object URL as src, deterministic tilt from id, aspectRatio undefined
  const photos = draft.photos.map((p) => ({
    id: p.id,
    src: p.objectUrl,
    caption: p.caption,
    tiltSeed: seededTilt(p.id, tiltMax),
    aspectRatio: undefined,
  }));

  // Memories from memory1..3 — trim and drop empties
  const rawMemories = [draft.memory1, draft.memory2, draft.memory3];
  const memories = rawMemories.map((m) => m.trim()).filter((m) => m.length > 0);

  // Voice note: object URL as voiceSrc, duration from draft
  const hasVoiceNote = Boolean(draft.voiceNote?.objectUrl);
  const voiceSrc = draft.voiceNote?.objectUrl;
  const voiceDurationSeconds = draft.voiceNote?.durationSeconds;

  // Cover photo: prefer mobile crop, then master, then desktop crop
  const coverPhoto =
    draft.coverPhotoMobile ||
    draft.coverPhoto ||
    draft.coverPhotoDesktop ||
    undefined;
  const coverPhotoDesktop = draft.coverPhotoDesktop || undefined;
  const coverPhotoMobile = draft.coverPhotoMobile || undefined;

  return {
    id: "draft-preview",
    recipientName,
    relationship: draft.relationship,
    tone: (draft.tone as FilmGift["tone"]) ?? "family",
    theme: draft.themeId,
    lang,
    coverPhoto,
    coverPhotoDesktop,
    coverPhotoMobile,
    photos,
    memories: memories.length > 0 ? memories : undefined,
    hasVoiceNote,
    voiceSrc,
    voiceDurationSeconds,
    letter,
    occasion: draft.occasion,
    finaleMessage: occasionFinaleMessage(draft.occasion, recipientName),
    secretMessage: normaliseSecretMessage(draft.secretMessage, draft.occasion),
    promiseOptions: normalisePromiseOptions(draft.promiseOptions),
  };
}
