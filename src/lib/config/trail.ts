/**
 * trail.ts — WishMint photo-trail configuration
 *
 * Control points are fractions of the hero box (x, y ∈ R, 0..1 inside).
 * Each point may carry an optional scale (s) and horizontal squeeze (sq).
 * Geometry and animation live in src/components/landing/trail/.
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
  cardWidth: { xl: 116, lg: 104, md: 92, sm: 78 },
  photoRatio: 1.1,
  framePadTop: 6,
  framePadSide: 6,
  framePadBottom: 18,
  spacingFactor: 0.78,
  rotateFollow: 1,
  tiltMax: 4,
  minCards: 8,
  maxCards: 42,
  fadeLengthFactor: 1.5,
  bottomRoomDesktop: 72,
  bottomRoomMobile: 16,
};

// ─── Control points ───────────────────────────────────────────────────────────

/**
 * Desktop path: 21 control points.
 * Enters bottom-left, sweeps under the CTA, makes one cursive loop in the
 * lower-left/centre, then rises to the right and exits top-right.
 *
 * y values of high-scale in-stage points are kept ≤ 0.87 so that card edges
 * stay within vertical bounds at the shortest tested hero height (700 px).
 * The entry arc (pts 1-3) travels BELOW the CTA keep-out zone (fy > 0.80).
 * Adjusted from spec: pts 1,2,3,4,5,6,10,11,12,13 y values modified.
 */
const desktopPoints: TrailPoint[] = [
  { x: -0.16, y: 0.60, scale: 0.9 },   // off-screen left entry
  { x:  0.00, y: 0.84 },               // below CTA zone (y > 0.80); capped at 0.84 for H=700 card bounds
  { x:  0.06, y: 0.85 },               // still below CTA zone
  { x:  0.13, y: 0.83 },               // approaching loop, below CTA
  { x:  0.22, y: 0.84, scale: 1.05 },  // was y=0.91 → 0.84
  { x:  0.30, y: 0.84, scale: 1.1 },   // was y=0.90 → 0.84
  { x:  0.36, y: 0.84, scale: 1.1 },   // was y=0.90 → 0.84
  { x:  0.41, y: 0.81, scale: 1.1, squeeze: 0.8 }, // was y=0.86 → 0.81
  { x:  0.40, y: 0.76, scale: 1.1, squeeze: 0.7 }, // was y=0.80 → 0.76
  { x:  0.34, y: 0.76, scale: 1.1, squeeze: 0.8 }, // was y=0.80 → 0.76
  { x:  0.30, y: 0.80, scale: 1.1 },   // was y=0.85 → 0.80
  { x:  0.33, y: 0.85, scale: 1.1 },   // was y=0.92 → 0.85
  { x:  0.41, y: 0.86, scale: 1.05 },  // was y=0.96 → 0.86
  { x:  0.50, y: 0.83 },               // was y=0.90 → 0.83
  { x:  0.58, y: 0.76 },               // was y=0.82 → 0.76
  { x:  0.66, y: 0.70 },               // was y=0.74 → 0.70
  { x:  0.76, y: 0.64 },               // was y=0.68 → 0.64
  { x:  0.86, y: 0.60 },               // was y=0.64 → 0.60
  { x:  0.94, y: 0.52, scale: 0.95 },  // was y=0.55 → 0.52
  { x:  1.05, y: 0.42, scale: 0.9 },
  { x:  1.18, y: 0.30, scale: 0.85 },  // off-screen right exit
];

/**
 * Mobile path: 8 control points (extended further off-screen and with more
 * curvature so path.length > 0.8 * stageW * 2 at all mobile viewports).
 */
const mobilePoints: TrailPoint[] = [
  { x: -0.22, y: 0.72, scale: 0.9 },
  { x:  0.00, y: 0.83 },
  { x:  0.18, y: 0.67 },
  { x:  0.40, y: 0.78 },
  { x:  0.62, y: 0.67 },
  { x:  0.82, y: 0.78 },
  { x:  1.00, y: 0.67 },
  { x:  1.22, y: 0.72, scale: 0.9 },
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
  cta:      { x0: 0.09, y0: 0.66, x1: 0.28, y1: 0.80 },
};
