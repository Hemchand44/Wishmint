// ============================================================
// Mock gift: Maa's Birthday (Hindi / Devanagari)
// Tests Devanagari rendering, Intl.Segmenter typewriter, lang="hi"
// ============================================================

import { MockGift } from "./gift-aarav";

export const giftMaa: MockGift = {
  id: "mock-maa-001",
  recipientName: "माँ",
  relationship: "Maa",
  tone: "family",
  theme: "warm-letters",
  photos: [
    {
      id: "maa-p1",
      src: "https://images.unsplash.com/photo-1604881991720-f91add269bed?w=800&q=80",
      caption: "हमारी पुरानी यादें",
      tiltSeed: -2.8,
    },
    {
      id: "maa-p2",
      src: "https://images.unsplash.com/photo-1484278786775-527ac0d0b608?w=800&q=80",
      caption: "तुम्हारी रसोई में",
      tiltSeed: 4.1,
    },
    {
      id: "maa-p3",
      src: "https://images.unsplash.com/photo-1609220136736-443140cffec6?w=800&q=80",
      caption: "दीवाली, 2023",
      tiltSeed: -1.5,
    },
  ],
  hasVoiceNote: false,
  letter: `माँ,

कुछ लोग होते हैं जिन्हें शब्दों में बयान करना मुश्किल होता है।
तुम उनमें से एक हो।

तुमने जो दिया है — वो सिर्फ प्यार नहीं था, वो एक दुनिया थी।
मेरी दुनिया।

तुम्हारे जन्मदिन पर बस इतना कहना चाहता हूँ —
शुक्रिया, माँ। हर चीज़ के लिए।`,
  lang: "hi",
  finaleMessage: "जन्मदिन मुबारक हो, माँ",
};
