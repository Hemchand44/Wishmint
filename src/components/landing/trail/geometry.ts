/**
 * geometry.ts — Pure-TypeScript path math for the WishMint photo trail.
 *
 * No DOM, no React, no side-effects. Safe to import in both server and
 * client contexts and in the check script.
 *
 * Public API
 * ----------
 *  buildPath   – centripetal Catmull-Rom spline → dense sampled path
 *  samplePath  – query position / tangent / scale / squeeze at arc-length s
 *  getMetrics  – derive card count, spacing, fade length for a given viewport
 *  getPose     – card transform for (index, animOffset) given metrics
 *  positiveMod – always-positive modulo
 *  seededTilt  – deterministic per-card tilt angle
 */

import type { TrailPoint } from "../../../lib/config/trail";
import { TRAIL_TUNING, TRAIL_PATHS } from "../../../lib/config/trail";

// ─── Types ────────────────────────────────────────────────────────────────────

/** Dense sampled representation of the spline. */
export interface PathData {
  xs: Float64Array;
  ys: Float64Array;
  /** Cumulative arc length at each sample (monotonically increasing). */
  ss: Float64Array;
  /** Interpolated scale factor at each sample. */
  scales: Float64Array;
  /** Interpolated horizontal squeeze at each sample. */
  squeezes: Float64Array;
  /** Total arc length of the path (= ss[last]). */
  length: number;
}

/** Result of samplePath for a single s value. */
export interface PathSample {
  x: number;
  y: number;
  scale: number;
  squeeze: number;
  /** Tangent angle in degrees (0 = rightward). */
  angle: number;
}

/** Per-viewport metrics derived by getMetrics. */
export interface TrailMetrics {
  path: PathData;
  /** How many cards are placed on the trail. */
  count: number;
  /** Arc-length distance between card centres. */
  spacing: number;
  /** Total looping arc length (count * spacing). */
  loopLength: number;
  /** Fade ramp length in px. */
  fadeLength: number;
  /** Card width in px for this viewport. */
  cardW: number;
  /** Card height in px for this viewport. */
  cardH: number;
  /** Drift speed in px/s for this viewport. */
  speed: number;
}

/** Card transform returned by getPose. */
export interface CardPose {
  x: number;
  y: number;
  rotate: number;
  /** Uniform scale from the path (y-axis). */
  scaleY: number;
  /** Horizontal scale = path scale × squeeze. */
  scaleX: number;
  zIndex: number;
  opacity: number;
  visible: boolean;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Always-positive modulo (handles negative a). */
export function positiveMod(a: number, b: number): number {
  return ((a % b) + b) % b;
}

/**
 * Deterministic per-card tilt in degrees, within ±max.
 * Uses a Knuth multiplicative hash so adjacent indices produce very
 * different values without any PRNG state.
 */
export function seededTilt(index: number, max: number): number {
  const h = ((index * 2654435761) >>> 0) * 1.0;
  // h is in [0, 2^32). Map to [-max, max].
  return (h / 4294967295) * 2 * max - max;
}

// ─── Centripetal Catmull-Rom spline ──────────────────────────────────────────

/** Centripetal parameterization knot increment: dist^0.5 */
function knotIncrement(ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax;
  const dy = by - ay;
  const d = Math.sqrt(dx * dx + dy * dy);
  return Math.sqrt(d); // centripetal: alpha=0.5 → d^(2*0.5)=d^1... wait: d^alpha where alpha=0.5 means (d^2)^0.5 = d. But centripetal param is dt = dist^alpha, alpha=0.5 → dt = sqrt(dist).
}

/**
 * Evaluate centripetal Catmull-Rom at parameter t ∈ [t1, t2],
 * given 4 control points P0…P3 and their knot values t0…t3.
 */
function cmrEval(
  t: number,
  p0x: number, p0y: number, t0: number,
  p1x: number, p1y: number, t1: number,
  p2x: number, p2y: number, t2: number,
  p3x: number, p3y: number, t3: number,
): [number, number] {
  // Barry-Goldman recursive algorithm
  function lerp1d(a: number, b: number, ta: number, tb: number, tc: number): number {
    if (Math.abs(tb - ta) < 1e-12) return a;
    return a + (b - a) * (tc - ta) / (tb - ta);
  }

  const a1x = lerp1d(p0x, p1x, t0, t1, t);
  const a1y = lerp1d(p0y, p1y, t0, t1, t);
  const a2x = lerp1d(p1x, p2x, t1, t2, t);
  const a2y = lerp1d(p1y, p2y, t1, t2, t);
  const a3x = lerp1d(p2x, p3x, t2, t3, t);
  const a3y = lerp1d(p2y, p3y, t2, t3, t);

  const b1x = lerp1d(a1x, a2x, t0, t2, t);
  const b1y = lerp1d(a1y, a2y, t0, t2, t);
  const b2x = lerp1d(a2x, a3x, t1, t3, t);
  const b2y = lerp1d(a2y, a3y, t1, t3, t);

  const cx = lerp1d(b1x, b2x, t1, t2, t);
  const cy = lerp1d(b1y, b2y, t1, t2, t);

  return [cx, cy];
}

const DEFAULT_SAMPLES_PER_SEGMENT = 28;

/**
 * Build a dense PathData from an array of TrailPoints.
 * Control-point fractions are converted to px using (width, height).
 */
export function buildPath(
  points: readonly TrailPoint[],
  width: number,
  height: number,
  samplesPerSegment = DEFAULT_SAMPLES_PER_SEGMENT,
): PathData {
  const w = Math.max(width, 1);
  const h = Math.max(height, 1);

  // Convert fractions to pixels
  const pxs = points.map(p => p.x * w);
  const pys = points.map(p => p.y * h);
  const scales = points.map(p => p.scale ?? 1);
  const squeezes = points.map(p => p.squeeze ?? 1);

  const n = points.length;

  // Phantom neighbours: duplicate first and last
  const allX = [pxs[0], ...pxs, pxs[n - 1]];
  const allY = [pys[0], ...pys, pys[n - 1]];
  const allScales = [scales[0], ...scales, scales[n - 1]];
  const allSqueezes = [squeezes[0], ...squeezes, squeezes[n - 1]];
  const N = allX.length; // = n + 2

  // Compute centripetal knot values
  const knots = new Float64Array(N);
  knots[0] = 0;
  for (let i = 1; i < N; i++) {
    knots[i] = knots[i - 1] + knotIncrement(allX[i - 1], allY[i - 1], allX[i], allY[i]);
  }

  // Sample the spline: segments are [1..N-3] (i.e. between the real control points)
  const numSegments = n - 1; // = N - 3
  const totalSamples = numSegments * samplesPerSegment + 1;

  const outX = new Float64Array(totalSamples);
  const outY = new Float64Array(totalSamples);
  const outSS = new Float64Array(totalSamples);
  const outScales = new Float64Array(totalSamples);
  const outSqueezes = new Float64Array(totalSamples);

  let idx = 0;
  let cumLen = 0;
  let prevX = 0;
  let prevY = 0;

  for (let seg = 0; seg < numSegments; seg++) {
    // P0..P3 in the extended array correspond to indices seg, seg+1, seg+2, seg+3
    const i0 = seg, i1 = seg + 1, i2 = seg + 2, i3 = seg + 3;
    const t0 = knots[i0], t1 = knots[i1], t2 = knots[i2], t3 = knots[i3];

    const sc1 = allScales[i1], sc2 = allScales[i2];
    const sq1 = allSqueezes[i1], sq2 = allSqueezes[i2];

    const numSteps = samplesPerSegment;
    const loopEnd = seg === numSegments - 1 ? numSteps + 1 : numSteps;

    for (let step = (seg === 0 ? 0 : 1); step < loopEnd; step++) {
      const frac = step / numSteps;
      const t = t1 + (t2 - t1) * frac;

      const [cx, cy] = cmrEval(
        t,
        allX[i0], allY[i0], t0,
        allX[i1], allY[i1], t1,
        allX[i2], allY[i2], t2,
        allX[i3], allY[i3], t3,
      );

      if (idx > 0) {
        const dx = cx - prevX;
        const dy = cy - prevY;
        cumLen += Math.sqrt(dx * dx + dy * dy);
      }

      outX[idx] = cx;
      outY[idx] = cy;
      outSS[idx] = cumLen;
      outScales[idx] = sc1 + (sc2 - sc1) * frac;
      outSqueezes[idx] = sq1 + (sq2 - sq1) * frac;

      prevX = cx;
      prevY = cy;
      idx++;
    }
  }

  const actualSamples = idx;
  return {
    xs: outX.subarray(0, actualSamples),
    ys: outY.subarray(0, actualSamples),
    ss: outSS.subarray(0, actualSamples),
    scales: outScales.subarray(0, actualSamples),
    squeezes: outSqueezes.subarray(0, actualSamples),
    length: outSS[actualSamples - 1],
  };
}

// ─── Path sampling ────────────────────────────────────────────────────────────

/** Binary-search ss for the index where ss[i] <= s < ss[i+1]. */
function bsearch(ss: Float64Array, s: number): number {
  let lo = 0;
  let hi = ss.length - 2;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (ss[mid] <= s) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

/**
 * Sample the path at arc-length s.
 * s is clamped to [0, path.length].
 * Tangent is computed via central difference ~3 samples each side.
 */
export function samplePath(path: PathData, s: number): PathSample {
  const { xs, ys, ss, scales, squeezes, length } = path;
  const sc = Math.max(s, 0);
  const sc2 = Math.min(sc, length);

  const i = bsearch(ss, sc2);
  const i1 = Math.min(i + 1, ss.length - 1);
  const span = ss[i1] - ss[i];
  const frac = span > 1e-12 ? (sc2 - ss[i]) / span : 0;

  const x = xs[i] + (xs[i1] - xs[i]) * frac;
  const y = ys[i] + (ys[i1] - ys[i]) * frac;
  const scale = scales[i] + (scales[i1] - scales[i]) * frac;
  const squeeze = squeezes[i] + (squeezes[i1] - squeezes[i]) * frac;

  // Central difference for tangent: use 3 samples on each side (~3px delta)
  const DELTA = 3;
  const iA = Math.max(0, i - DELTA);
  const iB = Math.min(ss.length - 1, i + DELTA);
  const dx = xs[iB] - xs[iA];
  const dy = ys[iB] - ys[iA];
  const angle = Math.atan2(dy, dx) * (180 / Math.PI);

  return { x, y, scale, squeeze, angle };
}

// ─── Metrics ─────────────────────────────────────────────────────────────────

/** Pick card width based on viewport width breakpoints. */
function pickCardWidth(viewportW: number): number {
  const { cardWidth } = TRAIL_TUNING;
  if (viewportW >= 1280) return cardWidth.xl;
  if (viewportW >= 1024) return cardWidth.lg;
  if (viewportW >= 640)  return cardWidth.md;
  return cardWidth.sm;
}

/**
 * Derive trail metrics for a given stage size + viewport width.
 * stageW / stageH are the hero element dimensions in px.
 * viewportW is the window width (used for desktop/mobile and breakpoints).
 */
export function getMetrics(stageW: number, stageH: number, viewportW: number): TrailMetrics {
  const { desktopMinWidth, photoRatio, framePadTop, framePadBottom,
          spacingFactor, minCards, maxCards, maxCardsMobile, fadeLengthFactor,
          speedDesktop, speedMobile } = TRAIL_TUNING;

  const safeW = Math.max(stageW, 1);
  const safeH = Math.max(stageH, 1);
  const safeVW = Math.max(viewportW, 1);

  const isDesktop = safeVW >= desktopMinWidth;
  const points = isDesktop ? TRAIL_PATHS.desktop : TRAIL_PATHS.mobile;
  const speed = isDesktop ? speedDesktop : speedMobile;

  const path = buildPath(points, safeW, safeH);

  const cardW = pickCardWidth(safeVW);
  const cardH = cardW * photoRatio + framePadTop + framePadBottom;

  const baseSpacing = cardW * spacingFactor;
  const effectiveMaxCards = safeVW < 640 ? maxCardsMobile : maxCards;

  let count = Math.ceil(path.length / baseSpacing);
  count = Math.max(minCards, Math.min(effectiveMaxCards, count));

  let spacing = baseSpacing;
  if (count === effectiveMaxCards) {
    spacing = path.length / effectiveMaxCards;
  }

  const loopLength = count * spacing;
  const fadeLength = cardW * fadeLengthFactor;

  return { path, count, spacing, loopLength, fadeLength, cardW, cardH, speed };
}

// ─── Pose ─────────────────────────────────────────────────────────────────────

/**
 * Compute the CSS transform data for card `index` at animation offset `offset` px.
 * offset advances over time; wrap with positiveMod over loopLength.
 */
export function getPose(index: number, offset: number, metrics: TrailMetrics): CardPose {
  const { path, spacing, loopLength, fadeLength, cardW, count } = metrics;
  const { rotateFollow, tiltMax } = TRAIL_TUNING;

  if (index >= count) {
    return {
      x: 0, y: 0, rotate: 0, scaleY: 1, scaleX: 1,
      zIndex: 0, opacity: 0, visible: false,
    };
  }

  const s = positiveMod(offset + index * spacing, loopLength);
  const visible = s <= path.length;

  if (!visible) {
    return {
      x: 0, y: 0, rotate: 0, scaleY: 1, scaleX: 1,
      zIndex: 0, opacity: 0, visible: false,
    };
  }

  const sample = samplePath(path, s);

  const rotate = sample.angle * rotateFollow + seededTilt(index, tiltMax);
  const scaleY = isFinite(sample.scale) ? sample.scale : 1;
  const scaleX = scaleY * (isFinite(sample.squeeze) ? sample.squeeze : 1);

  // Opacity fades in at start and out at end
  const opacity = Math.max(0, Math.min(1,
    Math.min(s, path.length - s) / Math.max(fadeLength, 1),
  ));

  const zIndex = Math.round(s);

  return {
    x: isFinite(sample.x) ? sample.x : 0,
    y: isFinite(sample.y) ? sample.y : 0,
    rotate: isFinite(rotate) ? rotate : 0,
    scaleY,
    scaleX,
    zIndex,
    opacity,
    visible: true,
  };

  // Suppress unused-variable warning: cardW is used by callers via metrics.
  void cardW;
}
