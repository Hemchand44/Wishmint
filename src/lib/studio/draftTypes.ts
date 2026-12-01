// ============================================================
// Birthday Film — Gift Studio: Draft State Types
// ============================================================

import { ThemeId, ToneId } from "@/lib/config/themes";
import { TierId, DEFAULT_TIER_ID } from "@/lib/config/pricing";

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

import { SongMetadataSnapshot } from "@/lib/song/fetchSongMetadata";

export type SongPreview = SongMetadataSnapshot;

export interface DraftSong {
  url: string;
  provider: "youtube" | "spotify";
  title?: string;
  artist?: string;
  thumbnailUrl?: string;
  videoId?: string;
  spotifyId?: string;
}

export interface DraftState {
  // Meta
  tierId: TierId;

  // Step 1
  recipientName: string;
  relationship: string;
  birthdayDate: string; // ISO date string "YYYY-MM-DD"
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
  songUrl: string;
  songPreview: SongPreview | null;
  song: DraftSong | null;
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
  tierId: DEFAULT_TIER_ID,
  recipientName: "",
  relationship: "",
  birthdayDate: "",
  coverPhoto: null,
  coverPhotoDesktop: null,
  coverPhotoMobile: null,
  tone: null,
  memory1: "",
  memory2: "",
  memory3: "",
  photos: [],
  songUrl: "",
  songPreview: null,
  song: null,
  voiceNote: null,
  themeId: "warm-letters",
  letter: "",
  aiRegenerationsUsed: 0,
  scheduledDate: null,
  showNameInPreview: true,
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
  const { photoCount, ...rest } = p;
  return {
    ...rest,
    songUrl: p.songUrl ?? "",
    songPreview: p.songPreview ?? null,
    photos: [],
    voiceNote: null,
    coverPhoto: null,
    coverPhotoDesktop: null,
    coverPhotoMobile: null,
  };
}
