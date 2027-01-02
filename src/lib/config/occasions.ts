// ============================================================
// WishMint — Occasion Config
// One film engine, several occasions. Birthday is the original;
// sorry, valentine + anniversary have their own scenes (SorryFilm /
// ValentineFilm / AnniversaryFilm,
// lazy-loaded) (never "Happy Birthday" outside birthday).
// Values are plain strings in the DB (Gift.occasion), validated here.
// ============================================================

export type OccasionId = "birthday" | "anniversary" | "sorry" | "valentine" | "just-because";

export const DEFAULT_OCCASION: OccasionId = "birthday";

// Only occasions with a real, distinct film are offered in Studio.
// Just-because stays defined for later, but is not selectable until
// its own film exists. Anniversary is a paid film (free: false),
// like birthday/sorry; only Valentine is free.
export const OCCASION_ORDER: OccasionId[] = ["birthday", "sorry", "valentine", "anniversary"];

export interface OccasionDefinition {
  id: OccasionId;
  /** Studio choice-card title */
  label: string;
  /** Studio choice-card hint */
  hint: string;
  /** Finale greeting line, shown above the recipient name */
  finaleGreeting: string;
  /** Finale greeting when the film is in Hindi (Devanagari) */
  finaleGreetingHi: string;
  /** Keepsake image line */
  keepsakeLine: string;
  /** Link-preview / envelope wording, e.g. "A sorry film" */
  filmNoun: string;
  /** Default scratch-card secret when the sender writes none */
  defaultSecret: string;
  /** Finale replay button */
  replayLabel: string;
  /** Whether the birthday-cake candles scene belongs in this film */
  hasCandles: boolean;
  /** Whether a date + birthday-day unlock applies */
  hasBirthdayDate: boolean;
  /** Which date Step 1 asks for: birthday, anniversary (optional), or none */
  dateField: "birthday" | "anniversary" | null;
  /** Free films seal without payment (Valentine, Hemchand's decision 1 Jan 2027) */
  free: boolean;
}

export const OCCASIONS: Record<OccasionId, OccasionDefinition> = {
  birthday: {
    id: "birthday",
    label: "Birthday",
    hint: "Their special day",
    finaleGreeting: "Happy birthday,",
    finaleGreetingHi: "जन्मदिन मुबारक हो,",
    keepsakeLine: "Happy Birthday",
    filmNoun: "A birthday film",
    defaultSecret:
      "A little secret — your smile is the reason this whole film exists. Happy birthday!",
    replayLabel: "Celebrate again",
    hasCandles: true,
    hasBirthdayDate: true,
    dateField: "birthday",
    free: false,
  },
  anniversary: {
    id: "anniversary",
    label: "Anniversary",
    hint: "Ek saal, aur har din tum",
    finaleGreeting: "Happy anniversary,",
    finaleGreetingHi: "सालगिरह मुबारक हो,",
    keepsakeLine: "Happy Anniversary",
    filmNoun: "An anniversary film",
    defaultSecret:
      "A little secret — I would choose you again, in every lifetime, on every ordinary day.",
    replayLabel: "START AGAIN",
    hasCandles: false,
    hasBirthdayDate: false,
    dateField: "anniversary",
    free: false,
  },
  sorry: {
    id: "sorry",
    label: "Sorry",
    hint: "Say it properly",
    finaleGreeting: "I'm sorry,",
    finaleGreetingHi: "मुझे माफ़ करना,",
    keepsakeLine: "I'm Sorry",
    filmNoun: "A sorry film",
    defaultSecret:
      "A little secret — you matter more to me than my pride ever will. I'm sorry.",
    replayLabel: "Read it again",
    hasCandles: false,
    hasBirthdayDate: false,
    dateField: null,
    free: false,
  },
  valentine: {
    id: "valentine",
    label: "Valentine",
    hint: "Ask the big question — free",
    finaleGreeting: "Will you be my Valentine,",
    finaleGreetingHi: "क्या तुम मेरी Valentine बनोगी,",
    keepsakeLine: "Be My Valentine",
    filmNoun: "A Valentine film",
    defaultSecret:
      "A little secret — har din tumhaare saath hi Valentine lagta hai.",
    replayLabel: "Feel it again",
    hasCandles: false,
    hasBirthdayDate: false,
    dateField: null,
    free: true,
  },
  "just-because": {
    id: "just-because",
    label: "Just because",
    hint: "No reason needed",
    finaleGreeting: "Just because,",
    finaleGreetingHi: "बस यूँ ही,",
    keepsakeLine: "Just Because",
    filmNoun: "A film just for you",
    defaultSecret:
      "A little secret — some people make ordinary days feel like occasions. You are one of them.",
    replayLabel: "Feel it again",
    hasCandles: false,
    hasBirthdayDate: false,
    dateField: null,
    free: false,
  },
};

export function isOccasionId(v: unknown): v is OccasionId {
  return typeof v === "string" && (OCCASION_ORDER as string[]).includes(v);
}

export function asOccasion(v: unknown): OccasionId {
  return isOccasionId(v) ? v : DEFAULT_OCCASION;
}

export function occasionFinaleMessage(occasion: OccasionId, name: string): string {
  return `${OCCASIONS[occasion].keepsakeLine}, ${name}`;
}

export function isFreeOccasion(occasion: OccasionId): boolean {
  return OCCASIONS[occasion].free;
}
