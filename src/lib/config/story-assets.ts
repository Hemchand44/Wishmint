/**
 * story-assets.ts
 *
 * Asset paths used by story scenes.
 * Each value is a string path, an array of paths, or null.
 * When null, the scene uses a simple inline SVG fallback.
 */
export const STORY_ASSETS: {
  tin: string | string[] | null;
  mints: string | string[] | null;
  cake: string | string[] | null;
  cassette: string | string[] | null;
  vinylPlayer: string | string[] | null;
} = {
  tin: "/images/story/Mint-Tin.webp",
  mints: null,
  cake: "/images/story/Birthday-Cake.webp",
  cassette: "/images/story/Vintage-Cassette.webp",
  vinylPlayer: "/images/story/Vintage-Vinyl-Player.webp",
};
