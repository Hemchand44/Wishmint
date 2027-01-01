// ============================================================
// Mock gift: Aarav's Birthday (English)
// Used on /design-system demo pages in Phase 1.
// ============================================================

import { ThemeId } from "@/lib/config/themes";
import type { OccasionId } from "@/lib/config/occasions";

export interface MockPhoto {
  id: string;
  src: string;
  caption: string;
  /** Seeded tilt in degrees, computed from id, range: -tiltMax to +tiltMax */
  tiltSeed: number;
  /** width / height of the photo (e.g. 4/5 = 0.8) */
  aspectRatio?: number;
}

export interface MockGift {
  id: string;
  recipientName: string;
  relationship: string;
  tone: "romantic" | "best-friend" | "family" | "funny";
  occasion?: OccasionId;
  theme: ThemeId;
  coverPhoto?: string;
  coverPhotoDesktop?: string;
  coverPhotoMobile?: string;
  photos: MockPhoto[];
  hasVoiceNote: boolean;
  voiceSrc?: string;
  voiceDurationSeconds?: number;
  letter: string;
  lang: "en" | "hi";
  finaleMessage: string;
  memories?: string[];
  /** Private slug (public films only) — used by the reply scene. */
  slug?: string;
  secretMessage?: string;
  promiseOptions?: string[];
}

export const giftAarav: MockGift = {
  id: "mock-aarav-001",
  recipientName: "Aarav",
  relationship: "Best friend",
  tone: "best-friend",
  theme: "playful-polaroid",
  coverPhoto: "/demo/aarav-1.jpg",
  coverPhotoDesktop: "/demo/aarav-1.jpg",
  coverPhotoMobile: "/demo/aarav-1.jpg",
  photos: [
    {
      id: "aarav-p1",
      src: "/demo/aarav-1.jpg",
      caption: "That trip to Coorg, 2022",
      tiltSeed: 3.2,
    },
    {
      id: "aarav-p2",
      src: "/demo/aarav-2.jpg",
      caption: "Last day of college",
      tiltSeed: -4.7,
    },
    {
      id: "aarav-p3",
      src: "/demo/aarav-3.jpg",
      caption: "Your first half-marathon",
      tiltSeed: 2.1,
    },
  ],
  hasVoiceNote: true,
  voiceSrc: undefined, // placeholder in Phase 1
  voiceDurationSeconds: 8,
  letter: `Aarav,

I was trying to write something clever, but honestly — you know me too well for that.

Ten years of inside jokes, terrible decisions, and somehow making it out the other side. You're the person I call when something goes wrong and the first person I want to tell when something goes right.

Here's to another year of you being completely, unapologetically yourself.

Happy birthday, you absolute legend.`,
  lang: "en",
  finaleMessage: "Happy Birthday, Aarav",
  secretMessage:
    "Here is a secret — the next Coorg trip is on me. That is a promise.",
  promiseOptions: [
    "A long hug",
    "Tea, on me",
    "Another Coorg trip",
    "A movie night together",
    "Your favourite sweet treat",
    "You choose our next plan",
  ],
  memories: [
    "That midnight road trip when the GPS sent us into a tea estate.",
    "How you never hesitate to show up whenever anyone needs you.",
    "You are stronger and kinder than you give yourself credit for.",
  ],
};
