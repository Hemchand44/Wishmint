// ============================================================
// Static demo films for non-birthday occasions.
// Served without DB records at /p/sorry-demo and
// /p/anniversary-demo so the occasion wording can be previewed
// before any real film is sealed.
// ============================================================

import type { MockGift } from "./gift-aarav";

const demoPhotos = [
  { id: "occ-p1", src: "/demo/aarav-1.jpg", caption: "Us, on a better day", tiltSeed: 3.2 },
  { id: "occ-p2", src: "/demo/aarav-2.jpg", caption: "The laugh I miss", tiltSeed: -4.7 },
  { id: "occ-p3", src: "/demo/aarav-3.jpg", caption: "What we are repairing", tiltSeed: 2.1 },
];

export const giftSorryDemo: MockGift = {
  id: "mock-sorry-demo",
  recipientName: "Priya",
  relationship: "Girlfriend",
  tone: "romantic",
  occasion: "sorry",
  theme: "rose-gold",
  coverPhoto: "/demo/aarav-1.jpg",
  coverPhotoDesktop: "/demo/aarav-1.jpg",
  coverPhotoMobile: "/demo/aarav-1.jpg",
  photos: demoPhotos,
  hasVoiceNote: false,
  letter: `Priya,

I am sorry. Not "sorry if you felt bad" — sorry for raising my voice when you were only trying to talk to me. I know how that must have felt, and you did not deserve it.

You matter more to me than being right in an argument. From now on, when I feel myself getting heated, I will pause and listen first. That is a promise I intend to keep.

Take your time. I am here.`,
  lang: "en",
  finaleMessage: "I'm Sorry, Priya",
  secretMessage:
    "A little secret — you matter more to me than my pride ever will. I'm sorry.",
  promiseOptions: [
    "I will listen first",
    "No raised voice, ever",
    "Tea, on me, this Sunday",
    "One phone-free evening",
    "Your favourite place, my treat",
    "You choose our next plan",
  ],
  memories: [
    "I raised my voice when you were trying to talk, and I have regretted it since.",
    "You went quiet, and I understood how small that must have made you feel.",
    "From now on I pause and listen first — that is what will change.",
  ],
};

export const giftAnniversaryDemo: MockGift = {
  id: "mock-anniversary-demo",
  recipientName: "Priya",
  relationship: "Wife",
  tone: "romantic",
  occasion: "anniversary",
  theme: "rose-gold",
  coverPhoto: "/demo/aarav-1.jpg",
  coverPhotoDesktop: "/demo/aarav-1.jpg",
  coverPhotoMobile: "/demo/aarav-1.jpg",
  photos: demoPhotos,
  hasVoiceNote: false,
  letter: `Priya,

Another year of us. Of small mornings, shared jokes nobody else understands, and choosing each other on the ordinary days too.

If I had to live this life again, I would find you sooner — just to love you longer.

Happy anniversary.`,
  lang: "en",
  finaleMessage: "Happy Anniversary, Priya",
  secretMessage:
    "A little secret — I would choose you again, in every lifetime, on every ordinary day.",
  promiseOptions: [
    "A long hug",
    "Tea, on me",
    "One phone-free evening",
    "Your favourite place, my treat",
    "A slow Sunday, just us",
    "You choose our next plan",
  ],
  memories: [
    "The first trip where everything went wrong and we laughed through all of it.",
    "How you make an ordinary evening at home feel like the best plan.",
    "Every year with you has made the next one easier to imagine.",
  ],
};
