/**
 * trail.ts — WishMint photo-trail configuration
 *
 * HOW TO ADD PHOTOS:
 *  - Format: Square or 4:5 aspect ratio JPG or WebP images.
 *  - Resolution & Size: ~600 px wide, each file under 100 KB.
 *  - File names: Any name (sorted alphabetically at build time, e.g. trail1.webp).
 *  - Location: Place files into `public/images/trail/` and redeploy.
 *  - Legal: Only use photos we have the full rights/licence to display.
 *
 * WHAT THE CONSTANTS DO:
 *  - TRAIL_TUNING.speedDesktop / speedMobile: Drift speed of the photo ribbon in px/s.
 *  - TRAIL_TUNING.direction: Flow direction along the spline (1 = forward, -1 = reverse).
 *  - TRAIL_TUNING.cardWidth: Polaroid card widths per breakpoint (xl: ≥1280, lg: ≥1024, md: ≥640, sm: <640).
 *  - TRAIL_TUNING.spacingFactor: Gap between card centres as a fraction of cardWidth (0.78 = ~22% overlap).
 *  - TRAIL_TUNING.minCards / maxCards / maxCardsMobile: Clamp limits for total card instances.
 *  - TRAIL_PATHS.desktop: 21 Catmull-Rom spline control points (fractions of hero box).
 *    Enters lower-left, sweeps under the CTA, loops once in the centre, ascends behind the hero gift.
 *  - TRAIL_PATHS.mobile: 7 control points for a smooth single-wave sweep across lower mobile hero.
 *  - TRAIL_KEEP_OUT: Exclusion zones (headline, CTA) on desktop where photos must not cross.
 *
 * HOW TO TUNE THE PATH:
 *  1. Set `TRAIL_DEBUG = true` below.
 *  2. Run `npm run dev` and open the landing page.
 *  3. In development, an SVG overlay draws the spline (#FF2D55 dashed polyline),
 *     numbered circles for each control point, and blue keep-out boxes.
 *  4. Adjust x and y fractions in `TRAIL_PATHS` as needed.
 *  5. Run `npx tsx scripts/check-trail.ts` to ensure bounds & keep-out assertions hold.
 *  6. Set `TRAIL_DEBUG = false` before committing/deploying (never ships in production).
 */

// ─── Types ────────────────────────────────────────────────────────────────────

/** One control point on the Catmull-Rom path. */
export interface TrailPoint {
  /** Fraction of stage width  (may be < 0 or > 1 to extend off-screen). */
  x: number;
  /** Fraction of stage height (may be < 0 or > 1 to extend off-screen). */
  y: number;
  /** Card size scale at this point (default 1). */
  scale?: number;
  /** Horizontal squeeze of the card at this point (default 1). */
  squeeze?: number;
}

/** A rectangular keep-out zone expressed as fractions of the stage box. */
export interface KeepOutRect {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** Tuning knobs for the photo trail. */
export interface TrailTuning {
  /** Viewport width (px) below which mobile path/sizing is used. */
  desktopMinWidth: number;
  /** Animation direction: 1 = forward along path, -1 = reverse. */
  direction: 1 | -1;
  /** Speed in px/s on desktop. */
  speedDesktop: number;
  /** Speed in px/s on mobile. */
  speedMobile: number;
  /** Card widths per breakpoint (in px). */
  cardWidth: { xl: number; lg: number; md: number; sm: number };
  /** height = width * photoRatio (before frame padding). */
  photoRatio: number;
  /** Top frame padding inside the polaroid card (px). */
  framePadTop: number;
  /** Left/right frame padding inside the polaroid card (px). */
  framePadSide: number;
  /** Bottom frame padding (caption area) inside the polaroid card (px). */
  framePadBottom: number;
  /** Gap between card centres = cardWidth * spacingFactor. */
  spacingFactor: number;
  /** How much the card rotates to follow the path tangent (0=none, 1=full). */
  rotateFollow: number;
  /** Maximum random tilt added on top of path tangent (degrees). */
  tiltMax: number;
  /** Minimum number of cards placed on the trail. */
  minCards: number;
  /** Maximum number of cards placed on the trail. */
  maxCards: number;
  /** Maximum number of cards on mobile viewports (< 640px). */
  maxCardsMobile: number;
  /** Fade ramp = cardWidth * fadeLengthFactor (px). */
  fadeLengthFactor: number;
  /** Extra space reserved below the trail on desktop (px). */
  bottomRoomDesktop: number;
  /** Extra space reserved below the trail on mobile (px). */
  bottomRoomMobile: number;
}

// ─── Debug / dev flags ────────────────────────────────────────────────────────

export const TRAIL_DEBUG = false;

/** Animation direction exposed as a constant (matches TRAIL_TUNING.direction). */
export const TRAIL_DIR = 1 as const;

/** Public URL prefix for trail images (relative to /public). */
export const TRAIL_IMAGE_DIR = "/images/trail" as const;

/** Image extensions accepted for trail photos. */
export const ACCEPTED_EXTENSIONS = [".jpg", ".jpeg", ".webp", ".png"] as const;

// ─── Tuning ───────────────────────────────────────────────────────────────────

export const TRAIL_TUNING: TrailTuning = {
  desktopMinWidth: 1024,
  direction: 1,
  speedDesktop: 46,
  speedMobile: 34,
  cardWidth: { xl: 110, lg: 104, md: 92, sm: 78 },
  photoRatio: 0.7, // horizontal (landscape) aspect ratio
  framePadTop: 0,
  framePadSide: 0,
  framePadBottom: 0,
  spacingFactor: 1.15,
  rotateFollow: 1,
  tiltMax: 4,
  minCards: 8,
  maxCards: 42,
  maxCardsMobile: 24,
  fadeLengthFactor: 1.5,
  bottomRoomDesktop: 72,
  bottomRoomMobile: 16,
};

// ─── Control points ───────────────────────────────────────────────────────────

/**
 * Desktop path: Smooth Wave (Single Line).
 * Enters lower-left, sweeps gracefully under the CTA buttons, curves upward
 * past the center, passes under the hero image, and exits upper-right.
 */
const desktopPoints: TrailPoint[] = [
  { x: -0.35, y: 0.50, scale: 0.85 },  // off-screen left entry
  { x: -0.20, y: 0.65, scale: 0.9 },
  { x: -0.06, y: 0.80 },
  { x:  0.06, y: 0.84 },
  { x:  0.18, y: 0.86, scale: 1.05 },  // sweeping smoothly below CTA
  { x:  0.30, y: 0.87, scale: 1.05 },  // gentle trough
  { x:  0.42, y: 0.84 },
  { x:  0.54, y: 0.79 },               // rising into center
  { x:  0.66, y: 0.74 },               // under family illustration
  { x:  0.78, y: 0.67 },               // smooth upward climb
  { x:  0.88, y: 0.57 },
  { x:  0.98, y: 0.45, scale: 0.95 },  // passing behind hero image
  { x:  1.10, y: 0.32, scale: 0.9 },
  { x:  1.22, y: 0.22, scale: 0.85 },
  { x:  1.35, y: 0.14, scale: 0.8 },   // off-screen right exit
];

/**
 * Mobile path: Smooth Wave (Single Line).
 * Gentle sweep across lower hero box.
 */
const mobilePoints: TrailPoint[] = [
  { x: -0.35, y: 0.60, scale: 0.85 },  // off-screen left entry
  { x: -0.15, y: 0.68, scale: 0.9 },
  { x:  0.05, y: 0.76 },
  { x:  0.25, y: 0.82 },
  { x:  0.45, y: 0.84 },
  { x:  0.65, y: 0.80 },
  { x:  0.85, y: 0.72 },
  { x:  1.05, y: 0.62, scale: 0.95 },
  { x:  1.20, y: 0.52, scale: 0.9 },
  { x:  1.35, y: 0.42, scale: 0.85 },  // off-screen right exit
];

export const TRAIL_PATHS = {
  desktop: desktopPoints,
  mobile: mobilePoints,
} as const satisfies Record<string, TrailPoint[]>;




// ─── Keep-out zones (desktop only) ───────────────────────────────────────────

/**
 * Regions where photo-trail cards must not appear.
 * Expressed as fractions of the stage (hero) box.
 */
export const TRAIL_KEEP_OUT: Record<string, KeepOutRect> = {
  headline: { x0: 0.09, y0: 0.10, x1: 0.50, y1: 0.66 },
  cta: { x0: 0.09, y0: 0.66, x1: 0.28, y1: 0.80 },
};
