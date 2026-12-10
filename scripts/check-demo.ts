// scripts/check-demo.ts
// Run with: npx tsx scripts/check-demo.ts

import { SCENE_REGISTRY } from "../src/components/film/story/sceneRegistry";
import { giftAarav } from "../src/lib/mock/gift-aarav";
import { resolveDemoScenes } from "../src/lib/config/story-demo";
import type { AnyGift } from "../src/components/film/story/types";

let allPassed = true;

function check(label: string, condition: boolean, detail?: string) {
  const status = condition ? "PASS" : "FAIL";
  console.log(`  ${status}  ${label}${detail ? ` (${detail})` : ""}`);
  if (!condition) {
    allPassed = false;
    process.exitCode = 1;
  }
}

console.log("=== check-demo ===\n");

// 1. Aarav mock: returns all 7 film scenes in order
const aaravScenes = resolveDemoScenes(SCENE_REGISTRY, giftAarav as AnyGift);
const expectedOrder = [
  "envelope",
  "letter",
  "mints",
  "moments",
  "voice",
  "candles",
  "finale",
];
check(
  "Aarav mock: returns all 7 unique scenes in film order",
  aaravScenes.length === 7 &&
    new Set(aaravScenes).size === 7 &&
    JSON.stringify(aaravScenes) === JSON.stringify(expectedOrder),
  aaravScenes.join(", ")
);

// 2. Gift without photos: omits moments, keeps other 6 scenes in order
const noPhotos: AnyGift = { ...(giftAarav as AnyGift), photos: [] };
const noPhotosScenes = resolveDemoScenes(SCENE_REGISTRY, noPhotos);
check(
  "Gift without photos: omits moments cleanly",
  noPhotosScenes.length === 6 && !noPhotosScenes.includes("moments"),
  noPhotosScenes.join(", ")
);

// 3. Gift without memories: omits mints, keeps other 6 scenes in order
const noMemories: AnyGift = { ...(giftAarav as AnyGift), memories: [] };
const noMemoriesScenes = resolveDemoScenes(SCENE_REGISTRY, noMemories);
check(
  "Gift without memories: omits mints cleanly",
  noMemoriesScenes.length === 6 && !noMemoriesScenes.includes("mints"),
  noMemoriesScenes.join(", ")
);

console.log(`\n${allPassed ? "ALL PASS" : "SOME CHECKS FAILED"}`);

