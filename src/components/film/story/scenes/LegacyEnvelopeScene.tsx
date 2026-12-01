"use client";

import { useCallback, useMemo, useState } from "react";
import { EnvelopeReveal } from "@/components/film/EnvelopeReveal";
import { usePreloadPhotos } from "@/lib/film/usePreloadPhotos";
import { playBurstSound } from "@/lib/film/burstSound";
import type { SceneProps } from "../types";

export function LegacyEnvelopeScene({ gift, next }: SceneProps) {
  const [, setMouthPos] = useState<{ x: number; y: number } | null>(null);

  const photoUrls = useMemo(
    () => gift.photos.map((p) => p.src),
    [gift.photos]
  );
  const { isWaiting, waitForReady } = usePreloadPhotos(photoUrls);

  const handleEnvelopeTap = useCallback(() => {
    const isMusic =
      typeof window !== "undefined" &&
      sessionStorage.getItem("music-enabled") === "true";
    playBurstSound({ tone: gift.tone, isMusicPlaying: isMusic });
  }, [gift.tone]);

  const handleEnvelopeOpen = useCallback(async () => {
    try {
      sessionStorage.setItem("music-enabled", "true");
    } catch {
      /* ignore */
    }
    if (gift.photos.length > 0) {
      await waitForReady();
    }
    next();
  }, [gift.photos.length, waitForReady, next]);

  const coverPhoto =
    "coverPhoto" in gift ? (gift.coverPhoto ?? undefined) : undefined;
  const coverPhotoDesktop =
    "coverPhotoDesktop" in gift
      ? (gift.coverPhotoDesktop ?? undefined)
      : undefined;
  const coverPhotoMobile =
    "coverPhotoMobile" in gift
      ? (gift.coverPhotoMobile ?? undefined)
      : undefined;

  const fallback = gift.photos[0]?.src;

  return (
    <div className="story-legacy">
      <EnvelopeReveal
        recipientName={gift.recipientName}
        coverPhoto={coverPhoto ?? fallback}
        coverPhotoDesktop={coverPhotoDesktop ?? coverPhoto ?? fallback}
        coverPhotoMobile={coverPhotoMobile ?? coverPhoto ?? fallback}
        onTap={handleEnvelopeTap}
        onOpen={handleEnvelopeOpen}
        onFlapOpened={setMouthPos}
      />
      {isWaiting && (
        <div
          className="fixed bottom-12 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full pointer-events-none"
          style={{
            background: "rgba(14, 14, 16, 0.85)",
            border: "1px solid var(--color-border)",
            backdropFilter: "blur(12px)",
          }}
        >
          <p
            className="m-0 text-center animate-pulse"
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: "var(--type-ui-sm)",
              color: "var(--color-text-dark)",
              opacity: 0.85,
              whiteSpace: "nowrap",
            }}
          >
            Gathering your memories…
          </p>
        </div>
      )}
    </div>
  );
}

