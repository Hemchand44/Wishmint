/**
 * WishMint Decorative Layer Configuration
 *
 * HOW TO ADD AN ITEM:
 * 1. Choose a target preset in DECOR_PRESETS (e.g. "demo", "pricing", "faq", "finalCta", "footer", "studio", "legal", "notFound").
 * 2. Add a `DecorItem` to its `items` array with the following fields:
 *    - `id`: Unique identifier string (e.g. "pricing-gift-top-left").
 *    - `src`: Path starting with "/" pointing to a static asset in `/public` (e.g. "/images/decor/gift-box.webp").
 *    - `kind`: "float" (gentle bobbing & wobble), "hang" (pendulum swing suspended from top edge), or "sparkle" (twinkle pulse).
 *    - `x`: Horizontal position as PERCENT of layer width (allowed range: 2 to 98).
 *    - `y`: Vertical position as PERCENT of layer height (allowed range: 2 to 98; for "hang", must be >= 8 to allow string drop).
 *    - `w`: Rendered desktop width in pixels.
 *    - `wMobile`: Rendered mobile width (<640px) in pixels; set to 0 to hide on small screens.
 *    - `rotate` (optional): Static initial rotation in degrees.
 *    - `amp` (optional): Float amplitude in pixels (default 6).
 *    - `dur` (optional): Animation duration in seconds (default ~6s).
 *    - `delay` (optional): Animation start delay in seconds (use negative values to desynchronize).
 *
 * LAYOUT & KEEP-OUT MARGINS:
 * - `x` and `y` are PERCENTAGES (2..98) relative to the bounding container.
 * - Items must stay in empty margins and must NOT overlap text or interactive controls.
 * - `keepOut` defines rectangles `{ x0, y0, x1, y1 }` (in percent 0..100) covering text headings, cards, and CTA buttons.
 * - The automated verification check ensures no item center (x, y) falls inside any keepOut rectangle.
 * - Item counts must not exceed `maxDesktop` or `maxMobile`.
 *
 * IMAGE ASSET REQUIREMENTS:
 * - Images must have transparent backgrounds (clean alpha channels, WebP or PNG).
 * - Keep file sizes lightweight: under 40 KB recommended (hard failure at > 120 KB).
 */

export type DecorItem = {
  id: string;
  src: string;
  kind: "float" | "hang" | "sparkle";
  x: number;
  y: number;
  w: number;
  wMobile: number;
  rotate?: number;
  amp?: number;
  dur?: number;
  delay?: number;
};

export type DecorKeepOut = {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
};

export interface DecorPresetConfig {
  items: DecorItem[];
  keepOut: DecorKeepOut[];
  maxDesktop: number;
  maxMobile: number;
}

export type DecorPresetKey =
  | "demo"
  | "pricing"
  | "faq"
  | "finalCta"
  | "footer"
  | "studio"
  | "legal"
  | "notFound";

export const DECOR_PRESETS: Record<DecorPresetKey, DecorPresetConfig> = {
  demo: {
    items: [
      {
        id: "demo-heart-left",
        src: "/images/decor/heart.svg",
        kind: "float",
        x: 6,
        y: 12,
        w: 52,
        wMobile: 30,
        rotate: -8,
        amp: 8,
        dur: 6.0,
        delay: -1.2,
      },
      {
        id: "demo-gift-right",
        src: "/images/decor/gift.svg",
        kind: "float",
        x: 93,
        y: 28,
        w: 58,
        wMobile: 0,
        rotate: 12,
        amp: 10,
        dur: 7.2,
        delay: -3.5,
      },
      {
        id: "demo-bear-left",
        src: "/images/decor/teddy.svg",
        kind: "float",
        x: 8,
        y: 44,
        w: 64,
        wMobile: 0,
        rotate: -6,
        amp: 9,
        dur: 6.8,
        delay: -2.1,
      },
      {
        id: "demo-sparkle-right",
        src: "/images/decor/sparkle.svg",
        kind: "sparkle",
        x: 92,
        y: 58,
        w: 46,
        wMobile: 30,
        rotate: 15,
        amp: 8,
        dur: 5.4,
        delay: -0.8,
      },
      {
        id: "demo-envelope-left",
        src: "/images/decor/envelope.svg",
        kind: "float",
        x: 7,
        y: 74,
        w: 54,
        wMobile: 0,
        rotate: 10,
        amp: 11,
        dur: 7.5,
        delay: -4.0,
      },
      {
        id: "demo-star-right",
        src: "/images/decor/star.svg",
        kind: "float",
        x: 94,
        y: 88,
        w: 48,
        wMobile: 0,
        rotate: -12,
        amp: 10,
        dur: 6.2,
        delay: -1.8,
      },
    ],
    keepOut: [{ x0: 14, y0: 0, x1: 84, y1: 100 }],
    maxDesktop: 7,
    maxMobile: 2,
  },
  pricing: {
    items: [
      {
        id: "pricing-hang-star-right",
        src: "/images/decor/star.svg",
        kind: "hang",
        x: 82,
        y: 14,
        w: 54,
        wMobile: 0,
        rotate: -3,
        dur: 6.2,
        delay: -1.5,
      },
      {
        id: "pricing-hang-heart-right",
        src: "/images/decor/heart.svg",
        kind: "hang",
        x: 90,
        y: 20,
        w: 62,
        wMobile: 32,
        rotate: 2,
        dur: 7.0,
        delay: -3.2,
      },
      {
        id: "pricing-gift-left",
        src: "/images/decor/gift.svg",
        kind: "float",
        x: 14,
        y: 48,
        w: 66,
        wMobile: 0,
        rotate: -8,
        amp: 8,
        dur: 6.8,
        delay: -2.4,
      },
      {
        id: "pricing-bear-left",
        src: "/images/decor/teddy.svg",
        kind: "float",
        x: 12,
        y: 68,
        w: 74,
        wMobile: 0,
        rotate: 6,
        amp: 9,
        dur: 7.4,
        delay: -1.1,
      },
      {
        id: "pricing-heart-right",
        src: "/images/decor/heart.svg",
        kind: "float",
        x: 86,
        y: 50,
        w: 56,
        wMobile: 32,
        rotate: 12,
        amp: 7,
        dur: 5.8,
        delay: -2.8,
      },
      {
        id: "pricing-gift-right",
        src: "/images/decor/gift.svg",
        kind: "float",
        x: 88,
        y: 72,
        w: 64,
        wMobile: 0,
        rotate: -10,
        amp: 9,
        dur: 6.5,
        delay: -0.5,
      },
      {
        id: "pricing-sparkle-right",
        src: "/images/decor/sparkle.svg",
        kind: "sparkle",
        x: 83,
        y: 36,
        w: 48,
        wMobile: 0,
        rotate: 14,
        dur: 5.2,
        delay: -1.9,
      },
    ],
    keepOut: [
      { x0: 8, y0: 4, x1: 62, y1: 24 },
      { x0: 28, y0: 26, x1: 72, y1: 96 },
      { x0: 8, y0: 92, x1: 92, y1: 100 },
    ],
    maxDesktop: 8,
    maxMobile: 3,
  },
  faq: {
    items: [
      {
        id: "faq-envelope-left",
        src: "/images/decor/envelope.svg",
        kind: "float",
        x: 8,
        y: 24,
        w: 52,
        wMobile: 30,
        rotate: -8,
        amp: 8,
        dur: 6.2,
        delay: -1.4,
      },
      {
        id: "faq-heart-left",
        src: "/images/decor/heart.svg",
        kind: "float",
        x: 10,
        y: 54,
        w: 48,
        wMobile: 0,
        rotate: 10,
        amp: 7,
        dur: 5.8,
        delay: -2.8,
      },
      {
        id: "faq-bear-left",
        src: "/images/decor/teddy.svg",
        kind: "float",
        x: 9,
        y: 88,
        w: 68,
        wMobile: 0,
        rotate: -4,
        amp: 9,
        dur: 7.0,
        delay: -0.8,
      },
      {
        id: "faq-gift-right",
        src: "/images/decor/gift.svg",
        kind: "float",
        x: 91,
        y: 32,
        w: 60,
        wMobile: 0,
        rotate: 12,
        amp: 8,
        dur: 6.5,
        delay: -3.2,
      },
      {
        id: "faq-sparkle-right",
        src: "/images/decor/sparkle.svg",
        kind: "sparkle",
        x: 92,
        y: 66,
        w: 44,
        wMobile: 0,
        rotate: 6,
        dur: 5.0,
        delay: -1.9,
      },
    ],
    keepOut: [{ x0: 18, y0: 0, x1: 82, y1: 100 }],
    maxDesktop: 6,
    maxMobile: 2,
  },
  finalCta: {
    items: [
      {
        id: "finalCta-hang-heart-left",
        src: "/images/decor/heart.svg",
        kind: "hang",
        x: 8,
        y: 18,
        w: 54,
        wMobile: 32,
        rotate: -4,
        dur: 6.4,
        delay: -1.2,
      },
      {
        id: "finalCta-hang-star-left",
        src: "/images/decor/star.svg",
        kind: "hang",
        x: 22,
        y: 16,
        w: 48,
        wMobile: 28,
        rotate: 5,
        dur: 5.8,
        delay: -2.6,
      },
      {
        id: "finalCta-hang-gift-right",
        src: "/images/decor/gift.svg",
        kind: "hang",
        x: 80,
        y: 20,
        w: 58,
        wMobile: 34,
        rotate: -3,
        dur: 7.0,
        delay: -0.9,
      },
      {
        id: "finalCta-hang-bear-right",
        src: "/images/decor/teddy.svg",
        kind: "hang",
        x: 93,
        y: 26,
        w: 66,
        wMobile: 38,
        rotate: 3,
        dur: 7.6,
        delay: -3.4,
      },
      {
        id: "finalCta-gift-left",
        src: "/images/decor/gift.svg",
        kind: "float",
        x: 9,
        y: 74,
        w: 64,
        wMobile: 0,
        rotate: -8,
        amp: 10,
        dur: 6.8,
        delay: -2.1,
      },
      {
        id: "finalCta-gift-right",
        src: "/images/decor/gift.svg",
        kind: "float",
        x: 91,
        y: 78,
        w: 68,
        wMobile: 0,
        rotate: 10,
        amp: 9,
        dur: 7.2,
        delay: -1.5,
      },
      {
        id: "finalCta-sparkle-left",
        src: "/images/decor/sparkle.svg",
        kind: "sparkle",
        x: 12,
        y: 52,
        w: 44,
        wMobile: 0,
        rotate: 15,
        dur: 4.8,
        delay: -0.5,
      },
      {
        id: "finalCta-sparkle-right",
        src: "/images/decor/sparkle.svg",
        kind: "sparkle",
        x: 88,
        y: 56,
        w: 46,
        wMobile: 0,
        rotate: -12,
        dur: 5.2,
        delay: -2.2,
      },
      {
        id: "finalCta-sparkle-top",
        src: "/images/decor/sparkle.svg",
        kind: "sparkle",
        x: 50,
        y: 10,
        w: 40,
        wMobile: 0,
        rotate: 8,
        dur: 4.5,
        delay: -1.8,
      },
    ],
    keepOut: [{ x0: 24, y0: 22, x1: 76, y1: 86 }],
    maxDesktop: 10,
    maxMobile: 4,
  },
  footer: {
    items: [
      {
        id: "footer-bear-right",
        src: "/images/decor/teddy.svg",
        kind: "float",
        x: 90,
        y: 10,
        w: 52,
        wMobile: 0,
        rotate: 6,
        amp: 5,
        dur: 6.0,
        delay: -1.0,
      },
      {
        id: "footer-sparkle-left",
        src: "/images/decor/sparkle.svg",
        kind: "sparkle",
        x: 12,
        y: 10,
        w: 36,
        wMobile: 0,
        rotate: 12,
        dur: 4.5,
        delay: -0.5,
      },
      {
        id: "footer-sparkle-right",
        src: "/images/decor/sparkle.svg",
        kind: "sparkle",
        x: 82,
        y: 12,
        w: 34,
        wMobile: 0,
        rotate: -8,
        dur: 5.0,
        delay: -2.0,
      },
    ],
    keepOut: [{ x0: 6, y0: 20, x1: 94, y1: 100 }],
    maxDesktop: 4,
    maxMobile: 1,
  },
  studio: { items: [], keepOut: [], maxDesktop: 6, maxMobile: 0 },
  legal: { items: [], keepOut: [], maxDesktop: 4, maxMobile: 0 },
  notFound: { items: [], keepOut: [], maxDesktop: 10, maxMobile: 4 },
};

