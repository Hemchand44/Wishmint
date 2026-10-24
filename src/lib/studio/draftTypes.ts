// ============================================================
// Birthday Film — Gift Studio: Draft State Types
// ============================================================

import { ThemeId, ToneId } from "@/lib/config/themes";
import { TierId } from "@/lib/config/pricing";

export interface DraftPhoto {
  id: string;
  /** local object URL (URL.createObjectURL) — never persisted to localStorage */
  objectUrl: string;
  caption: string;
  /** seeded tilt degrees */
  tilt: number;
  /** whether the develop animation has completed */
  developed: boolean;
}

export interface DraftVoiceNote {
  /** local object URL for MediaRecorder blob — never persisted */
  objectUrl: string;
  durationSeconds: number;
}

export interface DraftState {
  // Meta
  tierId: TierId;

  // Step 1
  recipientName: string;
  relationship: string;
  birthdayDate: string; // ISO date string "YYYY-MM-DD"
  tone: ToneId | null;

  // Step 2 — memories
  memory1: string;
  memory2: string;
  memory3: string;

  // Step 3 — moments
  photos: DraftPhoto[];
  voiceNote: DraftVoiceNote | null;

  // Step 4 — mood
  themeId: ThemeId;

  // Step 5 — letter
  letter: string;
  aiRegenerationsUsed: number;
  scheduledDate: string | null; // ISO date or null
  showNameInPreview: boolean;
}

export const EMPTY_DRAFT: DraftState = {
  tierId: "premium",
  recipientName: "",
  relationship: "",
  birthdayDate: "",
  tone: null,
  memory1: "",
  memory2: "",
  memory3: "",
  photos: [],
  voiceNote: null,
  themeId: "warm-letters",
  letter: "",
  aiRegenerationsUsed: 0,
  scheduledDate: null,
  showNameInPreview: true,
};

// ── Serialisable subset (no object URLs) ──────────────────
export type PersistedDraft = Omit<DraftState, "photos" | "voiceNote"> & {
  photoCount: number; // only the count; URLs are ephemeral
};

export function toPersistedDraft(draft: DraftState): PersistedDraft {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { photos, voiceNote, ...rest } = draft;
  return { ...rest, photoCount: photos.length };
}

export function fromPersistedDraft(p: PersistedDraft): DraftState {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { photoCount, ...rest } = p;
  return { ...rest, photos: [], voiceNote: null };
}
