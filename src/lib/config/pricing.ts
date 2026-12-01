// ============================================================
// Birthday Film — Pricing Config
// SINGLE SOURCE OF TRUTH. Never hard-code limits elsewhere.
// ============================================================

import { LIST_PRICE, OFFER_PRICE, OFFER_LABEL } from "./offer";

export const DEFAULT_TIER_ID = "standard";

const standardPlan = {
  id: "standard" as const,
  label: "WishMint",
  price: OFFER_PRICE,
  listPrice: LIST_PRICE,
  photos: 25,
  linkDays: 365 as number | null,
  voice: true,
  song: true,
  ai: true,
  themes: 4 as number,
  scheduled: true,
  downloadKeepsake: true,
  cta: "Create their surprise",
  badge: OFFER_LABEL as string | null,
} as const;

export const TIERS = {
  standard: standardPlan,
  // The three old keys exist only so old gifts, saved drafts and old links keep working.
  basic: standardPlan,
  premium: standardPlan,
  deluxe: standardPlan,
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
