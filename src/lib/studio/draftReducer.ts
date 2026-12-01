// ============================================================
// Birthday Film — Gift Studio: Draft Reducer
// ============================================================

import { DraftState, DraftPhoto, DraftVoiceNote, DraftSong, SongPreview } from "./draftTypes";
import { ThemeId, ToneId } from "@/lib/config/themes";
import { TierId } from "@/lib/config/pricing";

export type DraftAction =
  | { type: "SET_TIER"; tierId: TierId }
  | { type: "SET_RECIPIENT_NAME"; name: string }
  | { type: "SET_RELATIONSHIP"; relationship: string }
  | { type: "SET_BIRTHDAY_DATE"; date: string }
  | {
      type: "SET_COVER_PHOTO";
      coverPhoto: string | null;
      coverPhotoDesktop?: string | null;
      coverPhotoMobile?: string | null;
    }
  | {
      type: "SET_COVER_PHOTO_CROPS";
      coverPhotoDesktop?: string | null;
      coverPhotoMobile?: string | null;
    }
  | { type: "SET_TONE"; tone: ToneId | null }
  | { type: "SET_MEMORY_1"; text: string }
  | { type: "SET_MEMORY_2"; text: string }
  | { type: "SET_MEMORY_3"; text: string }
  | { type: "ADD_PHOTO"; photo: DraftPhoto }
  | { type: "REMOVE_PHOTO"; id: string }
  | { type: "MOVE_PHOTO"; fromIndex: number; toIndex: number }
  | { type: "SET_PHOTO_CAPTION"; id: string; caption: string }
  | { type: "SET_PHOTO_DEVELOPED"; id: string }
  | { type: "REORDER_PHOTOS"; photos: DraftPhoto[] }
  | { type: "SET_SONG_URL"; url: string }
  | { type: "SET_SONG_PREVIEW"; preview: SongPreview | null }
  | { type: "SET_SONG"; song: DraftSong | null }
  | { type: "SET_VOICE_NOTE"; voiceNote: DraftVoiceNote | null }
  | { type: "SET_THEME"; themeId: ThemeId }
  | { type: "SET_LETTER"; text: string }
  | { type: "INCREMENT_AI_REGEN" }
  | { type: "SET_SCHEDULED_DATE"; date: string | null }
  | { type: "SET_SHOW_NAME_IN_PREVIEW"; show: boolean }
  | { type: "RESET"; draft: DraftState };

export function draftReducer(state: DraftState, action: DraftAction): DraftState {
  switch (action.type) {
    case "SET_TIER":
      return { ...state, tierId: action.tierId };
    case "SET_RECIPIENT_NAME":
      return { ...state, recipientName: action.name };
    case "SET_RELATIONSHIP":
      return { ...state, relationship: action.relationship };
    case "SET_BIRTHDAY_DATE":
      return { ...state, birthdayDate: action.date };
    case "SET_COVER_PHOTO":
      return {
        ...state,
        coverPhoto: action.coverPhoto,
        coverPhotoDesktop:
          action.coverPhotoDesktop !== undefined
            ? action.coverPhotoDesktop
            : action.coverPhoto,
        coverPhotoMobile:
          action.coverPhotoMobile !== undefined
            ? action.coverPhotoMobile
            : action.coverPhoto,
      };
    case "SET_COVER_PHOTO_CROPS":
      return {
        ...state,
        coverPhotoDesktop:
          action.coverPhotoDesktop !== undefined
            ? action.coverPhotoDesktop
            : state.coverPhotoDesktop,
        coverPhotoMobile:
          action.coverPhotoMobile !== undefined
            ? action.coverPhotoMobile
            : state.coverPhotoMobile,
      };
    case "SET_TONE":
      return { ...state, tone: action.tone };
    case "SET_MEMORY_1":
      return { ...state, memory1: action.text };
    case "SET_MEMORY_2":
      return { ...state, memory2: action.text };
    case "SET_MEMORY_3":
      return { ...state, memory3: action.text };
    case "ADD_PHOTO":
      return { ...state, photos: [...state.photos, action.photo] };
    case "REMOVE_PHOTO":
      return {
        ...state,
        photos: state.photos.filter((p) => p.id !== action.id),
      };
    case "MOVE_PHOTO": {
      const arr = [...state.photos];
      const [item] = arr.splice(action.fromIndex, 1);
      arr.splice(action.toIndex, 0, item);
      return { ...state, photos: arr };
    }
    case "SET_PHOTO_CAPTION":
      return {
        ...state,
        photos: state.photos.map((p) =>
          p.id === action.id ? { ...p, caption: action.caption } : p
        ),
      };
    case "SET_PHOTO_DEVELOPED":
      return {
        ...state,
        photos: state.photos.map((p) =>
          p.id === action.id ? { ...p, developed: true } : p
        ),
      };
    case "REORDER_PHOTOS":
      return { ...state, photos: action.photos };
    case "SET_SONG_URL":
      return { ...state, songUrl: action.url };
    case "SET_SONG_PREVIEW": {
      const p = action.preview;
      const legacySong = p
        ? {
            url: p.canonicalUrl,
            provider: p.provider,
            title: p.title,
            artist: p.artist,
            thumbnailUrl: p.thumbUrl || undefined,
            videoId: p.provider === "youtube" ? p.id : undefined,
            spotifyId: p.provider === "spotify" ? p.id : undefined,
          }
        : null;
      return {
        ...state,
        songPreview: p,
        song: legacySong,
      };
    }
    case "SET_SONG":
      return {
        ...state,
        song: action.song,
        songUrl: action.song?.url ?? state.songUrl,
      };
    case "SET_VOICE_NOTE":
      return { ...state, voiceNote: action.voiceNote };
    case "SET_THEME":
      return { ...state, themeId: action.themeId };
    case "SET_LETTER":
      return { ...state, letter: action.text };
    case "INCREMENT_AI_REGEN":
      return { ...state, aiRegenerationsUsed: state.aiRegenerationsUsed + 1 };
    case "SET_SCHEDULED_DATE":
      return { ...state, scheduledDate: action.date };
    case "SET_SHOW_NAME_IN_PREVIEW":
      return { ...state, showNameInPreview: action.show };
    case "RESET":
      return action.draft;
    default:
      return state;
  }
}
