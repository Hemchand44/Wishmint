// scripts/check-story.ts
// Run with: npx tsx scripts/check-story.ts

import { SCENE_REGISTRY } from "../src/components/film/story/sceneRegistry";
import type { AnyGift, SceneId } from "../src/components/film/story/types";

// Minimal test-gift shapes (only fields sceneRegistry.isAvailable reads)
const minimal: AnyGift = {
  id: "t1",
  recipientName: "A",
  relationship: "",
  tone: "family",
  theme: "warm-letters",
  photos: [],
  hasVoiceNote: false,
  letter: "",
  lang: "en",
  finaleMessage: "",
} as AnyGift;

const letterOnly: AnyGift = {
  ...minimal,
  id: "t2",
  recipientName: "B",
  letter: "Dear B, happy birthday!",
} as AnyGift;

const full: AnyGift = {
  id: "t3",
  recipientName: "C",
  relationship: "friend",
  tone: "best-friend",
  theme: "rose-gold",
  memories: ["First trip", "Late night chai", "Always kind"],
  photos: [{ id: "p1", src: "x.jpg", caption: "cap", tiltSeed: 0 }],
  song: { url: "https://youtu.be/dQw4w9WgXcQ", provider: "youtube", id: "dQw4w9WgXcQ", title: "Song", artist: "Artist" },
  hasVoiceNote: true,
  voiceSrc: "v.mp3",
  letter: "Dear C",
  lang: "en",
  finaleMessage: "Happy Birthday, C",
} as AnyGift;

const hindi: AnyGift = {
  id: "t4",
  recipientName: "D",
  relationship: "sibling",
  tone: "family",
  theme: "warm-letters",
  photos: [{ id: "p2", src: "y.jpg", caption: "", tiltSeed: 1 }],
  hasVoiceNote: false,
  letter: "प्रिय D",
  lang: "hi",
  finaleMessage: "",
} as AnyGift;

const memoriesOnly: AnyGift = {
  ...minimal,
  id: "t5",
  memories: ["Road trip", "Midnight cake"],
} as AnyGift;

const songOnly: AnyGift = {
  ...minimal,
  id: "t6",
  song: { url: "https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT", provider: "spotify", id: "4cOdK2wGLETKBW3PvgPWqT", title: "Track", artist: "Artist" },
} as AnyGift;

const voiceOnly: AnyGift = {
  ...minimal,
  id: "t7",
  hasVoiceNote: true,
  voiceSrc: "voice.mp3",
} as AnyGift;

const photos25: AnyGift = {
  ...minimal,
  id: "t8",
  photos: Array.from({ length: 25 }, (_, i) => ({
    id: `p-${i + 1}`,
    src: `/demo/${i + 1}.jpg`,
    caption: `Photo ${i + 1}`,
    tiltSeed: (i % 5) - 2,
  })),
} as AnyGift;

function available(g: AnyGift) {
  return SCENE_REGISTRY.filter((s) => s.isAvailable(g));
}

let pass = true;
function check(label: string, ok: boolean) {
  const mark = ok ? "PASS" : "FAIL";
  console.log(`  ${mark}  ${label}`);
  if (!ok) { pass = false; process.exitCode = 1; }
}

console.log("=== check-story ===\n");

const allIds = SCENE_REGISTRY.map((s) => s.id);
const ORDER: SceneId[] = [
  "envelope", "letter", "mints", "moments", "song", "voice", "candles", "finale",
];

function checkOrder(label: string, g: AnyGift, expected: SceneId[]) {
  const got = available(g).map((s) => s.id);
  const subsetOk = JSON.stringify(got) === JSON.stringify(ORDER.filter((id) => got.includes(id)));
  check(`${label} order (${got.join(",")})`, JSON.stringify(got) === JSON.stringify(expected) && subsetOk);
}

check("IDs are unique", new Set(allIds).size === allIds.length);
check("Order is stable", JSON.stringify(allIds) === JSON.stringify(ORDER));

// envelope & finale always present
check("minimal: envelope", available(minimal).some((s) => s.id === "envelope"));
check("full: envelope", available(full).some((s) => s.id === "envelope"));
check("minimal: finale", available(minimal).some((s) => s.id === "finale"));
check("full: finale", available(full).some((s) => s.id === "finale"));

// no photos → no moments; empty letter → no letter
check("minimal: no moments", !available(minimal).some((s) => s.id === "moments"));
check("letterOnly: no moments", !available(letterOnly).some((s) => s.id === "moments"));
check("minimal: no letter", !available(minimal).some((s) => s.id === "letter"));

// full gift has all scenes
check("full: moments", available(full).some((s) => s.id === "moments"));
check("full: voice", available(full).some((s) => s.id === "voice"));
check("full: letter", available(full).some((s) => s.id === "letter"));
check("full: mints", available(full).some((s) => s.id === "mints"));
check("full: song", available(full).some((s) => s.id === "song"));

// hindi: moments + letter, no voice
check("hindi: moments", available(hindi).some((s) => s.id === "moments"));
check("hindi: letter", available(hindi).some((s) => s.id === "letter"));
check("hindi: no voice", !available(hindi).some((s) => s.id === "voice"));

// exact ordered scenes per gift shape
checkOrder("minimal", minimal, ["envelope", "candles", "finale"]);
checkOrder("memoriesOnly", memoriesOnly, ["envelope", "mints", "candles", "finale"]);
checkOrder("songOnly", songOnly, ["envelope", "song", "candles", "finale"]);
checkOrder("voiceOnly", voiceOnly, ["envelope", "voice", "candles", "finale"]);
checkOrder("hindi", hindi, ["envelope", "letter", "moments", "candles", "finale"]);
checkOrder("photos25", photos25, ["envelope", "moments", "candles", "finale"]);
checkOrder("full", full, ORDER);

console.log(`\n${pass ? "ALL PASS" : "SOME CHECKS FAILED"}`);
