"use client";

import Image from "next/image";
import { useEffect, useRef, useCallback } from "react";
import {
  TRAIL_TUNING,
  TRAIL_DEBUG,
  TRAIL_PATHS,
  TRAIL_KEEP_OUT,
} from "@/lib/config/trail";
import { buildPath, getMetrics, getPose, positiveMod } from "./geometry";
import type { TrailMetrics } from "./geometry";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Props {
  photos: string[];
}

// ─── Constants ────────────────────────────────────────────────────────────────

const { maxCards, framePadTop, framePadSide, framePadBottom, photoRatio } =
  TRAIL_TUNING;

// Default SSR metrics at 1440×820 desktop
const SSR_W = 1440;
const SSR_H = 820;
const SSR_VP = 1440;

// ─── Placeholder icons (heart / gift) ────────────────────────────────────────

function HeartIcon() {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 24 24"
      fill="none"
      stroke="var(--color-accent)"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  );
}

function GiftIcon() {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 24 24"
      fill="none"
      stroke="var(--color-accent)"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="20 12 20 22 4 22 4 12" />
      <rect x="2" y="7" width="20" height="5" />
      <line x1="12" y1="22" x2="12" y2="7" />
      <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
      <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
    </svg>
  );
}

// ─── Debug overlay (dev only, never in production) ────────────────────────────

function DebugOverlay({ stageW, stageH }: { stageW: number; stageH: number }) {
  if (!TRAIL_DEBUG || process.env.NODE_ENV === "production") return null;

  const desktopPath = buildPath(TRAIL_PATHS.desktop, stageW, stageH);
  const mobileIsDesktop = stageW >= TRAIL_TUNING.desktopMinWidth;
  const pts = mobileIsDesktop ? TRAIL_PATHS.desktop : TRAIL_PATHS.mobile;

  // Build polyline points string from path samples
  const polyline = Array.from({ length: desktopPath.xs.length }, (_, i) =>
    `${desktopPath.xs[i].toFixed(1)},${desktopPath.ys[i].toFixed(1)}`
  ).join(" ");

  return (
    <svg
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 9999,
        overflow: "visible",
      }}
      aria-hidden="true"
    >
      {/* Path polyline */}
      <polyline
        points={polyline}
        fill="none"
        stroke="#FF2D55"
        strokeWidth="1.5"
        strokeDasharray="4 3"
        opacity="0.7"
      />
      {/* Control point circles + numbers */}
      {pts.map((p, i) => (
        <g key={i} transform={`translate(${p.x * stageW},${p.y * stageH})`}>
          <circle r="6" fill="#FF2D55" opacity="0.5" />
          <text
            fontSize="9"
            fill="#fff"
            textAnchor="middle"
            dominantBaseline="central"
            fontWeight="bold"
          >
            {i}
          </text>
        </g>
      ))}
      {/* Keep-out rectangles */}
      {Object.entries(TRAIL_KEEP_OUT).map(([name, z]) => (
        <rect
          key={name}
          x={z.x0 * stageW}
          y={z.y0 * stageH}
          width={(z.x1 - z.x0) * stageW}
          height={(z.y1 - z.y0) * stageH}
          fill="rgba(0,80,255,0.12)"
          stroke="rgba(0,80,255,0.5)"
          strokeWidth="1"
        />
      ))}
    </svg>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function PhotoTrailStage({ photos }: Props) {
  // Refs for imperative updates — one per card
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Callback ref factory — safe with React Compiler (no read during render)
  const setCardRef = useCallback((i: number) => (el: HTMLDivElement | null) => {
    cardRefs.current[i] = el;
  }, []);

  const stageRef = useRef<HTMLDivElement | null>(null);

  // ── Animation & layout effect ─────────────────────────────────────────────
  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return;

    let animId = 0;
    let lastTime = 0;
    let offset = 0;
    let isVisible = false;
    let metrics: TrailMetrics | null = null;
    let prefersReducedMotion = false;

    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    prefersReducedMotion = mql.matches;

    function renderCards(curOffset: number) {
      if (!metrics) return;
      const { cardW, cardH } = metrics;
      cardRefs.current.forEach((el, i) => {
        if (!el) return;
        const pose = getPose(i, curOffset, metrics!);

        if (!pose.visible) {
          el.style.display = "none";
          return;
        }
        el.style.display = "";
        el.style.transform = `translate3d(${pose.x - cardW / 2}px,${pose.y - cardH / 2}px,0) rotate(${pose.rotate}deg) scale(${pose.scaleX},${pose.scaleY})`;
        el.style.zIndex = String(pose.zIndex);
        el.style.opacity = String(pose.opacity);
      });
    }

    function updateMetrics() {
      if (!stageEl) return;
      const rect = stageEl.getBoundingClientRect();
      const vw = window.innerWidth;
      const stageW = Math.max(rect.width, 1);
      const stageH = Math.max(rect.height, 1);
      const newMetrics = getMetrics(stageW, stageH, vw);

      offset = positiveMod(offset, newMetrics.loopLength);
      metrics = newMetrics;

      // Update card width on resize (written only on metrics change, never in RAF)
      const { cardW } = newMetrics;
      cardRefs.current.forEach((el) => {
        if (el) {
          el.style.width = `${cardW}px`;
        }
      });

      renderCards(prefersReducedMotion ? 0 : offset);
    }

    function loop(now: number) {
      if (!metrics || prefersReducedMotion || !isVisible || document.hidden) {
        animId = 0;
        return;
      }
      if (lastTime === 0) {
        lastTime = now;
      }
      const dt = Math.min(now - lastTime, 50);
      lastTime = now;

      const { speed, loopLength } = metrics;
      const direction = TRAIL_TUNING.direction;
      offset = positiveMod(offset + direction * speed * dt / 1000, loopLength);

      renderCards(offset);

      animId = requestAnimationFrame(loop);
    }

    function startLoop() {
      if (animId !== 0) return;
      if (prefersReducedMotion) {
        renderCards(0);
        return;
      }
      if (!isVisible || document.hidden) return;
      lastTime = 0; // Reset last whenever loop restarts so nothing jumps
      animId = requestAnimationFrame(loop);
    }

    function stopLoop() {
      if (animId !== 0) {
        cancelAnimationFrame(animId);
        animId = 0;
      }
    }

    function syncState() {
      if (!isVisible || document.hidden || prefersReducedMotion) {
        stopLoop();
        if (prefersReducedMotion) {
          renderCards(0);
        }
      } else {
        startLoop();
      }
    }

    // Initial setup
    updateMetrics();

    // IntersectionObserver: rootMargin "100px"
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isVisible = entry ? entry.isIntersecting : false;
        syncState();
      },
      { rootMargin: "100px" }
    );
    io.observe(stageEl);

    // ResizeObserver
    const ro = new ResizeObserver(() => {
      updateMetrics();
      if (!prefersReducedMotion && isVisible && !document.hidden && animId === 0) {
        startLoop();
      }
    });
    ro.observe(stageEl);

    // Visibility change
    const onVisibilityChange = () => {
      syncState();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    // Reduced motion listener
    const onMotionChange = (e: MediaQueryListEvent) => {
      prefersReducedMotion = e.matches;
      syncState();
    };
    mql.addEventListener("change", onMotionChange);

    return () => {
      stopLoop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      mql.removeEventListener("change", onMotionChange);
    };
  }, []);

  // ── SSR initial poses (deterministic, 1440×820 desktop) ───────────────────
  const ssrMetrics = getMetrics(SSR_W, SSR_H, SSR_VP);
  const { cardW: ssrCardW, cardH: ssrCardH } = ssrMetrics;

  // ── Card inner dimensions ──────────────────────────────────────────────────
  const photoBoxStyle: React.CSSProperties = {
    width: "100%",
    aspectRatio: `1 / ${photoRatio}`,
    borderRadius: "2px",
    overflow: "hidden",
    position: "relative",
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div
      ref={stageRef}
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
        zIndex: 0,
        isolation: "isolate",
        contain: "layout paint",
        WebkitMaskImage:
          "linear-gradient(180deg, transparent 0, #000 5%, #000 93%, transparent 100%)",
        maskImage:
          "linear-gradient(180deg, transparent 0, #000 5%, #000 93%, transparent 100%)",
      }}
      aria-hidden="true"
    >
      {Array.from({ length: maxCards }, (_, i) => {
        const ssrPose = getPose(i, 0, ssrMetrics);
        const hasPhoto = photos.length > 0;
        const photoSrc = hasPhoto ? photos[i % photos.length] : "";

        // SSR inline style
        const ssrStyle: React.CSSProperties = {
          position: "absolute",
          left: 0,
          top: 0,
          willChange: "transform",
          backfaceVisibility: "hidden",
          width: `${ssrCardW}px`,
          transform: `translate3d(${ssrPose.x - ssrCardW / 2}px,${ssrPose.y - ssrCardH / 2}px,0) rotate(${ssrPose.rotate}deg) scale(${ssrPose.scaleX},${ssrPose.scaleY})`,
          zIndex: ssrPose.zIndex,
          display: ssrPose.visible ? undefined : "none",
          opacity: ssrPose.opacity,
          // Polaroid card style
          background: "var(--color-surface)",
          border: "1px solid var(--color-line)",
          borderRadius: "4px",
          padding: `${framePadTop}px ${framePadSide}px ${framePadBottom}px`,
          boxShadow:
            "0 16px 32px rgba(214,120,130,0.28), 0 2px 8px rgba(168,90,100,0.12)",
          transformOrigin: "center center",
        };

        // Rose tape strip: every 4th card (i % 4 === 0)
        const hasTape = i % 4 === 0;

        return (
          <div key={i} ref={setCardRef(i)} style={ssrStyle}>
            {/* Tape strip */}
            {hasTape && (
              <div
                style={{
                  position: "absolute",
                  top: "-6px",
                  left: "50%",
                  transform: "translateX(-50%) rotate(-8deg)",
                  width: "34px",
                  height: "13px",
                  background:
                    "color-mix(in srgb, var(--color-accent) 22%, transparent)",
                  borderRadius: "2px",
                  pointerEvents: "none",
                }}
                aria-hidden="true"
              />
            )}

            {/* Photo or placeholder */}
            <div style={photoBoxStyle}>
              {hasPhoto ? (
                <Image
                  src={photoSrc}
                  alt=""
                  fill
                  sizes="120px"
                  quality={70}
                  loading="lazy"
                  fetchPriority="low"
                  decoding="async"
                  style={{ objectFit: "cover" }}
                />
              ) : (
                <div
                  style={{
                    width: "100%",
                    height: "100%",
                    background:
                      "linear-gradient(135deg, var(--color-bg-blush), var(--color-fill-strong))",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    opacity: 0.6,
                  }}
                >
                  {i % 2 === 0 ? <HeartIcon /> : <GiftIcon />}
                </div>
              )}
            </div>
          </div>
        );
      })}

      {/* Debug overlay — tree-shaken in production */}
      {TRAIL_DEBUG && process.env.NODE_ENV !== "production" && (
        <DebugOverlay stageW={SSR_W} stageH={SSR_H} />
      )}
    </div>
  );
}
