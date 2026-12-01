"use client";

/**
 * EnvelopeScene — P3 rich reveal (scene 1)
 *
 * Interaction: tap seal / anywhere / Enter / Space.
 * 1. Seal splits into two halves that move apart and fade (500 ms).
 * 2. Flap opens (700 ms, existing cinematic ease via EnvelopeReveal).
 * 3. 14 rose petals drift down (CSS only, deterministic index-based positions,
 *    removed from DOM after 5 s).
 * 4. next() is called after the flap finishes.
 *
 * Reduced motion: no petals, no seal split, immediate cross-fade to next scene.
 * navigator.vibrate(12) on touch devices only, once.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { EnvelopeReveal } from "@/components/film/EnvelopeReveal";
import { usePreloadPhotos } from "@/lib/film/usePreloadPhotos";
import { playBurstSound } from "@/lib/film/burstSound";
import en from "@/lib/messages/en.json";
import type { SceneProps } from "../types";

// ─── Petal CSS ───────────────────────────────────────────────────────────────

const PETAL_CSS = `
@keyframes petalFall {
  0%   { transform: translateY(-10%) rotate(var(--pr)) scale(0.9); opacity: 0; }
  10%  { opacity: 0.9; }
  85%  { opacity: 0.75; }
  100% { transform: translateY(110vh) rotate(calc(var(--pr) + 180deg)) scale(0.7); opacity: 0; }
}
.env-petal {
  position: absolute;
  top: -48px;
  pointer-events: none;
  will-change: transform, opacity;
  animation: petalFall var(--pd) var(--delay) linear forwards;
  z-index: 40;
}
@media (prefers-reduced-motion: reduce) {
  .env-petal { display: none !important; }
}
`;

// ─── Petal data (deterministic — no Math.random) ─────────────────────────────

const PETAL_COUNT = 14;
const PETAL_COLOURS = ["#E7A7B0", "#C47F88", "#F0C6CC", "#D4919B", "#EBB8C0"];

interface PetalData {
  left: number;
  size: number;
  duration: number;
  delay: number;
  rotate: number;
  colorIdx: number;
}

function buildPetals(): PetalData[] {
  return Array.from({ length: PETAL_COUNT }, (_, i) => ({
    left: 5 + ((i * 7 + i * 3) % 88),
    size: 18 + (i % 5) * 4,
    duration: 2800 + (i % 6) * 300,
    delay: i * 320,
    rotate: (i * 23) % 360,
    colorIdx: i % PETAL_COLOURS.length,
  }));
}

const PETALS = buildPetals();

// ─── Component ────────────────────────────────────────────────────────────────

type SealState = "sealed" | "cracking" | "opening" | "done";

export function EnvelopeScene({ gift, active, next, reducedMotion, mode }: SceneProps) {
  const t = en.storyScenes;
  const isDemo = mode === "demo";

  const [sealState, setSealState] = useState<SealState>("sealed");
  const [showPetals, setShowPetals] = useState(false);
  const [, setMouthPos] = useState<{ x: number; y: number } | null>(null);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const revealWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!active) {
      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];
    }
    return () => {
      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];
    };
  }, [active]);

  const photoUrls = useMemo(() => gift.photos.map((p) => p.src), [gift.photos]);
  const { isWaiting, waitForReady } = usePreloadPhotos(photoUrls);

  // ── handleEnvelopeOpen — declared FIRST so handleTap can reference it ──────
  // Wrapped in useCallback so it's stable; called by EnvelopeReveal's onOpen
  // AND by handleTap (reduced-motion path) via a stable ref.
  const handleEnvelopeOpen = useCallback(async () => {
    if (isDemo) {
      setSealState("done");
      return;
    }
    try {
      sessionStorage.setItem("music-enabled", "true");
    } catch {
      /* ignore */
    }
    if (gift.photos.length > 0) {
      await waitForReady();
    }
    setSealState("done");
    next();
  }, [isDemo, gift.photos.length, waitForReady, next]);

  // Stable ref so the reduced-motion path in handleTap can invoke it
  // without being listed as a dependency (avoids circular dep chain).
  const handleEnvelopeOpenRef = useRef(handleEnvelopeOpen);
  useEffect(() => {
    handleEnvelopeOpenRef.current = handleEnvelopeOpen;
  });

  const hasTriggered = useRef(false);

  const handleTap = useCallback(() => {
    if (sealState !== "sealed" || hasTriggered.current) return;
    hasTriggered.current = true;

    if (!isDemo) {
      // Haptic on touch devices only
      if (
        typeof navigator !== "undefined" &&
        "vibrate" in navigator &&
        typeof window !== "undefined" &&
        window.matchMedia("(pointer: coarse)").matches
      ) {
        navigator.vibrate(12);
      }

      // Play burst sound
      try {
        const isMusic =
          typeof window !== "undefined" &&
          sessionStorage.getItem("music-enabled") === "true";
        playBurstSound({ tone: gift.tone, isMusicPlaying: isMusic });
      } catch {
        /* ignore */
      }
    }

    if (reducedMotion) {
      // No animation — skip directly (setTimeout keeps off render path)
      setSealState("done");
      timersRef.current.push(setTimeout(() => { handleEnvelopeOpenRef.current(); }, 0));
      return;
    }

    // Seal crack (500 ms), then petals + flap
    setSealState("cracking");
    setShowPetals(true);

    // Remove petals from DOM after 5 s
    timersRef.current.push(setTimeout(() => setShowPetals(false), 5000));

    // After seal split, trigger the EnvelopeReveal open (flap opens 700 ms)
    timersRef.current.push(setTimeout(() => setSealState("opening"), 500));
  }, [sealState, reducedMotion, gift.tone, isDemo]);

  // Demo auto-play: open seal 900ms after becoming active (petals fall) without calling next()
  useEffect(() => {
    if (!isDemo || !active || reducedMotion || sealState !== "sealed") return;
    const tDemo = setTimeout(() => {
      if (hasTriggered.current) return;
      const btn = revealWrapRef.current?.querySelector<HTMLElement>('[role="button"]');
      btn?.click();
    }, 900);
    timersRef.current.push(tDemo);
    return () => {
      clearTimeout(tDemo);
    };
  }, [isDemo, active, reducedMotion, sealState]);

  // Keyboard: Enter/Space (disabled in demo mode)
  useEffect(() => {
    if (!active || isDemo) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handleTap();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, handleTap, isDemo]);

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

  // When sealState reaches "opening"
  const isCracking = sealState === "cracking";

  return (
    <div className="relative">
      <style>{PETAL_CSS}</style>

      {/* "Tap the seal" hint label (public/preview only) */}
      {sealState === "sealed" && !isDemo && (
        <div
          aria-live="polite"
          style={{
            position: "absolute",
            top: "calc(env(safe-area-inset-top, 0px) + 72px)",
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 50,
            pointerEvents: "none",
            fontFamily: "var(--font-ui), sans-serif",
            fontSize: "var(--type-ui-sm, 12px)",
            fontWeight: 600,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "var(--theme-accent-text, var(--color-accent-strong))",
            opacity: 0.72,
            whiteSpace: "nowrap",
          }}
        >
          {t.hint}
        </div>
      )}

      {/* Rose petals */}
      {active &&
        showPetals &&
        PETALS.map((p, i) => (
          <div
            key={i}
            className="env-petal"
            style={{
              left: `${p.left}vw`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              ["--pd" as string]: `${p.duration}ms`,
              ["--delay" as string]: `${p.delay}ms`,
              ["--pr" as string]: `${p.rotate}deg`,
            }}
            aria-hidden="true"
          >
            <svg viewBox="0 0 32 40" fill={PETAL_COLOURS[p.colorIdx]} xmlns="http://www.w3.org/2000/svg">
              <ellipse cx="16" cy="20" rx="12" ry="18" opacity="0.88" />
              <ellipse cx="16" cy="22" rx="7" ry="12" fill="rgba(255,255,255,0.18)" />
            </svg>
          </div>
        ))}

      {/* EnvelopeReveal with seal cracking and flap delay */}
      <div ref={revealWrapRef} style={{ height: "100%" }}>
        <EnvelopeReveal
          recipientName={gift.recipientName}
          coverPhoto={coverPhoto ?? fallback}
          coverPhotoDesktop={coverPhotoDesktop ?? coverPhoto ?? fallback}
          coverPhotoMobile={coverPhotoMobile ?? coverPhoto ?? fallback}
          onTap={handleTap}
          onOpen={handleEnvelopeOpen}
          onFlapOpened={setMouthPos}
          openDelay={reducedMotion ? 0 : 500}
          isCracking={isCracking}
        />
      </div>

      {/* Loading indicator while preloading photos */}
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
