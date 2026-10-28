// ============================================================
// Birthday Film — Pricing Config
// SINGLE SOURCE OF TRUTH. Never hard-code limits elsewhere.
// ============================================================

export const TIERS = {
  basic: {
    id: "basic" as const,
    label: "Basic",
    price: 199,
    photos: 5,
    linkDays: 30,
    voice: false,
    song: true,
    ai: false,
    themes: 1, // only Warm Letters
    scheduled: false,
    downloadKeepsake: false,
    cta: "Start with Basic",
    badge: null,
  },
  premium: {
    id: "premium" as const,
    label: "Premium",
    price: 499,
    photos: 12,
    linkDays: 365,
    voice: true,
    song: true,
    ai: true,
    themes: 4, // all themes
    scheduled: false,
    downloadKeepsake: false,
    cta: "Create their surprise",
    badge: "Most chosen",
  },
  deluxe: {
    id: "deluxe" as const,
    label: "Deluxe",
    price: 999,
    photos: 25,
    linkDays: null, // forever
    voice: true,
    song: true,
    ai: true,
    themes: 4,
    scheduled: true,
    downloadKeepsake: true,
    cta: "Make it unforgettable",
    badge: null,
  },
} as const;

export type TierId = keyof typeof TIERS;
export type Tier = (typeof TIERS)[TierId];

export const AI_MAX_REGENERATIONS = 3;
export const VOICE_MAX_DURATION_SECONDS = 120; // 2 minutes
export const CAPTION_MAX_CHARS = 40;
export const MEMORY_MAX_CHARS = 150;
export const LETTER_MAX_CHARS = 500;
export const UPLOAD_SIGN_EXPIRY_SECONDS = 600; // 10 minutes
export const PHOTO_MAX_BYTES = 10 * 1024 * 1024; // 10 MB
export const VOICE_MAX_BYTES = 5 * 1024 * 1024;  // 5 MB
export const PHOTO_PARALLEL_UPLOADS = 3;
export const PHOTO_MAX_DIMENSION = 2000; // px
