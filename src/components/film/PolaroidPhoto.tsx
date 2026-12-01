"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

interface PolaroidPhotoProps {
  src: string;
  caption?: string;
  /** Tilt in degrees (-tiltMax to +tiltMax), seeded from photo id */
  tilt: number;
  /** If false, shows the dark sepia "developing" state first */
  developed: boolean;
  /** Last photo in the chapter is slightly larger */
  isLast?: boolean;
  /** Playful Polaroid theme: show tape strips */
  hasTapeStrips?: boolean;
  alt: string;
  /** width / height of the photo. The frame follows it. Default is 4:5. */
  aspectRatio?: number;
  /** Called when the develop animation is complete */
  onDeveloped?: () => void;
}

// The frame follows the photo, but stays between 3:5 (tall) and 3:2 (wide)
// so one very tall or very wide photo cannot break the layout.
const MIN_RATIO = 0.6;
const MAX_RATIO = 1.5;
const DEFAULT_RATIO = 0.8; // 4:5

/**
 * PolaroidPhoto
 *
 * A single photo inside a polaroid frame.
 * "Develop" effect: slides in from below, then dark sepia to full colour over 2s.
 * Plays the develop animation only once per mount (per chapter visit).
 * The photo area uses the photo's own aspect ratio, so people are not cropped.
 */
export function PolaroidPhoto({
  src,
  caption,
  tilt,
  developed,
  isLast = false,
  hasTapeStrips = false,
  alt,
  aspectRatio,
  onDeveloped,
}: PolaroidPhotoProps) {
  const [slideIn, setSlideIn] = useState(false);
  const [devProgress, setDevProgress] = useState(developed ? 1 : 0);
  const devTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);

  const DEVELOP_DURATION = 2000; // ms

  const ratio = Math.min(
    MAX_RATIO,
    Math.max(
      MIN_RATIO,
      aspectRatio && Number.isFinite(aspectRatio) && aspectRatio > 0 ? aspectRatio : DEFAULT_RATIO
    )
  );

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Slide in immediately
    const t = setTimeout(() => {
      setSlideIn(true);
      if (prefersReduced && !developed) {
        setDevProgress(1);
        onDeveloped?.();
      }
    }, 20);

    // Already developed or reduced motion: skip 2s rAF develop loop
    if (developed || prefersReduced) {
      return () => clearTimeout(t);
    }

    // Start develop animation after slide-in (500ms)
    devTimer.current = setTimeout(() => {
      const animate = (ts: number) => {
        if (startTimeRef.current === null) startTimeRef.current = ts;
        const elapsed = ts - startTimeRef.current;
        const progress = Math.min(elapsed / DEVELOP_DURATION, 1);
        // soft ease in-out
        const eased =
          progress < 0.5
            ? 2 * progress * progress
            : 1 - Math.pow(-2 * progress + 2, 2) / 2;
        setDevProgress(eased);
        if (progress < 1) {
          rafRef.current = requestAnimationFrame(animate);
        } else {
          onDeveloped?.();
        }
      };
      rafRef.current = requestAnimationFrame(animate);
    }, 500);

    return () => {
      clearTimeout(t);
      if (devTimer.current) clearTimeout(devTimer.current);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // CSS filter: interpolate from theme develop-tint to none
  const filterStr =
    devProgress < 1
      ? `var(--theme-develop-tint) opacity(${0.4 + devProgress * 0.6})`
      : "none";

  const scale = isLast ? 1.08 : 1;

  return (
    <div
      className="relative inline-flex flex-col items-center"
      style={{
        transform: `rotate(${tilt}deg) scale(${scale}) translateY(${slideIn ? 0 : 12}px)`,
        opacity: slideIn ? 1 : 0,
        transition: [
          "transform 500ms var(--ease-cinematic)",
          "opacity 500ms var(--ease-cinematic)",
        ].join(", "),
        willChange: "transform, opacity",
      }}
    >
      {/* Tape strips: Playful Polaroid theme */}
      {hasTapeStrips && (
        <>
          <span
            className="absolute -top-3 left-6 w-10 h-5 rounded-sm opacity-60 rotate-[-12deg]"
            style={{ background: "var(--theme-surface, var(--color-surface))" }}
            aria-hidden="true"
          />
          <span
            className="absolute -top-3 right-6 w-10 h-5 rounded-sm opacity-60 rotate-[10deg]"
            style={{ background: "var(--theme-surface, var(--color-surface))" }}
            aria-hidden="true"
          />
        </>
      )}

      {/* Polaroid frame */}
      <div
        className="flex flex-col"
        style={{
          background: "var(--theme-surface, var(--color-surface))",
          padding: "10px 10px 24px 10px",
          borderRadius: "4px",
          boxShadow: "var(--theme-shadow, var(--shadow-polaroid))",
          width: "min(78vw, 280px)",
        }}
      >
        {/* Photo area: follows the photo's own ratio */}
        <div
          className="relative overflow-hidden"
          style={{
            aspectRatio: String(ratio),
            borderRadius: "2px",
          }}
        >
          <Image
            src={src}
            alt={alt}
            fill
            sizes="(max-width: 480px) 78vw, 280px"
            style={{
              objectFit: "cover",
              filter: filterStr,
              transition: "filter 200ms var(--ease-default)",
            }}
            priority={false}
            loading="lazy"
          />
        </div>

        {/* Caption */}
        {caption && (
          <p
            className="mt-3 text-center leading-snug"
            style={{
              fontFamily: "var(--font-display), var(--font-display-deva), serif",
              fontSize: "var(--type-ui-sm)",
              fontStyle: "italic",
              color: "var(--color-text-light)",
              opacity: 0.75,
              minHeight: "1.2em",
            }}
          >
            {caption}
          </p>
        )}
      </div>
    </div>
  );
}