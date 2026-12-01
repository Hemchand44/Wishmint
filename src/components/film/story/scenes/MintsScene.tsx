"use client";

/**
 * MintsScene — P4 Story Engine (Scene 3: "Wish mints")
 *
 * Story: A vintage confectionery tin and shallow dish with wrapped mints.
 * The recipient unwraps each mint to discover a folded memory note.
 * Collecting all available memories completes the scene.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { SceneFrame } from "../SceneFrame";
import { STORY_ASSETS } from "@/lib/config/story-assets";
import en from "@/lib/messages/en.json";
import type { SceneProps } from "../types";

// ─── Design Tokens & Constants ───────────────────────────────────────────────

const WRAPPER_COLORS = [
  { name: "rose", primary: "#E7A7B0", secondary: "#C47F88", highlight: "#F8DFE3" },
  { name: "mint", primary: "#BFE3D0", secondary: "#8EC6A4", highlight: "#E2F6EC" },
  { name: "champagne", primary: "#ECC86C", secondary: "#C8A146", highlight: "#FBF0D3" },
];

const ROTATIONS = [-12, 4, 16];

// ─── Inline CSS Keyframes ───────────────────────────────────────────────────

const MINTS_CSS = `
@keyframes mintFloat0 {
  0%, 100% { transform: translateY(0px) rotate(-12deg); }
  50%      { transform: translateY(-4px) rotate(-10deg); }
}
@keyframes mintFloat1 {
  0%, 100% { transform: translateY(0px) rotate(4deg); }
  50%      { transform: translateY(-5px) rotate(6deg); }
}
@keyframes mintFloat2 {
  0%, 100% { transform: translateY(0px) rotate(16deg); }
  50%      { transform: translateY(-4px) rotate(14deg); }
}
@keyframes wrapperUnwrapAnim {
  0%   { transform: scale(1) rotate(0deg); opacity: 1; }
  50%  { transform: scale(1.22) rotate(18deg); opacity: 0.9; }
  100% { transform: scale(0.4) rotate(-25deg); opacity: 0; }
}
@keyframes mintRollAnim {
  0%   { transform: translate(0, 0) scale(0.9) rotate(0deg); opacity: 1; }
  60%  { transform: translate(0, -50px) scale(0.95) rotate(220deg); opacity: 1; }
  100% { transform: translate(0, -95px) scale(1) rotate(360deg); opacity: 0.85; }
}
@keyframes noteCardRiseAnim {
  from { transform: translateY(32px) scale(0.96); opacity: 0; }
  to   { transform: translateY(0) scale(1); opacity: 1; }
}
@keyframes noteBackdropFadeAnim {
  from { opacity: 0; }
  to   { opacity: 1; }
}
@keyframes mintCollectedFadeIn {
  from { transform: scale(0.7); opacity: 0; }
  to   { transform: scale(1); opacity: 1; }
}
@media (prefers-reduced-motion: reduce) {
  .mint-idle-float {
    animation: none !important;
  }
  .wrapper-unwrapping {
    animation: none !important;
  }
  .mint-rolling {
    animation: none !important;
  }
  .note-card-rising {
    animation: none !important;
    transform: none !important;
  }
}
`;

// ─── Inline SVG Helpers ─────────────────────────────────────────────────────

function MintTinSvg() {
  return (
    <svg
      viewBox="0 0 160 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ width: "100%", maxWidth: 160, display: "block" }}
      aria-hidden="true"
    >
      {/* Drop shadow */}
      <rect x="14" y="14" width="132" height="72" rx="16" fill="rgba(168,90,100,0.12)" />
      {/* Outer tin body */}
      <rect
        x="12"
        y="10"
        width="136"
        height="72"
        rx="16"
        fill="var(--color-surface, #FFFDFB)"
        stroke="var(--color-line, rgba(143,70,80,0.18))"
        strokeWidth="1.5"
      />
      {/* Embossed inner rim */}
      <rect
        x="18"
        y="16"
        width="124"
        height="60"
        rx="12"
        fill="none"
        stroke="var(--color-line, rgba(143,70,80,0.14))"
        strokeWidth="1"
        strokeDasharray="4 3"
      />
      {/* Center label badge */}
      <rect
        x="38"
        y="30"
        width="84"
        height="32"
        rx="8"
        fill="var(--color-fill, rgba(168,90,100,0.06))"
        stroke="var(--color-line, rgba(143,70,80,0.2))"
        strokeWidth="1"
      />
      {/* Tiny decorative star */}
      <path
        d="M80 37 L81.5 41 L85.5 41.5 L82.5 44.2 L83.3 48 L80 46 L76.7 48 L77.5 44.2 L74.5 41.5 L78.5 41 Z"
        fill="var(--color-accent, #B76E79)"
        opacity="0.85"
      />
      {/* Tin label text */}
      <text
        x="80"
        y="55"
        textAnchor="middle"
        fill="var(--color-ink-strong, #1F1612)"
        fontSize="7.5"
        fontFamily="var(--font-ui), sans-serif"
        fontWeight="600"
        letterSpacing="1.8"
      >
        WISH MINTS
      </text>
    </svg>
  );
}

function WrappedMintSvg({
  color,
}: {
  color: (typeof WRAPPER_COLORS)[number];
}) {
  return (
    <svg
      viewBox="0 0 68 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ width: "100%", maxWidth: 68, height: "auto", display: "block" }}
      aria-hidden="true"
    >
      {/* Left twist end */}
      <path
        d="M22 22 L6 13 C8.5 22 8.5 22 6 31 Z"
        fill={color.primary}
        stroke={color.secondary}
        strokeWidth="0.8"
      />
      <path d="M22 22 L9 22" stroke={color.secondary} strokeWidth="0.7" opacity="0.6" />

      {/* Right twist end */}
      <path
        d="M46 22 L62 13 C59.5 22 59.5 22 62 31 Z"
        fill={color.primary}
        stroke={color.secondary}
        strokeWidth="0.8"
      />
      <path d="M46 22 L59 22" stroke={color.secondary} strokeWidth="0.7" opacity="0.6" />

      {/* Main round mint body */}
      <circle
        cx="34"
        cy="22"
        r="14"
        fill={color.primary}
        stroke={color.secondary}
        strokeWidth="1.2"
      />

      {/* Satin highlight */}
      <ellipse
        cx="31"
        cy="17"
        rx="8"
        ry="4"
        fill={color.highlight}
        opacity="0.7"
        transform="rotate(-15 31 17)"
      />

      {/* Wrapper folds */}
      <path
        d="M23 16 Q34 22 45 16"
        fill="none"
        stroke={color.highlight}
        strokeWidth="0.9"
        opacity="0.6"
      />
      <path
        d="M23 28 Q34 22 45 28"
        fill="none"
        stroke={color.secondary}
        strokeWidth="0.9"
        opacity="0.45"
      />
    </svg>
  );
}

function UnwrappedMintSvg({
  color,
  size = 28,
}: {
  color: (typeof WRAPPER_COLORS)[number];
  size?: number;
}) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ width: size, height: size, display: "block" }}
      aria-hidden="true"
    >
      {/* Subtle drop shadow */}
      <circle cx="14" cy="15" r="11" fill="rgba(168,90,100,0.1)" />
      {/* Solid mint body */}
      <circle
        cx="14"
        cy="14"
        r="11"
        fill="var(--color-surface, #FFFDFB)"
        stroke={color.secondary}
        strokeWidth="1.2"
      />
      {/* Inner embossed ring */}
      <circle
        cx="14"
        cy="14"
        r="8"
        fill="none"
        stroke={color.primary}
        strokeWidth="0.8"
        opacity="0.5"
      />
      {/* Embossed center swirl/cross */}
      <path
        d="M14 11 L14.7 13.2 L17 14 L14.7 14.8 L14 17 L13.3 14.8 L11 14 L13.3 13.2 Z"
        fill={color.secondary}
        opacity="0.8"
      />
      {/* Soft shine */}
      <ellipse
        cx="11"
        cy="11"
        rx="3.5"
        ry="1.8"
        fill="#FFFFFF"
        opacity="0.8"
        transform="rotate(-30 11 11)"
      />
    </svg>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────

export function MintsScene({
  gift,
  active,
  markDone,
  reducedMotion,
  mode,
}: SceneProps) {
  const t = en.storyScenes;
  const isDemo = mode === "demo";

  // Extract non-empty trimmed memories
  const rawMemories = Array.isArray(gift.memories) ? gift.memories : [];
  const memories = rawMemories
    .map((m) => (typeof m === "string" ? m.trim() : ""))
    .filter((m) => m.length > 0);

  const memoryLabels = [
    t.memoryLabel1,
    t.memoryLabel2,
    t.memoryLabel3,
  ];

  // State
  const [collected, setCollected] = useState<Set<number>>(() => new Set());
  const [animatingIndex, setAnimatingIndex] = useState<number | null>(null);
  const [animatingPhase, setAnimatingPhase] = useState<"unwrap" | "roll" | null>(null);
  const [activeNoteIndex, setActiveNoteIndex] = useState<number | null>(null);

  // Focus and timer management
  const triggerButtonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const keepItBtnRef = useRef<HTMLButtonElement | null>(null);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const demoTriggeredRef = useRef(false);

  // Clear timers when inactive or on unmount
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

  // Handle Note Dismissal
  const handleDismiss = useCallback(() => {
    const prevIndex = activeNoteIndex;
    setActiveNoteIndex(null);

    // Restore focus to the mint button that opened it (skip in demo mode)
    if (prevIndex !== null && !isDemo) {
      setTimeout(() => {
        triggerButtonRefs.current[prevIndex]?.focus();
      }, 50);
    }
  }, [activeNoteIndex, isDemo]);

  // Focus trapping and Escape key inside open note (disabled in demo mode)
  useEffect(() => {
    if (activeNoteIndex === null || isDemo) return;

    // Shift focus to "Keep it" button upon opening
    keepItBtnRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleDismiss();
        return;
      }
      if (e.key === "Tab") {
        // Trap focus on the dismiss button
        e.preventDefault();
        keepItBtnRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeNoteIndex, handleDismiss, isDemo]);

  // Demo auto-play: unwrap first mint 900ms after becoming active and keep note visible
  useEffect(() => {
    if (!isDemo || !active || reducedMotion || memories.length === 0) return;
    if (demoTriggeredRef.current) return;

    const demoStartTimer = setTimeout(() => {
      if (demoTriggeredRef.current) return;
      demoTriggeredRef.current = true;
      setAnimatingIndex(0);
      setAnimatingPhase("unwrap");

      const tRoll = setTimeout(() => {
        setAnimatingPhase("roll");

        const tNote = setTimeout(() => {
          setCollected((prev) => {
            const next = new Set(prev);
            next.add(0);
            return next;
          });
          setAnimatingIndex(null);
          setAnimatingPhase(null);
          setActiveNoteIndex(0);
        }, 400);
        timersRef.current.push(tNote);
      }, 500);
      timersRef.current.push(tRoll);
    }, 900);

    timersRef.current.push(demoStartTimer);
    return () => {
      clearTimeout(demoStartTimer);
    };
  }, [isDemo, active, reducedMotion, memories.length]);

  // Handle mint tap/click
  const handleMintClick = (index: number) => {
    // Avoid double-clicks or duplicate collection / opening while modal/animation active
    if (
      animatingIndex !== null ||
      activeNoteIndex !== null ||
      collected.has(index)
    ) {
      return;
    }

    if (reducedMotion) {
      // Instant reveal under reduced motion
      const nextCollected = new Set(collected);
      nextCollected.add(index);
      setCollected(nextCollected);
      setActiveNoteIndex(index);

      if (nextCollected.size === memories.length) {
        markDone();
      }
      return;
    }

    // Step 1: Unwrap wrapper (500ms)
    setAnimatingIndex(index);
    setAnimatingPhase("unwrap");

    const timer1 = setTimeout(() => {
      // Step 2: Roll unwrapped mint towards the tin (400ms)
      setAnimatingPhase("roll");

      const timer2 = setTimeout(() => {
        // Step 3: Complete animation and show note card
        const nextCollected = new Set(collected);
        nextCollected.add(index);
        setCollected(nextCollected);
        setAnimatingIndex(null);
        setAnimatingPhase(null);
        setActiveNoteIndex(index);

        if (nextCollected.size === memories.length) {
          markDone();
        }
      }, 400);

      timersRef.current.push(timer2);
    }, 500);

    timersRef.current.push(timer1);
  };

  const totalMemories = memories.length;
  const isAllCollected = totalMemories > 0 && collected.size === totalMemories;

  const counterText = t.mintsCounter
    .replace("{collected}", String(collected.size))
    .replace("{total}", String(totalMemories));

  // Determine tin asset or fallback
  const tinAsset =
    typeof STORY_ASSETS.tin === "string" ? STORY_ASSETS.tin : null;

  return (
    <SceneFrame kicker={t.mintsKicker} title={t.mintsTitle}>
      <style>{MINTS_CSS}</style>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          width: "100%",
          maxWidth: 480,
          margin: "0 auto",
          padding: "0 var(--space-4, 16px)",
          boxSizing: "border-box",
          position: "relative",
        }}
      >
        {/* Top: The Mint Tin */}
        <div
          style={{
            width: tinAsset
              ? "clamp(168px, 50cqw, 224px)"
              : "clamp(130px, 34cqw, 160px)",
            display: "flex",
            justifyContent: "center",
            filter: "drop-shadow(var(--shadow-card))",
          }}
        >
          {tinAsset ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={tinAsset}
              alt="Wish mints tin"
              loading="lazy"
              sizes="(max-width: 640px) 50vw, 224px"
              style={{ width: "100%", height: "auto", display: "block" }}
            />
          ) : (
            <MintTinSvg />
          )}
        </div>

        {/* Row of collected mints underneath the tin */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 12,
            minHeight: 32,
            margin: "12px 0 16px",
          }}
          aria-label="Collected mints"
        >
          {Array.from(collected)
            .sort((a, b) => a - b)
            .map((idx) => {
              const color = WRAPPER_COLORS[idx % WRAPPER_COLORS.length];
              return (
                <div
                  key={idx}
                  style={{
                    animation: !reducedMotion
                      ? "mintCollectedFadeIn 300ms ease-out"
                      : undefined,
                  }}
                  title={memoryLabels[idx] ?? `Memory ${idx + 1}`}
                >
                  <UnwrappedMintSvg color={color} size={24} />
                </div>
              );
            })}
        </div>

        {/* Shallow Dish with Wrapped Mints */}
        <div
          style={{
            position: "relative",
            width: "clamp(240px, 78cqw, 320px)",
            minHeight: 90,
            borderRadius: "50%",
            background:
              "radial-gradient(ellipse at center, var(--color-surface, #FFFDFB) 42%, rgba(243,234,228,0.75) 85%, var(--color-line, rgba(143,70,80,0.18)) 100%)",
            border: "1.5px solid var(--color-line, rgba(143,70,80,0.22))",
            boxShadow:
              "0 12px 32px -8px rgba(168,90,100,0.16), inset 0 2px 8px rgba(255,255,255,0.85), inset 0 -4px 10px rgba(168,90,100,0.06)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "10px 20px",
            gap: "clamp(12px, 3.5cqw, 20px)",
            boxSizing: "border-box",
            margin: "8px 0 24px",
          }}
        >
          {memories.map((_, i) => {
            const isCollected = collected.has(i);
            const isAnimating = animatingIndex === i;
            const color = WRAPPER_COLORS[i % WRAPPER_COLORS.length];
            const baseRot = ROTATIONS[i % ROTATIONS.length];

            // Custom mint asset if defined
            const mintAsset =
              Array.isArray(STORY_ASSETS.mints) &&
                typeof STORY_ASSETS.mints[i] === "string"
                ? STORY_ASSETS.mints[i]
                : null;

            return (
              <button
                key={i}
                ref={(el) => {
                  triggerButtonRefs.current[i] = el;
                }}
                type="button"
                onClick={() => handleMintClick(i)}
                aria-label={`${memoryLabels[i] ?? `Memory ${i + 1}`} (${isCollected ? "collected" : "unopened"
                  })`}
                aria-disabled={isCollected}
                style={{
                  minWidth: 44,
                  minHeight: 44,
                  padding: 4,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "transparent",
                  border: "none",
                  cursor: isCollected ? "default" : "pointer",
                  position: "relative",
                  outline: "none",
                  touchAction: "manipulation",
                  transition: "opacity 300ms ease",
                  opacity: isCollected ? 0.75 : 1,
                }}
              >
                {/* Visual item container */}
                <div
                  className={
                    !reducedMotion && !isCollected && !isAnimating
                      ? "mint-idle-float"
                      : undefined
                  }
                  style={{
                    position: "relative",
                    width: 58,
                    height: 38,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transform: `rotate(${baseRot}deg)`,
                    animationName:
                      !reducedMotion && !isCollected && !isAnimating
                        ? `mintFloat${i % 3}`
                        : "none",
                    animationDuration: "3.2s",
                    animationTimingFunction: "ease-in-out",
                    animationIterationCount: "infinite",
                    animationPlayState: active ? "running" : "paused",
                  }}
                >
                  {isCollected ? (
                    // Collected state: Unwrapped mint lozenge
                    <UnwrappedMintSvg color={color} size={28} />
                  ) : isAnimating ? (
                    animatingPhase === "unwrap" ? (
                      // Unwrapping animation
                      <div
                        className={
                          !reducedMotion ? "wrapper-unwrapping" : undefined
                        }
                        style={{
                          animation: !reducedMotion
                            ? "wrapperUnwrapAnim 500ms var(--ease-cinematic) forwards"
                            : undefined,
                        }}
                      >
                        {mintAsset ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={mintAsset}
                            alt=""
                            style={{ width: 56, height: "auto" }}
                          />
                        ) : (
                          <WrappedMintSvg color={color} />
                        )}
                      </div>
                    ) : (
                      // Rolling to tin animation
                      <div
                        className={!reducedMotion ? "mint-rolling" : undefined}
                        style={{
                          animation: !reducedMotion
                            ? "mintRollAnim 400ms var(--ease-cinematic) forwards"
                            : undefined,
                        }}
                      >
                        <UnwrappedMintSvg color={color} size={28} />
                      </div>
                    )
                  ) : (
                    // Default unopened wrapped mint
                    mintAsset ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={mintAsset}
                        alt=""
                        style={{ width: 56, height: "auto" }}
                      />
                    ) : (
                      <WrappedMintSvg color={color} />
                    )
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Counter and Completion Line */}
        <div style={{ textAlign: "center", minHeight: 48 }}>
          <p
            style={{
              margin: "0 0 6px",
              fontFamily: "var(--font-ui)",
              fontSize: "var(--type-ui-sm, 0.8125rem)",
              color: "var(--color-muted)",
              letterSpacing: "0.04em",
            }}
          >
            {counterText}
          </p>

          {isAllCollected && (
            <p
              style={{
                margin: 0,
                fontFamily: "var(--font-ui)",
                fontSize: "var(--type-ui-md, 0.9375rem)",
                fontWeight: 600,
                color: "var(--color-accent-strong)",
                animation: !reducedMotion
                  ? "mintCollectedFadeIn 400ms ease-out"
                  : undefined,
              }}
            >
              {t.mintsComplete}
            </p>
          )}
        </div>
      </div>

      {/* Note Card Modal Overlay */}
      {activeNoteIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="wish-mint-kicker"
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(14, 14, 16, 0.3)",
            backdropFilter: "blur(5px)",
            WebkitBackdropFilter: "blur(5px)",
            zIndex: 60,
            padding: "var(--space-4, 16px)",
            boxSizing: "border-box",
            animation: !reducedMotion
              ? "noteBackdropFadeAnim 250ms ease-out"
              : undefined,
          }}
          onClick={(e) => {
            // Dismiss when backdrop is clicked
            if (e.target === e.currentTarget) handleDismiss();
          }}
        >
          <div
            className={!reducedMotion ? "note-card-rising" : undefined}
            style={{
              position: "relative",
              width: "100%",
              maxWidth: 380,
              background: "var(--color-surface)",
              border: "1px solid var(--color-line)",
              borderRadius: "24px",
              boxShadow: "var(--shadow-card)",
              padding: "32px 28px 24px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
              boxSizing: "border-box",
              animation: !reducedMotion
                ? "noteCardRiseAnim 400ms var(--ease-cinematic) forwards"
                : undefined,
            }}
          >
            {/* Note Kicker (Memory Label) */}
            <p
              id="wish-mint-kicker"
              style={{
                margin: "0 0 16px",
                fontFamily: "var(--font-ui)",
                fontSize: "0.75rem",
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.18em",
                color: "var(--color-accent-strong)",
              }}
            >
              {memoryLabels[activeNoteIndex] ?? t.mintsKicker}
            </p>

            {/* Note Text */}
            <p
              lang={gift.lang}
              style={{
                margin: "0 0 28px",
                fontFamily: "var(--font-heading)",
                fontStyle: "italic",
                fontSize: "1.25rem",
                lineHeight: 1.6,
                color: "var(--color-ink-strong)",
                textWrap: "pretty",
              }}
            >
              &ldquo;{memories[activeNoteIndex]}&rdquo;
            </p>

            {/* "Keep it" button */}
            <button
              ref={keepItBtnRef}
              type="button"
              onClick={handleDismiss}
              style={{
                minHeight: 44,
                minWidth: 120,
                padding: "10px 28px",
                borderRadius: 999,
                background: "var(--theme-accent, var(--color-accent))",
                color: "var(--color-bg)",
                fontFamily: "var(--font-ui)",
                fontSize: "var(--type-ui-md, 1rem)",
                fontWeight: 600,
                letterSpacing: "0.04em",
                border: "none",
                cursor: "pointer",
                boxShadow: "var(--shadow-soft)",
              }}
            >
              {t.mintsDismiss}
            </button>
          </div>
        </div>
      )}
    </SceneFrame>
  );
}
