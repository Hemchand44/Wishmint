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
      src: "/demo/maa-1.jpg",
      caption: "हमारी पुरानी यादें",
      tiltSeed: -2.8,
    },
    {
      id: "maa-p2",
      src: "/demo/maa-2.jpg",
      caption: "तुम्हारी रसोई में",
      tiltSeed: 4.1,
    },
    {
      id: "maa-p3",
      src: "/demo/maa-3.jpg",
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
  memories: [
    "जब हम दोनों रसोई में हलवा बनाते हुए बातें करते थे।",
    "आपका हर मुश्किल में मुस्कुराना और सबको हिम्मत देना।",
    "आपकी दी हुई सीख और प्यार हमेशा मेरे साथ रहेंगे।",
  ],
};
