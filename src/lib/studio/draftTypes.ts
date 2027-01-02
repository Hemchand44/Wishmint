// ============================================================
// Birthday Film — Gift Studio: Draft State Types
// ============================================================

import { ThemeId, ToneId } from "@/lib/config/themes";
import { TierId, DEFAULT_TIER_ID } from "@/lib/config/pricing";
import { OccasionId, DEFAULT_OCCASION, asOccasion } from "@/lib/config/occasions";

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
  occasion: OccasionId;
  birthdayDate: string; // ISO date string "YYYY-MM-DD"
  anniversaryDate: string; // ISO date, optional, anniversary occasion only
  coverPhoto: string | null;
  coverPhotoDesktop: string | null;
  coverPhotoMobile: string | null;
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

  // Step 5 — letter & creator contact
  letter: string;
  secretMessage: string;
  promiseOptions: string; // one promise per line, optional
  aiRegenerationsUsed: number;
  scheduledDate: string | null; // ISO date or null
  showNameInPreview: boolean;
  creatorPhone: string;
  creatorEmail: string;
}

export const EMPTY_DRAFT: DraftState = {
  tierId: DEFAULT_TIER_ID,
  recipientName: "",
  relationship: "",
  occasion: DEFAULT_OCCASION,
  birthdayDate: "",
  anniversaryDate: "",
  coverPhoto: null,
  coverPhotoDesktop: null,
  coverPhotoMobile: null,
  tone: null,
  memory1: "",
  memory2: "",
  memory3: "",
  photos: [],
  voiceNote: null,
  themeId: "warm-letters",
  letter: "",
  secretMessage: "",
  promiseOptions: "",
  aiRegenerationsUsed: 0,
  scheduledDate: null,
  showNameInPreview: true,
  creatorPhone: "",
  creatorEmail: "",
};

// ── Serialisable subset (no object URLs) ──────────────────
export type PersistedDraft = Omit<
  DraftState,
  "photos" | "voiceNote" | "coverPhoto" | "coverPhotoDesktop" | "coverPhotoMobile"
> & {
  photoCount: number; // only the count; URLs are ephemeral
};

export function toPersistedDraft(draft: DraftState): PersistedDraft {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { photos, voiceNote, coverPhoto, coverPhotoDesktop, coverPhotoMobile, ...rest } = draft;
  return { ...rest, photoCount: photos.length };
}

export function fromPersistedDraft(p: PersistedDraft): DraftState {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { photoCount, songUrl: _songUrl, songPreview: _songPreview, song: _song, ...rest } =
    p as PersistedDraft & {
      songUrl?: unknown;
      songPreview?: unknown;
      song?: unknown;
    };
  return {
    ...rest,
    creatorPhone: typeof rest.creatorPhone === "string" ? rest.creatorPhone : "",
    creatorEmail: typeof rest.creatorEmail === "string" ? rest.creatorEmail : "",
    occasion: asOccasion((rest as { occasion?: unknown }).occasion),
    anniversaryDate:
      typeof (rest as { anniversaryDate?: unknown }).anniversaryDate === "string"
        ? ((rest as { anniversaryDate: string }).anniversaryDate)
        : "",
    secretMessage: typeof rest.secretMessage === "string" ? rest.secretMessage : "",
    promiseOptions: typeof rest.promiseOptions === "string" ? rest.promiseOptions : "",
    photos: [],
    voiceNote: null,
    coverPhoto: null,
    coverPhotoDesktop: null,
    coverPhotoMobile: null,
  };
}
