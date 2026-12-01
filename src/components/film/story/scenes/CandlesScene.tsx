"use client";

/**
 * CandlesScene — P7 Story Engine (Scene 7: "Make a wish")
 *
 * Story: The room dims (dusk backdrop). A birthday cake with 5 glowing candles appears.
 * The recipient makes a wish and blows out the candles using:
 *  - Method A: Microphone breath puff detection (local AnalyserNode, 80-350Hz, 700ms cumulative)
 *  - Method B: Press and hold for 1.5s (touch/mouse/Space) with circular progress ring
 *  - Method C: Simple "Blow out" tap
 *  - Individual candle tapping
 *
 * Extinguishing all 5 candles cross-fades the backdrop to blush, displays "Wish made.",
 * triggers haptic feedback, and marks the scene done.
 */

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { SceneFrame } from "../SceneFrame";
import { STORY_ASSETS } from "@/lib/config/story-assets";
import en from "@/lib/messages/en.json";
import type { SceneProps } from "../types";

// Coordinates (in 720×658 image space) of the 6 gold candle tips in Birthday-Cake.webp
const PHOTO_CAKE_CANDLES = [
  { cx: 250, stickY: 89 },
  { cx: 296, stickY: 77 },
  { cx: 331, stickY: 105 },
  { cx: 362, stickY: 65 },
  { cx: 420, stickY: 88 },
  { cx: 471, stickY: 90 },
];

// ─── Microphone Detection Constants ──────────────────────────────────────────

// Frequency bins 1–8 with fftSize 256 (sample rate ~44.1k/48k gives ~80Hz to ~350Hz)
const BLOW_BIN_START = 1;
const BLOW_BIN_END = 8;
// Audio level threshold in the low-frequency range
const BLOW_ENERGY_THRESHOLD = 42;
// Total cumulative duration (ms) of qualifying breath energy required to extinguish all 5 candles
const BLOW_TARGET_MS = 700;

// ─── CSS Keyframes for Flames, Flicker, and Smoke ───────────────────────────

const CANDLES_CSS = `
@keyframes flameFlicker0 {
  0%, 100% { transform: scale(1) skewX(0deg); opacity: 0.95; }
  50%      { transform: scale(1.08, 0.94) skewX(-2deg); opacity: 1; }
}
@keyframes flameFlicker1 {
  0%, 100% { transform: scale(0.96, 1.04) skewX(1deg); opacity: 0.92; }
  50%      { transform: scale(1.05, 0.97) skewX(-1.5deg); opacity: 1; }
}
@keyframes flameFlicker2 {
  0%, 100% { transform: scale(1.02, 0.98) skewX(-1deg); opacity: 1; }
  50%      { transform: scale(0.95, 1.05) skewX(2deg); opacity: 0.93; }
}
@keyframes flameFlicker3 {
  0%, 100% { transform: scale(1) skewX(1.5deg); opacity: 0.94; }
  50%      { transform: scale(1.06, 0.95) skewX(-1deg); opacity: 1; }
}
@keyframes flameFlicker4 {
  0%, 100% { transform: scale(0.98, 1.02) skewX(-2deg); opacity: 0.96; }
  50%      { transform: scale(1.04, 0.96) skewX(1deg); opacity: 1; }
}

@keyframes smokeRise {
  0%   { transform: translateY(0) scale(0.6); opacity: 0.8; }
  50%  { transform: translateY(-16px) translateX(4px) scale(1.2); opacity: 0.5; }
  100% { transform: translateY(-32px) translateX(-3px) scale(1.8); opacity: 0; }
}

.candle-smoke-wisp {
  animation: smokeRise 1.6s cubic-bezier(0.2, 0.8, 0.4, 1) forwards;
}

@media (prefers-reduced-motion: reduce) {
  .candle-flame-flicker {
    animation: none !important;
  }
  .candle-smoke-wisp {
    animation: none !important;
    display: none !important;
  }
}
`;

// ─── Inline Cake SVG Fallback ────────────────────────────────────────────────

function CakeSvg({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 42 280 138"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ width: "100%", height: "auto", display: "block" }}
      aria-hidden="true"
    >
      {/* Plate Drop Shadow */}
      <ellipse cx="140" cy="172" rx="124" ry="7" fill="rgba(0, 0, 0, 0.35)" />

      {/* Ceramic Cake Stand / Plate */}
      <ellipse cx="140" cy="168" rx="126" ry="8" fill="#FFFDFB" stroke="rgba(143,70,80,0.2)" strokeWidth="1.5" />

      {/* ── Tier 1 (Bottom Tier) ── */}
      {/* Bottom Tier Base */}
      <rect x="42" y="106" width="196" height="58" rx="6" fill="#FDF7F2" stroke="rgba(143,70,80,0.18)" strokeWidth="1" />
      {/* Bottom Tier Top Surface */}
      <ellipse cx="140" cy="106" rx="98" ry="12" fill="#FFFDFB" stroke="rgba(143,70,80,0.18)" strokeWidth="1" />
      {/* Rose Drips on Bottom Tier */}
      <path
        d="M 42 106 Q 54 122 66 106 Q 80 126 94 106 Q 108 120 122 106 Q 138 128 154 106 Q 170 122 186 106 Q 200 125 214 106 Q 226 120 238 106"
        fill="none"
        stroke="#B76E79"
        strokeWidth="4"
        strokeLinecap="round"
      />

      {/* ── Tier 2 (Top Tier) ── */}
      {/* Top Tier Base */}
      <rect x="74" y="58" width="132" height="50" rx="5" fill="#FDF7F2" stroke="rgba(143,70,80,0.18)" strokeWidth="1" />
      {/* Top Tier Top Surface */}
      <ellipse cx="140" cy="58" rx="66" ry="10" fill="#FFFDFB" stroke="rgba(143,70,80,0.18)" strokeWidth="1" />
      {/* Rose Drips on Top Tier */}
      <path
        d="M 74 58 Q 85 72 96 58 Q 110 75 124 58 Q 138 72 152 58 Q 168 76 184 58 Q 196 70 206 58"
        fill="none"
        stroke="#B76E79"
        strokeWidth="3.5"
        strokeLinecap="round"
      />

      {/* Decorative Sugar Roses on Tier 1 Edge */}
      <circle cx="56" cy="110" r="5.5" fill="#B76E79" opacity="0.9" />
      <circle cx="56" cy="110" r="3" fill="#E8A7B0" />
      <circle cx="224" cy="110" r="5.5" fill="#B76E79" opacity="0.9" />
      <circle cx="224" cy="110" r="3" fill="#E8A7B0" />

      {/* Decorative Sugar Roses on Tier 2 Top */}
      <circle cx="88" cy="60" r="4.5" fill="#B76E79" opacity="0.9" />
      <circle cx="88" cy="60" r="2.2" fill="#E8A7B0" />
      <circle cx="192" cy="60" r="4.5" fill="#B76E79" opacity="0.9" />
      <circle cx="192" cy="60" r="2.2" fill="#E8A7B0" />
    </svg>
  );
}

// ─── Main CandlesScene Component ─────────────────────────────────────────────

export function CandlesScene({
  active,
  mode,
  markDone,
  reducedMotion,
}: SceneProps) {
  const t = en.storyScenes;
  const isDemo = mode === "demo";
  const isPreview = mode === "preview" || isDemo;
  const maskId = useId();
  const cakeAsset =
    typeof STORY_ASSETS.cake === "string" ? STORY_ASSETS.cake : null;
  const candleCount = cakeAsset ? PHOTO_CAKE_CANDLES.length : 5;

  // Candles state: true = extinguished, false = lit
  const [extinguished, setExtinguished] = useState<boolean[]>(() =>
    Array.from({ length: candleCount }, () => false)
  );

  // Audio / Mic detection state
  const [micActive, setMicActive] = useState(false);
  const [micError, setMicError] = useState(false);
  const [flameLean, setFlameLean] = useState(0);

  // Hold button progress state (0 to 1)
  const [holdProgress, setHoldProgress] = useState(0);

  // References for cleanup
  const audioCtxRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const blowAccumulatorRef = useRef(0);
  const lastSampleTimeRef = useRef<number | null>(null);

  const holdIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const holdStartTimeRef = useRef<number | null>(null);
  const hasTriggeredDoneRef = useRef(false);

  // Extinguish all candles helper
  const extinguishAll = useCallback(() => {
    setExtinguished(Array.from({ length: candleCount }, () => true));
  }, [candleCount]);

  // Extinguish a single candle by index
  const extinguishCandle = useCallback((index: number) => {
    setExtinguished((prev) => {
      if (prev[index]) return prev;
      const next = [...prev];
      next[index] = true;
      return next;
    });
  }, []);

  // Stop audio hardware (media tracks, AudioContext, rAF loop)
  const stopAudioHardware = useCallback(() => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
      audioCtxRef.current.close().catch(() => { });
      audioCtxRef.current = null;
    }
    analyserRef.current = null;
    blowAccumulatorRef.current = 0;
    lastSampleTimeRef.current = null;
  }, []);

  // Cleanup on unmount or when scene becomes inactive
  useEffect(() => {
    if (!active) {
      stopAudioHardware();
    }
    return () => {
      stopAudioHardware();
      if (holdIntervalRef.current) clearInterval(holdIntervalRef.current);
    };
  }, [active, stopAudioHardware]);

  // Check completion sequence when all 5 candles are extinguished
  const allExtinguished = extinguished.every(Boolean);

  useEffect(() => {
    if (allExtinguished && !hasTriggeredDoneRef.current) {
      hasTriggeredDoneRef.current = true;
      stopAudioHardware();

      // Step 6.3: Cross-fade backdrop from dusk to blush
      window.dispatchEvent(
        new CustomEvent("wishmint:backdrop-change", { detail: "blush" })
      );

      // Step 6.7: Haptic feedback
      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        try {
          navigator.vibrate([15, 40, 15]);
        } catch {
          /* ignore */
        }
      }

      // Step 6.5: Mark scene done (triggers pulsing next button in dock)
      markDone();
    }
  }, [allExtinguished, stopAudioHardware, markDone]);

  // ── METHOD A: Microphone Breath Detection ─────────────────────────────────

  const handleStartMic = async () => {
    if (isPreview || micActive || allExtinguished) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.2;
      analyserRef.current = analyser;

      const source = ctx.createMediaStreamSource(stream);
      source.connect(analyser);

      setMicActive(true);
      setMicError(false);
      lastSampleTimeRef.current = performance.now();

      // Audio analysis loop
      const analyze = (now: number) => {
        if (!analyserRef.current) return;

        const delta = lastSampleTimeRef.current ? now - lastSampleTimeRef.current : 16;
        lastSampleTimeRef.current = now;

        const data = new Uint8Array(analyserRef.current.frequencyBinCount);
        analyserRef.current.getByteFrequencyData(data);

        // Low-frequency breath energy analysis (bins 1 to 8: ~80Hz to ~350Hz)
        let lowEnergySum = 0;
        let count = 0;
        for (let i = BLOW_BIN_START; i <= BLOW_BIN_END && i < data.length; i++) {
          lowEnergySum += data[i];
          count++;
        }
        const avgEnergy = count > 0 ? lowEnergySum / count : 0;

        // Visual flame lean response
        if (avgEnergy > 16) {
          const lean = Math.min(22, (avgEnergy - 16) * 0.55);
          setFlameLean(lean);
        } else {
          setFlameLean(0);
        }

        // Accumulate qualifying breath puff duration
        if (avgEnergy >= BLOW_ENERGY_THRESHOLD) {
          blowAccumulatorRef.current += delta;

          // Extinguish candles progressively
          const thresholdPerCandle = BLOW_TARGET_MS / candleCount;
          const candlesToExtinguish = Math.min(
            candleCount,
            Math.floor(blowAccumulatorRef.current / thresholdPerCandle)
          );

          if (candlesToExtinguish > 0) {
            setExtinguished((prev) => {
              const next = [...prev];
              for (let i = 0; i < candlesToExtinguish; i++) {
                next[i] = true;
              }
              return next;
            });
          }

          if (blowAccumulatorRef.current >= BLOW_TARGET_MS) {
            extinguishAll();
            return;
          }
        }

        animFrameRef.current = requestAnimationFrame(analyze);
      };

      animFrameRef.current = requestAnimationFrame(analyze);
    } catch {
      setMicError(true);
      stopAudioHardware();
      setMicActive(false);
      setFlameLean(0);
    }
  };

  // ── METHOD B: Press and Hold Interaction (1.5 seconds) ───────────────────

  const startHold = useCallback(() => {
    if (allExtinguished) return;

    holdStartTimeRef.current = Date.now();
    if (holdIntervalRef.current) clearInterval(holdIntervalRef.current);

    holdIntervalRef.current = setInterval(() => {
      if (!holdStartTimeRef.current) return;
      const elapsed = Date.now() - holdStartTimeRef.current;
      const progress = Math.min(1, elapsed / 1500);
      setHoldProgress(progress);

      // Extinguish candles progressively over 1.5s hold
      const candlesToExtinguish = Math.min(
        candleCount,
        Math.floor(elapsed / (1500 / candleCount))
      );
      if (candlesToExtinguish > 0) {
        setExtinguished((prev) => {
          const next = [...prev];
          for (let i = 0; i < candlesToExtinguish; i++) {
            next[i] = true;
          }
          return next;
        });
      }

      if (progress >= 1) {
        if (holdIntervalRef.current) clearInterval(holdIntervalRef.current);
        extinguishAll();
      }
    }, 40);
  }, [allExtinguished, candleCount, extinguishAll]);

  const stopHold = useCallback(() => {
    if (holdIntervalRef.current) {
      clearInterval(holdIntervalRef.current);
      holdIntervalRef.current = null;
    }
    holdStartTimeRef.current = null;
    setHoldProgress(0);
  }, []);

  // Demo auto-play: extinguish candles one by one starting 1.2s after becoming active
  useEffect(() => {
    if (!isDemo || !active || reducedMotion) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    for (let idx = 0; idx < candleCount; idx++) {
      timers.push(
        setTimeout(() => {
          extinguishCandle(idx);
        }, 1200 + idx * 180)
      );
    }
    return () => {
      timers.forEach(clearTimeout);
    };
  }, [isDemo, active, reducedMotion, candleCount, extinguishCandle]);

  // Space key hold handler (disabled when inactive or in demo mode)
  useEffect(() => {
    if (!active || isDemo) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === " " && !e.repeat && !allExtinguished) {
        // Prevent default space scroll
        e.preventDefault();
        startHold();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === " ") {
        e.preventDefault();
        stopHold();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [active, isDemo, startHold, stopHold, allExtinguished]);

  // ── METHOD C: Simple "Blow out" Tap ───────────────────────────────────────

  const handleSimpleBlowOut = () => {
    if (allExtinguished) return;

    // Progressively extinguish remaining candles
    Array.from({ length: candleCount }, (_, idx) => idx).forEach((idx) => {
      setTimeout(() => {
        extinguishCandle(idx);
      }, idx * 110);
    });
  };

  return (
    <div
      style={{
        height: "100%",
        ...(allExtinguished
          ? {}
          : {
            ["--color-ink-strong" as string]: "#FFF8F2",
            ["--color-accent-strong" as string]: "rgba(255, 248, 242, 0.78)",
          }),
      }}
    >
      <SceneFrame kicker={t.candlesKicker} title={t.candlesTitle}>
        <style>{CANDLES_CSS}</style>

        <div
          style={{
            width: "100%",
            maxWidth: 480,
            margin: "0 auto",
            padding: "0 var(--space-4, 16px)",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 20,
            color: allExtinguished ? "var(--color-ink-strong)" : "#FFF8F2",
          }}
        >
          {/* Cake and Interactive Candles Container */}
          <div
            style={{
              position: "relative",
              width: cakeAsset
                ? "clamp(250px, 82cqw, 330px)"
                : "clamp(240px, 78cqw, 300px)",
              paddingTop: cakeAsset ? 12 : 58,
              marginTop: 4,
              boxSizing: "border-box",
            }}
          >
            {/* Birthday Cake Illustration */}
            <div
              style={{
                position: "relative",
                width: "100%",
                filter: "drop-shadow(0 14px 30px rgba(0,0,0,0.45))",
              }}
            >
              {cakeAsset ? (
                <>
                  {/* Mask static baked-in flame halos so interactive flames animate & blow out cleanly */}
                  <svg
                    viewBox="0 0 720 658"
                    style={{ width: "100%", height: "auto", display: "block" }}
                    role="img"
                    aria-label="Birthday cake"
                  >
                    <defs>
                      <mask id={maskId}>
                        <rect x="0" y="0" width="720" height="658" fill="white" />
                        {PHOTO_CAKE_CANDLES.map((c) => (
                          <ellipse
                            key={c.cx}
                            cx={c.cx}
                            cy={c.stickY - 32}
                            rx={20}
                            ry={32}
                            fill="black"
                          />
                        ))}
                      </mask>
                    </defs>
                    <image
                      href={cakeAsset}
                      width="720"
                      height="658"
                      mask={`url(#${maskId})`}
                    />
                  </svg>

                  {/* Interactive Flames & Smoke positioned at the 6 gold candle tips */}
                  {PHOTO_CAKE_CANDLES.map((c, i) => {
                    const isOut = extinguished[i];
                    const flickerClass = !reducedMotion
                      ? "candle-flame-flicker"
                      : undefined;
                    const flameStyle = {
                      animation:
                        !reducedMotion && !isOut && active
                          ? `flameFlicker${i % 5} ${0.8 + (i % 3) * 0.25}s ease-in-out infinite`
                          : undefined,
                      transform:
                        flameLean > 0 && !isOut
                          ? `rotate(${i % 2 === 0 ? flameLean : -flameLean}deg)`
                          : undefined,
                      transition: "transform 100ms ease-out, opacity 300ms ease",
                    };

                    return (
                      <button
                        key={c.cx}
                        type="button"
                        onClick={() => extinguishCandle(i)}
                        disabled={isOut}
                        aria-label={`Candle ${i + 1} (${isOut ? "extinguished" : "lit"})`}
                        style={{
                          position: "absolute",
                          left: `${(c.cx / 720) * 100}%`,
                          bottom: `${((658 - c.stickY) / 658) * 100}%`,
                          transform: "translateX(-50%)",
                          padding: 0,
                          margin: 0,
                          background: "transparent",
                          border: "none",
                          cursor: isOut ? "default" : "pointer",
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          justifyContent: "flex-end",
                          outline: "none",
                          width: 28,
                          minHeight: 44,
                          zIndex: 10,
                        }}
                      >
                        {/* Flame or Smoke Wisp */}
                        <div
                          style={{
                            position: "relative",
                            width: 16,
                            height: 26,
                            display: "flex",
                            alignItems: "flex-end",
                            justifyContent: "center",
                          }}
                        >
                          {!isOut ? (
                            <>
                              <div
                                aria-hidden="true"
                                style={{
                                  position: "absolute",
                                  bottom: 0,
                                  width: 30,
                                  height: 30,
                                  borderRadius: "50%",
                                  background:
                                    "radial-gradient(circle, rgba(255, 180, 80, 0.5) 0%, rgba(255, 120, 40, 0.16) 55%, transparent 75%)",
                                  filter: "blur(4px)",
                                  pointerEvents: "none",
                                }}
                              />
                              <div
                                className={flickerClass}
                                style={{
                                  position: "relative",
                                  width: 11,
                                  height: 19,
                                  borderRadius: "50% 50% 35% 35% / 60% 60% 40% 40%",
                                  background:
                                    "radial-gradient(ellipse at 50% 75%, #FFFFFF 15%, #FFE270 45%, #FF7A18 80%, #E83610 100%)",
                                  boxShadow:
                                    "0 0 10px 2px rgba(255, 160, 40, 0.75), 0 -2px 6px rgba(255, 230, 100, 0.5)",
                                  transformOrigin: "bottom center",
                                  ...flameStyle,
                                }}
                              />
                            </>
                          ) : (
                            !reducedMotion && (
                              <div
                                className="candle-smoke-wisp"
                                style={{
                                  position: "absolute",
                                  bottom: 2,
                                  width: 6,
                                  height: 12,
                                  borderRadius: "50%",
                                  background:
                                    "radial-gradient(circle, rgba(240, 240, 240, 0.75) 0%, rgba(200, 200, 200, 0.3) 60%, transparent 100%)",
                                  filter: "blur(1.5px)",
                                  pointerEvents: "none",
                                }}
                              />
                            )
                          )}
                        </div>
                        {/* Wick connecting flame to gold candle top */}
                        <div
                          style={{
                            width: 1.5,
                            height: 4,
                            background: "#2B2420",
                            borderRadius: 1,
                          }}
                        />
                      </button>
                    );
                  })}
                </>
              ) : (
                <>
                  <CakeSvg />
                  {/* Fallback Row of 5 Candles atop SVG Cake */}
                  <div
                    style={{
                      position: "absolute",
                      bottom: "88.5%",
                      left: "50%",
                      transform: "translateX(-50%)",
                      width: "42%",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-end",
                      zIndex: 10,
                    }}
                  >
                    {[0, 1, 2, 3, 4].map((i) => {
                      const isOut = extinguished[i];
                      const flickerClass = !reducedMotion
                        ? `candle-flame-flicker`
                        : undefined;
                      const flameStyle = {
                        animation:
                          !reducedMotion && !isOut && active
                            ? `flameFlicker${i} ${0.8 + (i % 3) * 0.25}s ease-in-out infinite`
                            : undefined,
                        transform:
                          flameLean > 0 && !isOut
                            ? `rotate(${i % 2 === 0 ? flameLean : -flameLean}deg)`
                            : undefined,
                        transition: "transform 100ms ease-out, opacity 300ms ease",
                      };
                      const arcOffset = [1, -1, -2, -1, 1][i];

                      return (
                        <div
                          key={i}
                          style={{
                            position: "relative",
                            flex: 1,
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            transform: `translateY(${arcOffset}px)`,
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => extinguishCandle(i)}
                            disabled={isOut}
                            aria-label={`Candle ${i + 1} (${isOut ? "extinguished" : "lit"})`}
                            style={{
                              padding: 0,
                              margin: 0,
                              background: "transparent",
                              border: "none",
                              cursor: isOut ? "default" : "pointer",
                              display: "flex",
                              flexDirection: "column",
                              alignItems: "center",
                              outline: "none",
                              width: "100%",
                              minHeight: 44,
                              justifyContent: "flex-end",
                            }}
                          >
                            <div
                              style={{
                                position: "relative",
                                width: 16,
                                height: 26,
                                display: "flex",
                                alignItems: "flex-end",
                                justifyContent: "center",
                                marginBottom: 2,
                              }}
                            >
                              {!isOut ? (
                                <>
                                  <div
                                    aria-hidden="true"
                                    style={{
                                      position: "absolute",
                                      bottom: 0,
                                      width: 32,
                                      height: 32,
                                      borderRadius: "50%",
                                      background:
                                        "radial-gradient(circle, rgba(255, 180, 80, 0.45) 0%, rgba(255, 120, 40, 0.15) 55%, transparent 75%)",
                                      filter: "blur(4px)",
                                      pointerEvents: "none",
                                    }}
                                  />
                                  <div
                                    className={flickerClass}
                                    style={{
                                      position: "relative",
                                      width: 12,
                                      height: 20,
                                      borderRadius: "50% 50% 35% 35% / 60% 60% 40% 40%",
                                      background:
                                        "radial-gradient(ellipse at 50% 75%, #FFFFFF 15%, #FFE270 45%, #FF7A18 80%, #E83610 100%)",
                                      boxShadow:
                                        "0 0 10px 2px rgba(255, 160, 40, 0.75), 0 -2px 6px rgba(255, 230, 100, 0.5)",
                                      transformOrigin: "bottom center",
                                      ...flameStyle,
                                    }}
                                  />
                                </>
                              ) : (
                                !reducedMotion && (
                                  <div
                                    className="candle-smoke-wisp"
                                    style={{
                                      position: "absolute",
                                      bottom: 2,
                                      width: 6,
                                      height: 12,
                                      borderRadius: "50%",
                                      background:
                                        "radial-gradient(circle, rgba(240, 240, 240, 0.7) 0%, rgba(200, 200, 200, 0.3) 60%, transparent 100%)",
                                      filter: "blur(1.5px)",
                                      pointerEvents: "none",
                                    }}
                                  />
                                )
                              )}
                            </div>
                            <div
                              style={{
                                width: 1.5,
                                height: 4,
                                background: "#2B2420",
                                borderRadius: 1,
                              }}
                            />
                            <div
                              style={{
                                width: 8,
                                height: 28,
                                borderRadius: "2px 2px 0 0",
                                background:
                                  i % 2 === 0
                                    ? "linear-gradient(to right, #F7D6DC, #E7A7B0 60%, #C47F88)"
                                    : "linear-gradient(to right, #FFF3D6, #ECC86C 60%, #D4A737)",
                                boxShadow: "0 2px 4px rgba(0, 0, 0, 0.3)",
                              }}
                            />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Completion Message: "Wish made." */}
          {allExtinguished && (
            <div
              style={{
                textAlign: "center",
                animation: !reducedMotion ? "fadeIn 500ms ease-out" : undefined,
                marginTop: 4,
              }}
            >
              <p
                style={{
                  fontFamily: "var(--font-heading)",
                  fontStyle: "italic",
                  fontSize: "1.375rem",
                  color: "var(--color-ink-strong)",
                  margin: 0,
                  letterSpacing: "0.04em",
                }}
              >
                {t.candlesWishMade}
              </p>
            </div>
          )}

          {/* Interaction Controls Area */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 14,
              width: "100%",
              marginTop: 8,
            }}
          >
            {/* METHOD A: Microphone Breath Detection (Excluded in Preview mode) */}
            {!isPreview && !allExtinguished && (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 6,
                  textAlign: "center",
                }}
              >
                <button
                  type="button"
                  onClick={handleStartMic}
                  disabled={micActive}
                  style={{
                    minHeight: 44,
                    minWidth: 44,
                    padding: "10px 24px",
                    borderRadius: 999,
                    background: micActive
                      ? "rgba(168, 90, 100, 0.3)"
                      : "var(--color-fill, rgba(255, 255, 255, 0.1))",
                    border: "1px solid rgba(255, 255, 255, 0.22)",
                    color: "#FFF8F2",
                    fontFamily: "var(--font-ui)",
                    fontSize: "var(--type-ui-sm, 0.8125rem)",
                    fontWeight: 600,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    cursor: micActive ? "default" : "pointer",
                    transition: "background 200ms ease",
                  }}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                    <line x1="12" y1="19" x2="12" y2="22" />
                  </svg>
                  <span>{micActive ? "Listening for breath…" : t.candlesUseMic}</span>
                </button>

                {/* Privacy message next to mic button */}
                <p
                  style={{
                    margin: 0,
                    fontFamily: "var(--font-ui)",
                    fontSize: "0.6875rem",
                    color: "rgba(255, 248, 242, 0.7)",
                    maxWidth: 320,
                    lineHeight: 1.4,
                  }}
                >
                  {t.candlesMicPrivacy}
                </p>

                {/* Calm fallback if mic fails */}
                {micError && (
                  <p
                    role="alert"
                    style={{
                      margin: "4px 0 0",
                      fontFamily: "var(--font-ui)",
                      fontSize: "0.75rem",
                      color: "var(--color-error, #E55353)",
                      maxWidth: 320,
                    }}
                  >
                    {t.candlesMicFallback}
                  </p>
                )}
              </div>
            )}

            {/* Alternative Controls: Hold & Blow Out Buttons */}
            {!allExtinguished && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 16,
                }}
              >
                {/* METHOD B: Press and Hold Button with Circular Progress Ring */}
                <button
                  type="button"
                  onMouseDown={startHold}
                  onMouseUp={stopHold}
                  onMouseLeave={stopHold}
                  onTouchStart={startHold}
                  onTouchEnd={stopHold}
                  onTouchCancel={stopHold}
                  aria-label={`${t.candlesHold} to blow out candles`}
                  style={{
                    position: "relative",
                    width: 58,
                    height: 58,
                    minWidth: 44,
                    minHeight: 44,
                    borderRadius: "50%",
                    background: "rgba(255, 255, 255, 0.1)",
                    border: "none",
                    color: "#FFF8F2",
                    fontFamily: "var(--font-ui)",
                    fontSize: "0.8125rem",
                    fontWeight: 600,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    outline: "none",
                    touchAction: "manipulation",
                  }}
                >
                  {/* SVG Circular Progress Ring */}
                  <svg
                    viewBox="0 0 60 60"
                    style={{
                      position: "absolute",
                      inset: -1,
                      width: "calc(100% + 2px)",
                      height: "calc(100% + 2px)",
                      transform: "rotate(-90deg)",
                      pointerEvents: "none",
                    }}
                  >
                    <circle
                      cx="30"
                      cy="30"
                      r="27"
                      fill="none"
                      stroke="rgba(255, 255, 255, 0.2)"
                      strokeWidth="2.5"
                    />
                    <circle
                      cx="30"
                      cy="30"
                      r="27"
                      fill="none"
                      stroke="var(--color-accent, #B76E79)"
                      strokeWidth="2.5"
                      strokeDasharray={170}
                      strokeDashoffset={170 - 170 * holdProgress}
                      strokeLinecap="round"
                      style={{ transition: "stroke-dashoffset 40ms linear" }}
                    />
                  </svg>
                  <span>{t.candlesHold}</span>
                </button>

                {/* METHOD C: Simple "Blow out" Tap Button */}
                <button
                  type="button"
                  onClick={handleSimpleBlowOut}
                  aria-label={t.candlesBlowOut}
                  style={{
                    minHeight: 48,
                    minWidth: 44,
                    padding: "10px 24px",
                    borderRadius: 999,
                    background: "var(--theme-accent, var(--color-accent))",
                    color: "var(--color-bg, #0E0E10)",
                    fontFamily: "var(--font-ui)",
                    fontSize: "var(--type-ui-sm, 0.875rem)",
                    fontWeight: 600,
                    border: "none",
                    cursor: "pointer",
                    boxShadow: "0 4px 14px rgba(0, 0, 0, 0.3)",
                  }}
                >
                  {t.candlesBlowOut}
                </button>
              </div>
            )}
          </div>
        </div>
      </SceneFrame>
    </div>
  );
}
