/**
 * PhotoTrail.tsx — Server component.
 * Reads public/images/trail at build time and passes photo paths to the
 * client-side PhotoTrailStage. Zero JS if the folder is empty.
 */

import fs from "fs";
import path from "path";
import { ACCEPTED_EXTENSIONS, TRAIL_IMAGE_DIR } from "@/lib/config/trail";
import { PhotoTrailStage } from "./trail/PhotoTrailStage";

function getTrailPhotos(): string[] {
  try {
    const dir = path.join(process.cwd(), "public", "images", "trail");
    const files = fs.readdirSync(dir);
    return files
      .filter((f) =>
        (ACCEPTED_EXTENSIONS as readonly string[]).includes(
          path.extname(f).toLowerCase()
        )
      )
      .sort()
      .map((f) => `${TRAIL_IMAGE_DIR}/${f}`);
  } catch {
    return [];
  }
}

const photos = getTrailPhotos();

export function PhotoTrail() {
  return (
    <div aria-hidden="true" style={{ display: "contents" }}>
      <PhotoTrailStage photos={photos} />
    </div>
  );
}

