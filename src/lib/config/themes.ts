// ============================================================
// Birthday Film — Theme Config
// All theme token maps. DEFAULT_THEME is the canonical fallback.
// ============================================================

export type ThemeId =
  | "warm-letters"
  | "cinematic-noir"
  | "rose-gold"
  | "playful-polaroid";

export const DEFAULT_THEME: ThemeId = "warm-letters";

export interface ThemeDefinition {
  id: ThemeId;
  label: string;
  accent: string;
  accentHover: string;
  /** Accessible text colour for this accent on light surfaces */
  accentText: string;
  surface: string;
  shadow: string;
  tiltMax: number; // degrees
  developTint: string; // CSS filter string
  borderColor: string;
  hasTapeStrips: boolean;
  entranceStyle: "soft" | "minimal" | "playful";
  /** Tone that softly suggests this theme in Step 1 */
  suggestedByTones: ToneId[];
  /** Which tier unlocks this theme */
  minTier: "basic" | "premium";
}

export type ToneId = "romantic" | "best-friend" | "family" | "funny";

export const TONES: Record<ToneId, { label: string; suggestedTheme: ThemeId }> = {
  romantic:     { label: "Romantic",    suggestedTheme: "rose-gold" },
  "best-friend":{ label: "Best Friend", suggestedTheme: "playful-polaroid" },
  family:       { label: "Family",      suggestedTheme: "warm-letters" },
  funny:        { label: "Funny",       suggestedTheme: "playful-polaroid" },
};

export const THEMES: Record<ThemeId, ThemeDefinition> = {
  "warm-letters": {
    id: "warm-letters",
    label: "Warm Letters",
    accent: "#B8894F",
    accentHover: "#9A7040",
    accentText: "#8A5F2B",
    surface: "#F7F2EA",
    shadow: "0 8px 40px rgba(0,0,0,0.5)",
    tiltMax: 4,
    developTint: "sepia(0.6) brightness(0.85)",
    borderColor: "rgba(184,137,79,0.2)",
    hasTapeStrips: false,
    entranceStyle: "soft",
    suggestedByTones: ["family"],
    minTier: "basic",
  },
  "cinematic-noir": {
    id: "cinematic-noir",
    label: "Cinematic Noir",
    accent: "#8A9BAE",
    accentHover: "#6E82A0",
    accentText: "#4F6178",
    surface: "#E8E8E8",
    shadow: "0 8px 48px rgba(0,0,0,0.65)",
    tiltMax: 1,
    developTint: "saturate(0.2) brightness(0.8)",
    borderColor: "rgba(138,155,174,0.2)",
    hasTapeStrips: false,
    entranceStyle: "minimal",
    suggestedByTones: [],
    minTier: "premium",
  },
  "rose-gold": {
    id: "rose-gold",
    label: "Rose Gold",
    accent: "#B76E79",
    accentHover: "#9C5A64",
    accentText: "#8F4650",
    surface: "#FDF0F2",
    shadow: "0 8px 40px rgba(0,0,0,0.45)",
    tiltMax: 3,
    developTint: "sepia(0.3) hue-rotate(320deg) brightness(0.9)",
    borderColor: "rgba(183,110,121,0.2)",
    hasTapeStrips: false,
    entranceStyle: "soft",
    suggestedByTones: ["romantic"],
    minTier: "premium",
  },
  "playful-polaroid": {
    id: "playful-polaroid",
    label: "Playful Polaroid",
    accent: "#E8A87C",
    accentHover: "#CC8F60",
    accentText: "#9A5A2E",
    surface: "#FFFDE7",
    shadow: "0 10px 44px rgba(0,0,0,0.4)",
    tiltMax: 6,
    developTint: "sepia(0.2) brightness(0.9) saturate(1.1)",
    borderColor: "rgba(232,168,124,0.2)",
    hasTapeStrips: true,
    entranceStyle: "playful",
    suggestedByTones: ["best-friend", "funny"],
    minTier: "premium",
  },
};

/** Apply a theme to a DOM element by setting data-theme attribute */
export function applyTheme(element: HTMLElement, themeId: ThemeId): void {
  element.setAttribute("data-theme", themeId);
}

/** Get the soft theme suggestion for a given tone */
export function getSuggestedTheme(tone: ToneId): ThemeId {
  return TONES[tone].suggestedTheme;
}

/** All theme IDs in display order */
export const THEME_ORDER: ThemeId[] = [
  "warm-letters",
  "cinematic-noir",
  "rose-gold",
  "playful-polaroid",
];
