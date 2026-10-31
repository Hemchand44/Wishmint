/**
 * check-trail.ts — Verification script for the WishMint photo trail maths.
 *
 * Usage:  npx tsx scripts/check-trail.ts
 * Prints: PASS … or FAIL … per check; one INFO line. Exit 0 iff all pass.
 */

import { TRAIL_TUNING, TRAIL_KEEP_OUT, TRAIL_PATHS } from "../src/lib/config/trail";
import {
  buildPath,
  samplePath,
  getMetrics,
  getPose,
  positiveMod,
} from "../src/components/landing/trail/geometry";

// ─── Viewport combos ─────────────────────────────────────────────────────────

const WIDTHS  = [390, 640, 768, 1024, 1280, 1440, 1920, 2560];
const HEIGHTS = [700, 900];

// ─── Helpers ─────────────────────────────────────────────────────────────────

let allPassed = true;

function pass(msg: string): void {
  console.log(`PASS  ${msg}`);
}

function fail(msg: string): void {
  console.log(`FAIL  ${msg}`);
  allPassed = false;
}

function report(ok: boolean, passMsg: string, failMsg: string): void {
  if (ok) pass(passMsg); else fail(failMsg);
}

function isFiniteNum(n: number): boolean {
  return typeof n === "number" && isFinite(n) && !isNaN(n);
}

// Self-intersection: do two line segments (p1→p2) and (p3→p4) cross?
function segmentsIntersect(
  p1x: number, p1y: number, p2x: number, p2y: number,
  p3x: number, p3y: number, p4x: number, p4y: number,
): boolean {
  const d1x = p2x - p1x, d1y = p2y - p1y;
  const d2x = p4x - p3x, d2y = p4y - p3y;
  const cross = d1x * d2y - d1y * d2x;
  if (Math.abs(cross) < 1e-10) return false; // parallel

  const dx = p3x - p1x, dy = p3y - p1y;
  const t = (dx * d2y - dy * d2x) / cross;
  const u = (dx * d1y - dy * d1x) / cross;
  // strictly interior (exclude shared endpoints)
  return t > 1e-6 && t < 1 - 1e-6 && u > 1e-6 && u < 1 - 1e-6;
}

function countSelfIntersections(stageW: number, stageH: number, viewportW: number): number {
  const path = buildPath(TRAIL_PATHS.desktop, stageW, stageH);
  const { xs, ys } = path;
  const n = xs.length;
  let count = 0;
  // Skip neighbours (share endpoints); minimum gap of 3 segments
  for (let i = 0; i < n - 1; i++) {
    for (let j = i + 3; j < n - 1; j++) {
      if (segmentsIntersect(xs[i], ys[i], xs[i+1], ys[i+1],
                             xs[j], ys[j], xs[j+1], ys[j+1])) {
        count++;
        // Merge nearby intersections: skip ahead to avoid counting the same crossing many times
        j += 2;
      }
    }
  }
  return count;
}

// ─── Run checks ──────────────────────────────────────────────────────────────

for (const W of WIDTHS) {
  for (const H of HEIGHTS) {
    const tag = `[${W}×${H}]`;
    const metrics = getMetrics(W, H, W);
    const { path, count, spacing, loopLength, fadeLength, cardW, cardH } = metrics;

    // (a) path.length > 0.8 * stageW * 2 AND finite
    {
      const minLen = 0.8 * W * 2;
      const ok = isFiniteNum(path.length) && path.length > minLen;
      report(ok,
        `(a) path.length=${path.length.toFixed(0)} > ${minLen.toFixed(0)} ${tag}`,
        `(a) path.length=${path.length.toFixed(0)} not > ${minLen.toFixed(0)} ${tag}`,
      );
    }

    // (b) first and last samples are >= 0.8*cardW OUTSIDE stage horizontally
    {
      const firstX = path.xs[0];
      const lastX  = path.xs[path.xs.length - 1];
      const margin = 0.8 * cardW;
      const firstOk = firstX <= -margin;
      const lastOk  = lastX  >= W + margin;
      report(firstOk && lastOk,
        `(b) first=${firstX.toFixed(1)} ≤ ${(-margin).toFixed(1)}, last=${lastX.toFixed(1)} ≥ ${(W+margin).toFixed(1)} ${tag}`,
        `(b) off-screen margin fail: first=${firstX.toFixed(1)}, last=${lastX.toFixed(1)}, margin=${margin.toFixed(1)} ${tag}`,
      );
    }

    // (c) no NaN in getPose for 1500 offsets × all cards
    {
      let nanFound = false;
      const step = loopLength / 1500;
      outer: for (let t = 0; t <= 1500; t++) {
        const offset = t * step;
        for (let idx = 0; idx < count; idx++) {
          const pose = getPose(idx, offset, metrics);
          if (!isFiniteNum(pose.x) || !isFiniteNum(pose.y) || !isFiniteNum(pose.rotate)) {
            nanFound = true;
            break outer;
          }
        }
      }
      report(!nanFound,
        `(c) no NaN in getPose over 1500 offsets × ${count} cards ${tag}`,
        `(c) NaN found in getPose ${tag}`,
      );
    }

    // (d) every in-stage-x sample: y - 0.6*cardH*scale >= -2 AND y + 0.6*cardH*scale <= stageH + 2
    {
      let boundsOk = true;
      let failDetail = "";
      for (let i = 0; i < path.xs.length; i++) {
        const x = path.xs[i];
        if (x < 0 || x > W) continue; // only check in-stage-x samples
        const y = path.ys[i];
        const sc = path.scales[i];
        const halfH = 0.6 * cardH * sc;
        if (y - halfH < -2 || y + halfH > H + 2) {
          boundsOk = false;
          failDetail = `i=${i} x=${x.toFixed(1)} y=${y.toFixed(1)} sc=${sc.toFixed(2)} halfH=${halfH.toFixed(1)} H=${H}`;
          break;
        }
      }
      report(boundsOk,
        `(d) card vertical bounds OK ${tag}`,
        `(d) card out of vertical bounds: ${failDetail} ${tag}`,
      );
    }

    // (e) desktop only: no path sample inside keep-out rectangles
    if (W >= TRAIL_TUNING.desktopMinWidth) {
      let keepOk = true;
      let failDetail = "";
      const zones = Object.entries(TRAIL_KEEP_OUT);
      for (let i = 0; i < path.xs.length; i++) {
        const fx = path.xs[i] / W;
        const fy = path.ys[i] / H;
        for (const [name, z] of zones) {
          if (fx >= z.x0 && fx <= z.x1 && fy >= z.y0 && fy <= z.y1) {
            keepOk = false;
            failDetail = `zone "${name}" at sample i=${i} fx=${fx.toFixed(3)} fy=${fy.toFixed(3)}`;
            break;
          }
        }
        if (!keepOk) break;
      }
      report(keepOk,
        `(e) no path sample in keep-out zones ${tag}`,
        `(e) path enters keep-out ${failDetail} ${tag}`,
      );
    }

    // (f) consecutive cards never closer than 0.35*cardW at 300 offsets
    {
      let tooClose = false;
      let failDetail = "";
      const minDist = 0.35 * cardW;
      const step = loopLength / 300;
      for (let t = 0; t <= 300 && !tooClose; t++) {
        const offset = t * step;
        for (let idx = 0; idx < count - 1 && !tooClose; idx++) {
          const s1 = positiveMod(offset + idx * spacing, loopLength);
          const s2 = positiveMod(offset + (idx + 1) * spacing, loopLength);
          if (s1 > path.length || s2 > path.length) continue;
          const a = samplePath(path, s1);
          const b = samplePath(path, s2);
          const dx = a.x - b.x, dy = a.y - b.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < minDist) {
            tooClose = true;
            failDetail = `cards ${idx}/${idx+1} dist=${dist.toFixed(1)} < ${minDist.toFixed(1)} at offset=${offset.toFixed(0)}`;
          }
        }
      }
      report(!tooClose,
        `(f) consecutive card spacing OK (min ${(0.35*cardW).toFixed(1)}px) ${tag}`,
        `(f) cards too close: ${failDetail} ${tag}`,
      );
    }
  }
}

// (g) INFO: self-intersections at 1440×900
{
  const n = countSelfIntersections(1440, 900, 1440);
  console.log(`INFO  desktop self-intersections at 1440×900: ${n} (expected 1)`);
}

process.exit(allPassed ? 0 : 1);

