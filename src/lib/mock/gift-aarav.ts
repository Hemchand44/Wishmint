// ============================================================
// Mock gift: Aarav's Birthday (English)
// Used on /design-system demo pages in Phase 1.
// ============================================================

import { ThemeId } from "@/lib/config/themes";
import type { DraftSong } from "@/lib/studio/draftTypes";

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
  theme: ThemeId;
  coverPhoto?: string;
  coverPhotoDesktop?: string;
  coverPhotoMobile?: string;
  song?: DraftSong | null;
  photos: MockPhoto[];
  hasVoiceNote: boolean;
  voiceSrc?: string;
  letter: string;
  lang: "en" | "hi";
  finaleMessage: string;
}

export const giftAarav: MockGift = {
  id: "mock-aarav-001",
  recipientName: "Aarav",
  relationship: "Best friend",
  tone: "best-friend",
  theme: "playful-polaroid",
  coverPhoto: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=1200&q=80",
  coverPhotoDesktop: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=1600&q=85",
  coverPhotoMobile: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=900&q=85",
  song: {
    url: "https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT",
    provider: "spotify",
    title: "Yellow - Acoustic Soundtrack",
    artist: "Spotify Edition",
    thumbnailUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300&q=80",
    spotifyId: "4cOdK2wGLETKBW3PvgPWqT",
  },
  photos: [
    {
      id: "aarav-p1",
      src: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800&q=80",
      caption: "That trip to Coorg, 2022",
      tiltSeed: 3.2,
    },
    {
      id: "aarav-p2",
      src: "https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?w=800&q=80",
      caption: "Last day of college",
      tiltSeed: -4.7,
    },
    {
      id: "aarav-p3",
      src: "https://images.unsplash.com/photo-1606788075761-0babe0c34ca0?w=800&q=80",
      caption: "Your first half-marathon",
      tiltSeed: 2.1,
    },
  ],
  hasVoiceNote: true,
  voiceSrc: undefined, // placeholder in Phase 1
  letter: `Aarav,

I was trying to write something clever, but honestly — you know me too well for that.

Ten years of inside jokes, terrible decisions, and somehow making it out the other side. You're the person I call when something goes wrong and the first person I want to tell when something goes right.

Here's to another year of you being completely, unapologetically yourself.

Happy birthday, you absolute legend.`,
  lang: "en",
  finaleMessage: "Happy Birthday, Aarav",
};
