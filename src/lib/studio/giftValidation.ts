// ============================================================
// Birthday Film — Gift Studio: Shared Validation Rules
// Used on both Client (Studio steps) and Server (POST /api/gifts)
// ============================================================

import { LETTER_MAX_CHARS, MEMORY_MAX_CHARS } from "@/lib/config/pricing";
import { THEMES } from "@/lib/config/themes";
import en from "@/lib/messages/en.json";

export const RECIPIENT_NAME_MAX_CHARS = 60;
export const RELATIONSHIP_MAX_CHARS = 40;
export const VALID_TONES = ["romantic", "best-friend", "family", "funny"] as const;

const v = (en.studio as Record<string, unknown>).validation as Record<string, string> || {};

export interface Step1Errors {
  recipientName?: string;
  relationship?: string;
  birthdayDate?: string;
  tone?: string;
}

export interface Step2Errors {
  memory1?: string;
  memory2?: string;
}

export interface Step3Errors {
  coverPhoto?: string;
  photos?: string;
}

export interface Step5Errors {
  letter?: string;
  scheduledDate?: string;
}

/** Validates recipient name. Returns error message or null if valid. */
export function validateRecipientName(val: unknown): string | null {
  if (typeof val !== "string" || !val.trim()) {
    return v.nameRequired || "Please enter their name.";
  }
  if (val.trim().length > RECIPIENT_NAME_MAX_CHARS) {
    return `Name cannot exceed ${RECIPIENT_NAME_MAX_CHARS} characters.`;
  }
  return null;
}

/** Validates relationship. Returns error message or null if valid. */
export function validateRelationship(val: unknown): string | null {
  if (typeof val !== "string" || !val.trim()) {
    return v.relationshipRequired || "Please enter how you know them.";
  }
  if (val.trim().length > RELATIONSHIP_MAX_CHARS) {
    return `Relationship cannot exceed ${RELATIONSHIP_MAX_CHARS} characters.`;
  }
  return null;
}

/** Validates birthday date (required). Returns error message or null if valid. */
export function validateBirthdayDate(val: unknown): string | null {
  if (typeof val !== "string" || !val.trim()) {
    return v.birthdayDateRequired || "Please enter their birthday.";
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(val.trim())) {
    return v.birthdayDateInvalid || "Please enter a valid birthday date.";
  }
  const d = new Date(`${val.trim()}T00:00:00.000Z`);
  if (Number.isNaN(d.getTime())) {
    return v.birthdayDateInvalid || "Please enter a valid birthday date.";
  }
  return null;
}

/** Validates tone. Returns error message or null if valid. */
export function validateTone(val: unknown): string | null {
  if (typeof val !== "string" || !VALID_TONES.includes(val as (typeof VALID_TONES)[number])) {
    return v.toneRequired || "Please select a mood tone.";
  }
  return null;
}

/** Validates memory 1 (required). Returns error message or null if valid. */
export function validateMemory1(val: unknown): string | null {
  if (typeof val !== "string" || !val.trim()) {
    return v.memory1Required || "Please share a memory you both laugh about.";
  }
  if (val.trim().length > MEMORY_MAX_CHARS) {
    return `Memory cannot exceed ${MEMORY_MAX_CHARS} characters.`;
  }
  return null;
}

/** Validates memory 2 (required). Returns error message or null if valid. */
export function validateMemory2(val: unknown): string | null {
  if (typeof val !== "string" || !val.trim()) {
    return v.memory2Required || "Please share what you love most about them.";
  }
  if (val.trim().length > MEMORY_MAX_CHARS) {
    return `Memory cannot exceed ${MEMORY_MAX_CHARS} characters.`;
  }
  return null;
}

/** Validates memory 3 (optional, max chars check). Returns error message or null if valid. */
export function validateMemory3(val: unknown): string | null {
  if (val === undefined || val === null || val === "") return null;
  if (typeof val !== "string") return "Invalid memory";
  if (val.trim().length > MEMORY_MAX_CHARS) {
    return `Memory cannot exceed ${MEMORY_MAX_CHARS} characters.`;
  }
  return null;
}

/** Validates cover photo (required). Returns error message or null if valid. */
export function validateCoverPhoto(val: unknown): string | null {
  if (typeof val !== "string" || !val.trim()) {
    return v.coverPhotoRequired || "Please select a cover photo for your letter.";
  }
  return null;
}

/** Validates photos array (required, at least 1 photo). Returns error message or null if valid. */
export function validatePhotos(photos: unknown): string | null {
  if (!Array.isArray(photos) || photos.length === 0) {
    return v.photosRequired || "Please add at least one photo.";
  }
  return null;
}

/** Validates theme. Returns error message or null if valid. */
export function validateTheme(val: unknown): string | null {
  if (typeof val !== "string" || !Object.prototype.hasOwnProperty.call(THEMES, val)) {
    return v.themeRequired || "Please select a valid theme.";
  }
  return null;
}

/** Validates letter text. Returns error message or null if valid. */
export function validateLetter(val: unknown): string | null {
  if (typeof val !== "string" || !val.trim()) {
    return v.letterRequired || "Please write your letter before sealing.";
  }
  if (val.trim().length > LETTER_MAX_CHARS) {
    return `Letter cannot exceed ${LETTER_MAX_CHARS} characters.`;
  }
  return null;
}

/** Validates scheduled delivery date. Required ONLY when isScheduled is true. */
export function validateScheduledDate(val: unknown, isScheduled: boolean): string | null {
  if (!isScheduled) return null;
  if (typeof val !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(val.trim())) {
    return v.scheduledDateRequired || "Please choose a delivery date.";
  }
  const d = new Date(`${val.trim()}T00:00:00.000Z`);
  if (Number.isNaN(d.getTime())) {
    return "Please enter a valid date.";
  }
  return null;
}

/** Step 1 validation */
export function validateStep1(data: {
  recipientName?: string;
  relationship?: string;
  birthdayDate?: string;
  tone?: string | null;
}): Step1Errors {
  const errors: Step1Errors = {};
  const nameErr = validateRecipientName(data.recipientName);
  if (nameErr) errors.recipientName = nameErr;

  const relErr = validateRelationship(data.relationship);
  if (relErr) errors.relationship = relErr;

  const bdayErr = validateBirthdayDate(data.birthdayDate);
  if (bdayErr) errors.birthdayDate = bdayErr;

  const toneErr = validateTone(data.tone);
  if (toneErr) errors.tone = toneErr;

  return errors;
}

/** Step 2 validation */
export function validateStep2(data: {
  memory1?: string;
  memory2?: string;
}): Step2Errors {
  const errors: Step2Errors = {};
  const m1Err = validateMemory1(data.memory1);
  if (m1Err) errors.memory1 = m1Err;

  const m2Err = validateMemory2(data.memory2);
  if (m2Err) errors.memory2 = m2Err;

  return errors;
}

/** Step 3 validation */
export function validateStep3(data: {
  coverPhoto?: string | null;
  photos?: unknown[];
}): Step3Errors {
  const errors: Step3Errors = {};
  const coverErr = validateCoverPhoto(data.coverPhoto);
  if (coverErr) errors.coverPhoto = coverErr;

  const photosErr = validatePhotos(data.photos);
  if (photosErr) errors.photos = photosErr;

  return errors;
}

/** Step 5 validation */
export function validateStep5(data: {
  letter?: string;
  scheduledDate?: string | null;
  isScheduled?: boolean;
}): Step5Errors {
  const errors: Step5Errors = {};
  const letterErr = validateLetter(data.letter);
  if (letterErr) errors.letter = letterErr;

  const dateErr = validateScheduledDate(data.scheduledDate, !!data.isScheduled);
  if (dateErr) errors.scheduledDate = dateErr;

  return errors;
}
