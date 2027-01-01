// ============================================================
// Static occasion demo films (sorry + valentine + anniversary).
// Served without DB records at /p/sorry-demo, /p/valentine-demo
// and /p/anniversary-demo
// so the whole experience can be previewed before any real film is sealed.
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


const valentineDemoPhotos = [
  { id: "val-p1", src: "/demo/aarav-1.jpg", caption: "Pehli mulaqat wali shaam", tiltSeed: 3.2 },
  { id: "val-p2", src: "/demo/aarav-2.jpg", caption: "Tumhaari woh hasi", tiltSeed: -4.7 },
  { id: "val-p3", src: "/demo/aarav-3.jpg", caption: "Hum, har pyaare din", tiltSeed: 2.1 },
];

export const giftValentineDemo: MockGift = {
  id: "mock-valentine-demo",
  recipientName: "Priya",
  relationship: "Girlfriend",
  tone: "romantic",
  occasion: "valentine",
  theme: "rose-gold",
  coverPhoto: "/demo/aarav-1.jpg",
  coverPhotoDesktop: "/demo/aarav-1.jpg",
  coverPhotoMobile: "/demo/aarav-1.jpg",
  photos: valentineDemoPhotos,
  hasVoiceNote: false,
  letter: `Priya,

Pehli baar jab tumse mila tha, tab nahi socha tha ki ek din tum meri har khushi ki wajah ban jaogi. Tumhaare saath bitaaya har chhota pal — woh chai, woh lambi baatein, tumhaari woh hasi — ab meri sabse badi daulat hai.

Kuch baatein dil mein kabse thi, bas kehne ki himmat aaj hui hai. Tum sirf meri pasand nahi ho, tum woh sukoon ho jo har din chahiye.

Bas ek sawaal hai, jo agle pal mein poochhne wala hoon. Jawaab dil se dena.`,
  lang: "en",
  finaleMessage: "Be My Valentine, Priya",
  secretMessage:
    "A little secret — har din tumhaare saath hi Valentine lagta hai. 💗",
  promiseOptions: [
    "Har Sunday tumhaari pasand ki chai",
    "Ek lambi walk, sirf hum dono",
    "Tumhaari favourite jagah, meri treat",
    "Phone-free ek poori shaam",
    "Har din ek chhoti si wajah muskurane ki",
    "Tum choose karo, plan mera",
  ],
  memories: [
    "Kuch baatein dil mein kabse thi, bas kehne ki himmat aaj hui hai. Tumhaari muskurahat meri sabse pyaari aadat ban gayi hai. 💗",
    "Ye chhoti chhoti yaadein hi hain jo har din ko khaas bana deti hain. 🌸",
    "Ab officially — tum meri Valentine ho. Ye pal hamesha yaad rahega. 🤗🌸",
  ],
};

const anniversaryDemoPhotos = [
  { id: "ann-p1", src: "/demo/aarav-1.jpg", caption: "Pehli mulaqat wali shaam", tiltSeed: 3.2 },
  { id: "ann-p2", src: "/demo/aarav-2.jpg", caption: "Tumhaari woh hasi", tiltSeed: -4.7 },
  { id: "ann-p3", src: "/demo/aarav-3.jpg", caption: "Hamara ek saal", tiltSeed: 2.1 },
];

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
  photos: anniversaryDemoPhotos,
  hasVoiceNote: false,
  letter: `Priya,

Pehli mulaqat se lekar aaj tak, har yaad tumhaare saath hi khoobsurat lagi. Ek saal, aur har din tum — tumhaari hasi, tumhaari baatein, aur woh sukoon jo sirf tumhaare paas milta hai.

Sabse pyaari yaad wohi hai jab tumne bina kahe mera haath thaam liya tha. Ussi pal samajh gaya tha, ye saath lambe safar ke liye hai.

Aane wale saal ka vaada bas itna hai: har din tumhein phir se chununga, har mushkil mein tumhaara haath thaamunga. Happy anniversary, meri jaan.`,
  lang: "en",
  finaleMessage: "Happy Anniversary, Priya",
  secretMessage:
    "A little secret — I would choose you again, in every lifetime, on every ordinary day. 💗",
  promiseOptions: [
    "Har Sunday tumhaari pasand ki chai",
    "Ek lambi walk, sirf hum dono",
    "Tumhaari favourite jagah, meri treat",
    "Phone-free ek poori shaam",
    "Har mahine ek chhoti si date",
    "Tum choose karo, plan mera",
  ],
  memories: [
    "Ek saal ho gaya, aur har din tumne is zindagi ko pehle se zyada pyaara bana diya. Aaj bas wahi kehna hai jo roz dil mein rehta hai. 💗",
    "Ye chhoti chhoti yaadein hi hamara ek saal hain. 🌸",
    "Ek saal tumhaare saath, aur har aane wala saal bhi tumhaare hi saath. 🤗🌸",
  ],
};
