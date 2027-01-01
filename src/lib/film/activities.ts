// Defaults for the interactive film activities.
// Old gifts (created before these fields existed) simply fall back to these,
// so every film gets the activities without any sender input being required.

import { OCCASIONS, type OccasionId } from "@/lib/config/occasions";

export const DEFAULT_SECRET_MESSAGE =
  "A little secret — your smile is the reason this whole film exists. Happy birthday!";

export const DEFAULT_PROMISE_OPTIONS: string[] = [
  "A long hug",
  "Tea, on me",
  "A movie night together",
  "Your favourite sweet treat",
  "One phone-free day, just us",
  "You choose our next plan",
];

export const MAX_PROMISE_OPTIONS = 6;
export const PROMISE_OPTION_MAX_CHARS = 40;
export const SECRET_MESSAGE_MAX_CHARS = 240;

/** Normalise promise options from any stored shape into 2..6 short strings. */
export function normalisePromiseOptions(raw: unknown): string[] {
  let list: string[] = [];
  if (Array.isArray(raw)) {
    list = raw.filter((v): v is string => typeof v === "string");
  } else if (typeof raw === "string" && raw.trim()) {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        list = parsed.filter((v): v is string => typeof v === "string");
      }
    } catch {
      list = raw.split(/\r?\n|,/);
    }
  }
  const cleaned = list
    .map((s) => s.trim().slice(0, PROMISE_OPTION_MAX_CHARS))
    .filter(Boolean)
    .slice(0, MAX_PROMISE_OPTIONS);
  return cleaned.length >= 2 ? cleaned : [...DEFAULT_PROMISE_OPTIONS];
}

export function normaliseSecretMessage(
  raw: unknown,
  occasion: OccasionId = "birthday"
): string {
  if (typeof raw === "string" && raw.trim()) {
    return raw.trim().slice(0, SECRET_MESSAGE_MAX_CHARS);
  }
  return OCCASIONS[occasion].defaultSecret;
}
