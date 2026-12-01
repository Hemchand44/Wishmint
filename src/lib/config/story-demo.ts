import type { AnyGift, SceneDef, SceneId } from "../../components/film/story/types";

/**
 * Story-demo configuration for the landing page StoryDemoSection.
 *
 * Includes all 8 scenes of the film in registry order so every slot
 * shown on the landing page matches the SceneDock counter (1/8 .. 8/8)
 * inside the phone preview.
 */
export const DEMO_SCENES: readonly SceneId[] = [
  "envelope",
  "letter",
  "mints",
  "moments",
  "song",
  "voice",
  "candles",
  "finale",
] as const;

export const DEMO_FALLBACKS: readonly SceneId[] = [] as const;

/** Viewport height budget per moment on desktop sticky scroll (8 × 75vh = 600vh) */
export const DEMO_VH_PER_MOMENT = 75;

/** Shallow-merged over giftAarav to customise demo appearance */
export const DEMO_GIFT_OVERRIDES = {
  theme: "rose-gold",
} as const;

/** Optional gift slug to load from the DB for demo; null = use mock */
export const DEMO_EXAMPLE_SLUG: string | null = null;

/**
 * Resolve all available scenes for `gift` following DEMO_SCENES order.
 */
export function resolveDemoScenes(
  registry: readonly Pick<SceneDef, "id" | "isAvailable">[],
  gift: AnyGift
): SceneId[] {
  const byId = new Map(registry.map((s) => [s.id, s]));
  return DEMO_SCENES.filter((id) => {
    const def = byId.get(id);
    return Boolean(def && def.isAvailable(gift));
  });
}
