"use client";

// ============================================================
// Birthday Film — Restyled Sealed Envelope Screen (EnvelopeReveal)
// Reference look: Rich olive green landscape envelope (1.45:1),
// paper grain, 3D triangular flap, V-pocket, gold wax seal with
// embossed asterisk mark, ivory & blush floral clusters (swaying),
// uppercase eyebrow, display name line, and desktop/touch CTA.
// Container-query sized (cqw) for live previews and responsive film.
// ============================================================

import React, { useEffect, useRef, useState } from "react";
import en from "@/lib/messages/en.json";
import { WaxSeal } from "./WaxSeal";
import { FloralClusterTopLeft, FloralClusterBottomRight } from "./EnvelopeFlorals";

interface EnvelopeRevealProps {
  recipientName: string;
  coverPhoto?: string | null;
  coverPhotoDesktop?: string | null;
  coverPhotoMobile?: string | null;
  onOpen: () => void;
  onFlapOpened?: (mouthPos: { x: number; y: number }) => void;
  onTap?: () => void;
  /** Additive (P3): delay in ms before opening flap to allow seal-crack animation */
  openDelay?: number;
  /** Additive (P3): whether the wax seal is cracking into two halves */
  isCracking?: boolean;
}

const CSS = `
@keyframes envelopeBreathPulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.014);
  }
}

@keyframes ellipsisDotFade {
  0%, 100% {
    opacity: 0.2;
  }
  50% {
    opacity: 1;
  }
}

.envelope-root {
  container-type: inline-size;
}

.envelope-box-wrap {
  width: min(86cqw, 360px);
  aspect-ratio: 1.45 / 1;
  perspective: 1200px;
}

@container (min-width: 600px) {
  .envelope-box-wrap {
    width: min(80cqw, 500px);
  }
}

@media (max-height: 560px) and (orientation: landscape) {
  .envelope-box-wrap {
    width: min(52cqw, 320px);
  }
}

/* Subtle breath pulse while sealed */
.envelope-pulsing {
  animation: envelopeBreathPulse 3.4s ease-in-out infinite;
}

/* Desktop hover lift: lifts 4px with slightly deeper shadow over 300ms */
@media (hover: hover) and (pointer: fine) {
  .envelope-card:hover {
    transform: translateY(-4px);
    box-shadow: 0 28px 64px -10px rgba(168, 90, 100, 0.32), 0 10px 24px -4px rgba(168, 90, 100, 0.2) !important;
  }
  .envelope-card:hover .envelope-pulsing {
    animation-play-state: paused;
  }
}

/* 3D Flap opening */
.envelope-flap {
  transform-origin: top center;
  transform-style: preserve-3d;
  transition: transform 700ms cubic-bezier(0.22, 1, 0.36, 1);
}

.envelope-flap.is-open {
  transform: rotateX(180deg);
}

/* Ellipsis animation */
.envelope-dot {
  display: inline-block;
  animation: ellipsisDotFade 1.4s ease-in-out infinite;
}
.envelope-dot:nth-child(1) { animation-delay: 0s; }
.envelope-dot:nth-child(2) { animation-delay: 0.22s; }
.envelope-dot:nth-child(3) { animation-delay: 0.44s; }

/* Responsive CTA switching without hydration mismatch:
   Default (touch devices / fine pointer false): Show Tap, hide Click
   Desktop (hover: hover & pointer: fine): Show Click, hide Tap */
.envelope-cta-click {
  display: none;
}
.envelope-cta-tap {
  display: inline;
}

@media (hover: hover) and (pointer: fine) {
  .envelope-cta-tap {
    display: none;
  }
  .envelope-cta-click {
    display: inline;
  }
}

/* Wax seal splitting animation */
@keyframes sealCrackLeft {
  0% {
    transform: translate(-50%, -50%) rotate(0deg);
    opacity: 1;
  }
  100% {
    transform: translate(calc(-50% - 32px), -50%) rotate(-8deg);
    opacity: 0;
  }
}

@keyframes sealCrackRight {
  0% {
    transform: translate(-50%, -50%) rotate(0deg);
    opacity: 1;
  }
  100% {
    transform: translate(calc(-50% + 32px), -50%) rotate(8deg);
    opacity: 0;
  }
}

.seal-half-left {
  animation: sealCrackLeft 500ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

.seal-half-right {
  animation: sealCrackRight 500ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

/* Reduced motion overrides */
@media (prefers-reduced-motion: reduce) {
  .envelope-pulsing {
    animation: none !important;
  }
  .envelope-flap {
    transition: none !important;
  }
  .envelope-dot {
    animation: none !important;
    opacity: 0.9 !important;
  }
  .envelope-card:hover {
    transform: none !important;
  }
  .seal-half-left,
  .seal-half-right {
    animation: none !important;
    opacity: 0 !important;
  }
}
`;

export function EnvelopeReveal({
  recipientName,
  coverPhoto,
  coverPhotoDesktop,
  coverPhotoMobile,
  onOpen,
  onFlapOpened,
  onTap,
  openDelay = 0,
  isCracking = false,
}: EnvelopeRevealProps) {
  const t = en.publicFilm;
  const hasCover = Boolean(coverPhoto || coverPhotoDesktop || coverPhotoMobile);
  const [state, setState] = useState<"sealed" | "opening" | "opened">("sealed");
  const containerRef = useRef<HTMLDivElement>(null);
  const envelopeRef = useRef<HTMLDivElement>(null);

  const handleOpen = () => {
    if (state !== "sealed") return;
    onTap?.();

    const triggerFlap = () => {
      // Re-measure opening mouth coordinates for the photo burst origin
      const rect = envelopeRef.current?.getBoundingClientRect();
      const mouthPos = rect
        ? { x: rect.left + rect.width / 2, y: rect.top + rect.height * 0.45 }
        : { x: window.innerWidth / 2, y: window.innerHeight * 0.58 };

      onFlapOpened?.(mouthPos);
      setState("opening");

      // 700ms cinematic transition matching flap completion
      setTimeout(() => {
        setState("opened");
        onOpen();
      }, 700);
    };

    if (openDelay > 0) {
      setTimeout(triggerFlap, openDelay);
    } else {
      triggerFlap();
    }
  };

  // Keyboard accessibility (Enter or Space to open)
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.key === "Enter" || e.key === " ") && state === "sealed") {
        e.preventDefault();
        handleOpen();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  const isOpening = state === "opening";

  return (
    <div
      ref={containerRef}
      className="envelope-root relative flex flex-col items-center justify-center w-full min-h-dvh cursor-pointer select-none overflow-hidden"
      style={{
        background: "var(--color-bg)",
        padding: "calc(env(safe-area-inset-top, 0px) + 20px) var(--space-4, 16px) calc(env(safe-area-inset-bottom, 0px) + 24px)",
        boxSizing: "border-box",
        // Scoped envelope tokens defaulting to rich olive green paper and antique gold wax,
        // with per-theme override points (--theme-env-*)
        ["--env-paper" as string]: "var(--theme-env-paper, #464E37)",
        ["--env-paper-dark" as string]: "var(--theme-env-paper-dark, #343B25)",
        ["--env-flap" as string]: "var(--theme-env-flap, #414932)",
        ["--env-gold-1" as string]: "var(--theme-env-gold-1, #ECC86C)",
        ["--env-gold-2" as string]: "var(--theme-env-gold-2, #C59B3F)",
        ["--env-gold-3" as string]: "var(--theme-env-gold-3, #8A651B)",
      }}
      onClick={handleOpen}
      role="button"
      tabIndex={0}
      aria-label={`Open birthday film for ${recipientName}. Press Enter or tap to open.`}
      onFocus={(e) => e.currentTarget.classList.add("focused")}
    >
      <style>{CSS}</style>

      {/* Cinematic Full-bleed Background Cover Photo (Untouched) */}
      {(coverPhoto || coverPhotoDesktop || coverPhotoMobile) && (
        <div
          className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none"
          style={{
            zIndex: 0,
            opacity: isOpening ? 0.2 : 1,
            transition: "opacity 700ms var(--ease-cinematic)",
          }}
          aria-hidden="true"
        >
          <picture className="w-full h-full block">
            {coverPhotoDesktop && (
              <source media="(min-width: 768px)" srcSet={coverPhotoDesktop} />
            )}
            <img
              src={coverPhotoMobile || coverPhoto || coverPhotoDesktop || ""}
              alt=""
              className="w-full h-full object-cover"
              style={{
                filter: "brightness(0.62) saturate(1.15)",
                transform: isOpening ? "scale(1.06)" : "scale(1)",
                transition: "transform 1.2s var(--ease-cinematic), filter 700ms var(--ease-default)",
              }}
              loading="eager"
            />
          </picture>

          {/* Vignette & scrim overlay */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at center, rgba(14,14,14,0.38) 0%, rgba(10,10,10,0.78) 70%, rgba(6,6,6,0.92) 100%)",
            }}
          />
          {/* Subtle scrim behind labels */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to bottom, rgba(31,22,18,0.35) 0%, transparent 35%, transparent 65%, rgba(31,22,18,0.35) 100%)",
            }}
          />
        </div>
      )}

      {/* Main vertical content stack */}
      <div
        className="relative z-10 flex flex-col items-center justify-center w-full"
        style={{
          gap: "clamp(12px, 3cqw, 24px)",
          maxWidth: "600px",
          margin: "0 auto",
        }}
      >
        {/* Top Header: Eyebrow + Recipient Name */}
        <div
          className="flex flex-col items-center text-center w-full px-2"
          style={{
            opacity: isOpening ? 0 : 1,
            transition: "opacity 320ms var(--ease-default)",
          }}
          aria-hidden="true"
        >
          {/* Eyebrow */}
          <p
            style={{
              margin: "0 0 6px 0",
              fontFamily: "var(--font-ui), sans-serif",
              fontSize: "clamp(11px, 2.5cqw, 12px)",
              fontWeight: 600,
              letterSpacing: "0.24em",
              textTransform: "uppercase",
              color: hasCover ? "#FFF8F2" : "var(--theme-accent-text, var(--color-accent-strong))",
              textShadow: hasCover ? "0 1px 10px rgba(0, 0, 0, 0.5)" : "none",
            }}
          >
            {t.envelopeEyebrow || "A birthday film"}
          </p>

          {/* Name Line */}
          <h1
            style={{
              margin: 0,
              fontFamily: "var(--font-display), var(--font-display-deva), serif",
              fontSize: "clamp(30px, 7.8cqw, 50px)",
              fontWeight: 300,
              lineHeight: 1.16,
              color: hasCover ? "#FFF8F2" : "var(--color-text-dark)",
              textShadow: hasCover ? "0 1px 10px rgba(0, 0, 0, 0.5)" : "none",
              textWrap: "balance",
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
              maxWidth: "92cqw",
            }}
          >
            For {recipientName}
          </h1>
        </div>

        {/* Envelope Container with Overlapping Florals & Wax Seal */}
        <div
          ref={envelopeRef}
          className="envelope-box-wrap relative my-1"
          style={{
            transform: isOpening ? "scale(1.06)" : undefined,
            transition: isOpening ? "transform 700ms var(--ease-cinematic)" : undefined,
          }}
        >
          {/* Subtle pulse wrapper while sealed */}
          <div className={`w-full h-full relative ${state === "sealed" ? "envelope-pulsing" : ""}`}>
            {/* 1. Large Top-Left Floral Cluster (overlapping corner) */}
            <FloralClusterTopLeft isOpening={isOpening} />

            {/* 2. Small Bottom-Right Floral Cluster (overlapping corner) */}
            <FloralClusterBottomRight isOpening={isOpening} />

            {/* 3. The Envelope Box (DOM layers with paper grain & folds) */}
            <div
              className="envelope-card relative w-full h-full rounded-[clamp(8px,2cqw,14px)] transition-all duration-300"
              style={{
                boxShadow: "0 20px 48px -10px rgba(168, 90, 100, 0.22), 0 8px 20px -4px rgba(168, 90, 100, 0.14)",
                background: "var(--env-paper-dark, #343B25)",
              }}
            >
              {/* Back panel & dark interior depth lining */}
              <div
                className="absolute inset-0 rounded-[inherit] overflow-hidden"
                style={{ zIndex: 1, background: "var(--env-paper-dark, #343B25)" }}
              >
                {/* Dark cavity interior shadow visible when flap lifts open */}
                <div
                  className="absolute inset-0"
                  style={{
                    background: "linear-gradient(180deg, rgba(0, 0, 0, 0.62) 0%, rgba(0, 0, 0, 0.22) 55%, transparent 100%)",
                  }}
                />
                {/* Paper texture overlay on back */}
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.045'/%3E%3C/svg%3E")`,
                    mixBlendMode: "overlay",
                  }}
                />
              </div>

              {/* 3D Triangular Flap (folds down when closed, rotates 180deg up when open) */}
              <div
                className={`envelope-flap absolute top-0 left-0 right-0 w-full ${isOpening ? "is-open" : ""}`}
                style={{
                  height: "56%",
                  zIndex: isOpening ? 2 : 5,
                  clipPath: "polygon(0% 0%, 100% 0%, 50% 100%)",
                  background: "linear-gradient(180deg, var(--env-flap, #414932) 0%, var(--env-paper, #464E37) 100%)",
                  filter: "drop-shadow(0 4px 10px rgba(0, 0, 0, 0.38))",
                }}
              >
                {/* Flap paper grain */}
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.045'/%3E%3C/svg%3E")`,
                    mixBlendMode: "overlay",
                  }}
                />

                {/* Soft 1px light edge line along triangular flap edge */}
                <svg
                  viewBox="0 0 100 56"
                  preserveAspectRatio="none"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                >
                  <polyline points="0,0 50,56 100,0" fill="none" stroke="rgba(255, 255, 255, 0.16)" strokeWidth="0.8" />
                </svg>
              </div>

              {/* Front V-Pocket (Front face with bottom folds) */}
              <div
                className="absolute inset-0 rounded-[inherit] overflow-hidden pointer-events-none"
                style={{
                  zIndex: 4,
                  clipPath: "polygon(0 0, 0 100%, 100% 100%, 100% 0, 50% 52%)",
                  background: "linear-gradient(175deg, var(--env-paper, #464E37) 0%, var(--env-paper-dark, #343B25) 100%)",
                }}
              >
                {/* Paper texture overlay on front pocket */}
                <div
                  className="absolute inset-0"
                  style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.045'/%3E%3C/svg%3E")`,
                    mixBlendMode: "overlay",
                  }}
                />

                {/* Fold lines forming classic V pocket geometry */}
                <svg
                  viewBox="0 0 100 69"
                  preserveAspectRatio="none"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                >
                  {/* Left bottom fold */}
                  <line x1="0" y1="69" x2="50" y2="36" stroke="rgba(0, 0, 0, 0.35)" strokeWidth="1.2" />
                  <line x1="0" y1="68.2" x2="50" y2="35.2" stroke="rgba(255, 255, 255, 0.12)" strokeWidth="0.8" />

                  {/* Right bottom fold */}
                  <line x1="100" y1="69" x2="50" y2="36" stroke="rgba(0, 0, 0, 0.35)" strokeWidth="1.2" />
                  <line x1="100" y1="68.2" x2="50" y2="35.2" stroke="rgba(255, 255, 255, 0.12)" strokeWidth="0.8" />

                  {/* Inner V-mouth light edge */}
                  <polyline points="0,0 50,36 100,0" fill="none" stroke="rgba(255, 255, 255, 0.18)" strokeWidth="1" />
                  <polyline points="0,0.6 50,36.6 100,0.6" fill="none" stroke="rgba(0, 0, 0, 0.28)" strokeWidth="0.8" />
                </svg>

                {/* Subtle soft vignette on pocket corners */}
                <div
                  className="absolute inset-0"
                  style={{
                    boxShadow: "inset 0 0 20px rgba(0, 0, 0, 0.25)",
                  }}
                />
              </div>

              {/* Gold Wax Seal (at flap tip, ~19% envelope width) */}
              {isCracking ? (
                <>
                  {/* Left half splits and fades out */}
                  <div
                    className="seal-half-left absolute z-10 pointer-events-none"
                    style={{
                      top: "55%",
                      left: "50%",
                      width: "19%",
                      clipPath: "polygon(0 0, 52% 0, 48% 100%, 0 100%)",
                    }}
                  >
                    <WaxSeal />
                  </div>
                  {/* Right half splits and fades out */}
                  <div
                    className="seal-half-right absolute z-10 pointer-events-none"
                    style={{
                      top: "55%",
                      left: "50%",
                      width: "19%",
                      clipPath: "polygon(52% 0, 100% 0, 100% 100%, 48% 100%)",
                    }}
                  >
                    <WaxSeal />
                  </div>
                </>
              ) : (
                <div
                  className="absolute z-10 pointer-events-none"
                  style={{
                    top: "55%",
                    left: "50%",
                    width: "19%",
                    transform: "translate(-50%, -50%)",
                    opacity: isOpening ? 0 : 1,
                    transition: "opacity 320ms var(--ease-default), transform 320ms var(--ease-default)",
                  }}
                >
                  <WaxSeal />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom CTA: Serif, Semibold, Widely letter-spaced, Animated Ellipsis */}
        <div
          className="text-center relative z-10 mt-1"
          style={{
            fontFamily: "var(--font-display), var(--font-display-deva), serif",
            fontSize: "clamp(17px, 4.6cqw, 24px)",
            fontWeight: 600,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: hasCover ? "#FFF8F2" : "var(--color-text-dark)",
            textShadow: hasCover ? "0 1px 10px rgba(0, 0, 0, 0.5)" : "none",
            opacity: isOpening ? 0 : 0.95,
            transition: "opacity 300ms var(--ease-default)",
          }}
          aria-hidden="true"
        >
          {/* Desktop wording switched via CSS media query (fine pointer & hover) */}
          <span className="envelope-cta-click">{t.envelopeCtaClick || "Click to open"}</span>
          {/* Touch device wording */}
          <span className="envelope-cta-tap">{t.envelopeCtaTap || "Tap to open"}</span>
          {/* 3 sequential fading dots */}
          <span className="envelope-dot">.</span>
          <span className="envelope-dot">.</span>
          <span className="envelope-dot">.</span>
        </div>
      </div>
    </div>
  );
}
