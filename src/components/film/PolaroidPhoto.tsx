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
  /** Called when the develop animation is complete */
  onDeveloped?: () => void;
}

/**
 * PolaroidPhoto
 *
 * A single photo inside a polaroid frame.
 * "Develop" effect: slides in from below, then dark sepia → full colour over 2s.
 * Plays the develop animation only once per mount (per chapter visit).
 * prefers-reduced-motion: shows already-developed, simple fade.
 */
export function PolaroidPhoto({
  src,
  caption,
  tilt,
  developed,
  isLast = false,
  hasTapeStrips = false,
  alt,
  onDeveloped,
}: PolaroidPhotoProps) {
  const [slideIn, setSlideIn] = useState(false);
  const [devProgress, setDevProgress] = useState(developed ? 1 : 0);
  const devTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const onDevelopedRef = useRef(onDeveloped);
  useEffect(() => {
    onDevelopedRef.current = onDeveloped;
  });

  const DEVELOP_DURATION = 2000; // ms

  useEffect(() => {
    // Slide in immediately
    const t = setTimeout(() => setSlideIn(true), 20);

    if (developed) {
      return () => clearTimeout(t);
    }

    // Start develop animation after slide-in (500ms)
    devTimer.current = setTimeout(() => {
      const animate = (ts: number) => {
        if (startTimeRef.current === null) startTimeRef.current = ts;
        const elapsed = ts - startTimeRef.current;
        const progress = Math.min(elapsed / DEVELOP_DURATION, 1);
        // soft ease: cubic-bezier(0.25, 0.1, 0.25, 1) approximation
        const eased = progress < 0.5
          ? 2 * progress * progress
          : 1 - Math.pow(-2 * progress + 2, 2) / 2;
        setDevProgress(eased);
        if (progress < 1) {
          rafRef.current = requestAnimationFrame(animate);
        } else {
          onDevelopedRef.current?.();
        }
      };
      rafRef.current = requestAnimationFrame(animate);
    }, 500);

    return () => {
      clearTimeout(t);
      if (devTimer.current) clearTimeout(devTimer.current);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [developed]);

  // CSS filter: interpolate from theme develop-tint to none
  const isDeveloped = developed || devProgress >= 1;
  const filterStr = !isDeveloped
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
      {/* Tape strips — Playful Polaroid theme */}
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
        {/* Photo area — fixed 4:5 ratio */}
        <div
          className="relative overflow-hidden"
          style={{
            aspectRatio: "4 / 5",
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
