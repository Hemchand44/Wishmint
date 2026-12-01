import fs from "node:fs";
import path from "node:path";
import { DECOR_PRESETS, type DecorPresetKey } from "../src/lib/config/decor";

const publicDir = path.resolve(process.cwd(), "public");

let hasAnyFailure = false;

const presetKeys = Object.keys(DECOR_PRESETS) as DecorPresetKey[];

for (const key of presetKeys) {
  const config = DECOR_PRESETS[key];
  const failures: string[] = [];
  const warnings: string[] = [];

  // (a) Unique IDs
  const seenIds = new Set<string>();
  for (const item of config.items) {
    if (seenIds.has(item.id)) {
      failures.push(`Duplicate item id: "${item.id}"`);
    }
    seenIds.add(item.id);
  }

  // (b) & (f) src exists under public + file size check
  for (const item of config.items) {
    if (!item.src.startsWith("/")) {
      failures.push(`Item "${item.id}" src does not start with "/": "${item.src}"`);
      continue;
    }

    const relativePath = item.src.slice(1);
    const absolutePath = path.resolve(publicDir, relativePath);

    if (!fs.existsSync(absolutePath)) {
      failures.push(`Missing image file: "${absolutePath}" for item "${item.id}"`);
    } else {
      const stats = fs.statSync(absolutePath);
      const kb = stats.size / 1024;
      if (kb > 120) {
        failures.push(`File "${item.src}" (${kb.toFixed(1)} KB) exceeds 120 KB limit`);
      } else if (kb > 40) {
        warnings.push(`File "${item.src}" (${kb.toFixed(1)} KB) exceeds 40 KB recommendation`);
      }
    }
  }

  // (c) x and y between 2 and 98
  for (const item of config.items) {
    if (item.x < 2 || item.x > 98 || item.y < 2 || item.y > 98) {
      failures.push(`Item "${item.id}" coordinates (${item.x}, ${item.y}) outside allowed range [2, 98]`);
    }
  }

  // (d) desktop count <= maxDesktop, mobile count (wMobile > 0) <= maxMobile
  const desktopCount = config.items.length;
  const mobileCount = config.items.filter((it) => it.wMobile > 0).length;

  if (desktopCount > config.maxDesktop) {
    failures.push(`Desktop item count ${desktopCount} exceeds maxDesktop ${config.maxDesktop}`);
  }
  if (mobileCount > config.maxMobile) {
    failures.push(`Mobile item count ${mobileCount} exceeds maxMobile ${config.maxMobile}`);
  }

  // (e) No item centre lies inside any keepOut rectangle
  for (const item of config.items) {
    for (const rect of config.keepOut) {
      const minX = Math.min(rect.x0, rect.x1);
      const maxX = Math.max(rect.x0, rect.x1);
      const minY = Math.min(rect.y0, rect.y1);
      const maxY = Math.max(rect.y0, rect.y1);

      if (item.x >= minX && item.x <= maxX && item.y >= minY && item.y <= maxY) {
        failures.push(
          `Preset "${key}", item "${item.id}" center (${item.x}, ${item.y}) inside keepOut [${rect.x0}, ${rect.y0}, ${rect.x1}, ${rect.y1}]`
        );
      }
    }
  }

  // (g) For kind "hang", y is at least 8
  for (const item of config.items) {
    if (item.kind === "hang" && item.y < 8) {
      failures.push(`Hang item "${item.id}" has y=${item.y} (must be at least 8)`);
    }
  }

  // Print any warnings
  for (const warn of warnings) {
    console.warn(`[WARN] ${key}: ${warn}`);
  }

  // Print one PASS or FAIL line per preset
  if (failures.length > 0) {
    hasAnyFailure = true;
    console.error(`[FAIL] ${key}: ${failures.join("; ")}`);
  } else {
    console.log(`[PASS] ${key}: ${desktopCount} items (${mobileCount} mobile, max ${config.maxDesktop}/${config.maxMobile})`);
  }
}

if (hasAnyFailure) {
  process.exit(1);
} else {
  process.exit(0);
}

