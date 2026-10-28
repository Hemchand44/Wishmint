"use client";

import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import Image from "next/image";
import { CinematicButton } from "@/components/ui/CinematicButton";
import {
    computeBoardLayout,
    ViewportKind,
    BoardItemLayout,
} from "@/lib/film/boardLayout";
import { getThumbnailUrl } from "@/lib/film/usePreloadPhotos";
import { PhotoBurstCanvas } from "./PhotoBurstCanvas";
import { stopBurstSound } from "@/lib/film/burstSound";
import { triggerSideSparkles } from "@/lib/film/sideSparkles";
import en from "@/lib/messages/en.json";

export interface ScrapbookBoardPhoto {
    id: string;
    src: string;
    caption?: string;
    aspectRatio?: number;
    tiltSeed?: number;
}

interface ScrapbookBoardProps {
    photos: ScrapbookBoardPhoto[];
    recipientName: string;
    hasTapeStrips?: boolean;
    tone?: string;
    themeAccent?: string;
    themeSurface?: string;
    mouthPos?: { x: number; y: number } | null;
    onContinue: () => void;
}

const ARC_EASING = "cubic-bezier(0.22, 1, 0.36, 1)";
const STAGGER_MS = 60;
const FLIGHT_DURATION = 1400; // ms

export function ScrapbookBoard({
    photos,
    recipientName,
    hasTapeStrips = false,
    tone = "best-friend",
    themeAccent,
    themeSurface,
    mouthPos,
    onContinue,
}: ScrapbookBoardProps) {
    const t = en.publicFilm;
    const continueBtnRef = useRef<HTMLButtonElement>(null);
    const containerRef = useRef<HTMLElement>(null);
    const cardRefs = useRef<Map<string, HTMLDivElement>>(new Map());
    const animationHandles = useRef<Animation[]>([]);
    const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

    const prefersReduced = typeof window !== "undefined"
        && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const [visible, setVisible] = useState(false);
    const [viewport, setViewport] = useState<ViewportKind>("mobile");
    const [isSettled, setIsSettled] = useState(false);
    const [showSparkle, setShowSparkle] = useState(!prefersReduced);
    const [showEnvelopePocket, setShowEnvelopePocket] = useState(false);
    const [pocketFading, setPocketFading] = useState(false);

    useEffect(() => {
        const updateViewport = () => {
            setViewport(window.innerWidth >= 768 ? "desktop" : "mobile");
        };
        updateViewport();
        window.addEventListener("resize", updateViewport);
        return () => window.removeEventListener("resize", updateViewport);
    }, []);

    // Layout computation is deterministic based on IDs and aspect ratios
    const layout = useMemo(() => {
        return computeBoardLayout(photos, viewport);
    }, [photos, viewport]);

    // Group items into columns for natural vertical stacking and overlapping
    const columnsData = useMemo(() => {
        const cols: BoardItemLayout[][] = Array.from({ length: layout.columns }, () => []);
        layout.items.forEach((item) => {
            const colIdx = Math.min(item.column, layout.columns - 1);
            cols[colIdx].push(item);
        });
        return cols;
    }, [layout]);

    // Map photo lookup by ID
    const photoMap = useMemo(() => {
        const map = new Map<string, ScrapbookBoardPhoto>();
        photos.forEach((p) => map.set(p.id, p));
        return map;
    }, [photos]);

    const handleSparkleComplete = useCallback(() => {
        setShowSparkle(false);
    }, []);

    // Fast finish function when tapping during burst or when tab is hidden
    const finishBurstImmediately = useCallback(() => {
        stopBurstSound();
        timersRef.current.forEach(clearTimeout);
        timersRef.current = [];

        animationHandles.current.forEach((a) => {
            try {
                a.finish();
            } catch {
                /* already finished */
            }
        });
        animationHandles.current = [];

        cardRefs.current.forEach((el) => {
            el.style.willChange = "auto";
        });

        setShowSparkle(false);
        setShowEnvelopePocket(false);
        setIsSettled(true);
        setVisible(true);

        setTimeout(() => {
            continueBtnRef.current?.focus();
        }, 80);
    }, []);

    // Handle tab visibility: jump to settled if hidden mid-animation
    useEffect(() => {
        const handleVisibilityChange = () => {
            if (document.visibilityState === "hidden" && !isSettled) {
                finishBurstImmediately();
            }
        };
        document.addEventListener("visibilitychange", handleVisibilityChange);
        return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
    }, [isSettled, finishBurstImmediately]);

    // FLIP execution for burst & flying phase
    useEffect(() => {
        if (photos.length === 0) return;

        // prefers-reduced-motion: skip flight and sparkles, just fade in settled
        if (prefersReduced) {
            const timer = setTimeout(() => {
                setVisible(true);
                setIsSettled(true);
                continueBtnRef.current?.focus();
            }, 30);
            return () => clearTimeout(timer);
        }

        // Haptic feedback (once, guarded)
        if (typeof navigator !== "undefined" && "vibrate" in navigator) {
            try {
                navigator.vibrate(15);
            } catch {
                /* ignore */
            }
        }

        // Run FLIP after initial render
        const rafId = requestAnimationFrame(() => {
            setShowSparkle(true);
            setShowEnvelopePocket(true);
            setVisible(true);
            const originX = mouthPos ? mouthPos.x : window.innerWidth / 2;
            const originY = mouthPos ? mouthPos.y : window.innerHeight * 0.7;

            const flyCount = Math.min(10, layout.items.length);

            // Animate flying cards (first 8 to 10)
            for (let i = 0; i < flyCount; i++) {
                const item = layout.items[i];
                const cardEl = cardRefs.current.get(item.id);
                if (!cardEl) continue;

                const rect = cardEl.getBoundingClientRect();
                const targetCenterX = rect.left + rect.width / 2;
                const targetCenterY = rect.top + rect.height / 2;

                const deltaX = originX - targetCenterX;
                const deltaY = originY - targetCenterY;

                // Parabolic midpoint arc peak
                const arcHeight = Math.max(50, Math.min(120, Math.abs(deltaY) * 0.35));
                const midX = deltaX * 0.55;
                const midY = deltaY * 0.45 - arcHeight;
                const midTilt = item.tilt * 0.6;

                const keyframes: Keyframe[] = [
                    {
                        transform: `translate3d(${deltaX}px, ${deltaY}px, 0) scale(0.38) rotate(0deg)`,
                        opacity: 0,
                        offset: 0,
                    },
                    {
                        transform: `translate3d(${deltaX * 0.75}px, ${deltaY * 0.75}px, 0) scale(0.55) rotate(${midTilt * 0.4}deg)`,
                        opacity: 0.95,
                        offset: 0.16,
                    },
                    {
                        transform: `translate3d(${midX}px, ${midY}px, 0) scale(0.85) rotate(${midTilt}deg)`,
                        opacity: 1,
                        offset: 0.52,
                    },
                    {
                        transform: `translate3d(0px, 0px, 0) scale(1) rotate(${item.tilt}deg)`,
                        opacity: 1,
                        offset: 1,
                    },
                ];

                cardEl.style.willChange = "transform, opacity";

                try {
                    const anim = cardEl.animate(keyframes, {
                        duration: FLIGHT_DURATION,
                        delay: i * STAGGER_MS,
                        easing: ARC_EASING,
                        fill: "both",
                    });
                    animationHandles.current.push(anim);
                } catch {
                    /* fallback */
                }
            }

            // Photos beyond first 10 fade in place after the flight (~600ms)
            if (layout.items.length > flyCount) {
                for (let i = flyCount; i < layout.items.length; i++) {
                    const item = layout.items[i];
                    const cardEl = cardRefs.current.get(item.id);
                    if (!cardEl) continue;

                    cardEl.style.willChange = "opacity";
                    try {
                        const lateAnim = cardEl.animate([
                            { opacity: 0 },
                            { opacity: 1 },
                        ], {
                            duration: 600,
                            delay: (flyCount - 1) * STAGGER_MS + 1000,
                            easing: "cubic-bezier(0.25, 1, 0.5, 1)",
                            fill: "both",
                        });
                        animationHandles.current.push(lateAnim);
                    } catch {
                        /* fallback */
                    }
                }
            }

            // Begin fading out envelope pocket at ~1.2s
            const fadePocketTimer = setTimeout(() => {
                setPocketFading(true);
            }, 1200);
            timersRef.current.push(fadePocketTimer);

            // Complete settled state at end of burst plus settle (~2.2s - 2.5s)
            const totalDuration = (flyCount - 1) * STAGGER_MS + FLIGHT_DURATION;
            const completeTimer = setTimeout(() => {
                cardRefs.current.forEach((el) => {
                    el.style.willChange = "auto";
                });
                setShowSparkle(false);
                setShowEnvelopePocket(false);
                setIsSettled(true);
                continueBtnRef.current?.focus();
            }, totalDuration);
            timersRef.current.push(completeTimer);
        });

        return () => {
            stopBurstSound();
            cancelAnimationFrame(rafId);
            timersRef.current.forEach(clearTimeout);
            animationHandles.current.forEach((a) => {
                try {
                    a.cancel();
                } catch {
                    /* ignore */
                }
            });
        };
    }, [photos.length, layout.items, mouthPos, prefersReduced]);

    const palette = useMemo(() => {
        const colors: string[] = [];
        if (themeAccent) colors.push(themeAccent);
        if (themeSurface) colors.push(themeSurface);
        colors.push("rgba(201, 162, 39, 0.95)", "rgba(255, 255, 255, 0.9)", "rgba(247, 242, 234, 0.9)");
        return colors;
    }, [themeAccent, themeSurface]);

    const renderCard = (item: BoardItemLayout) => {
        const photo = photoMap.get(item.id);
        if (!photo) return null;

        const thumbUrl = getThumbnailUrl(photo.src, 400);

        return (
            <div
                key={item.id}
                ref={(el) => {
                    if (el) cardRefs.current.set(item.id, el);
                    else cardRefs.current.delete(item.id);
                }}
                className="relative flex flex-col items-center flex-shrink-0"
                style={{
                    width: item.widthStyle,
                    transform: `rotate(${item.tilt}deg) translateX(${item.translateX}px)`,
                    marginTop: `${item.marginTop}px`,
                    zIndex: item.zIndex,
                    // If beyond 10, initially hidden until fade-in runs
                    opacity: !isSettled && item.index >= 10 ? 0 : 1,
                    transition: isSettled ? "transform 300ms var(--ease-default)" : undefined,
                }}
            >
                {/* Tape strips for themes that include them */}
                {hasTapeStrips && (
                    <>
                        <span
                            className="absolute -top-2 left-4 w-7 h-3 rounded-xs opacity-60 rotate-[-12deg] pointer-events-none"
                            style={{ background: "var(--theme-surface, var(--color-surface))", zIndex: 10 }}
                            aria-hidden="true"
                        />
                        <span
                            className="absolute -top-2 right-4 w-7 h-3 rounded-xs opacity-60 rotate-[10deg] pointer-events-none"
                            style={{ background: "var(--theme-surface, var(--color-surface))", zIndex: 10 }}
                            aria-hidden="true"
                        />
                    </>
                )}

                {/* Polaroid frame */}
                <div
                    className="w-full flex flex-col"
                    style={{
                        background: "var(--theme-surface, var(--color-surface))",
                        padding: layout.range === "mosaic" ? "6px 6px 14px 6px" : "8px 8px 20px 8px",
                        borderRadius: "4px",
                        boxShadow: "var(--theme-shadow, var(--shadow-polaroid))",
                    }}
                >
                    <div
                        className="relative overflow-hidden w-full"
                        style={{
                            aspectRatio: String(item.aspectRatio),
                            borderRadius: "2px",
                        }}
                    >
                        <Image
                            src={thumbUrl}
                            alt={photo.caption || `Memory ${item.index + 1}`}
                            fill
                            sizes="(max-width: 640px) 45vw, 240px"
                            style={{ objectFit: "cover" }}
                            priority={item.index < 4}
                            loading={item.index < 4 ? "eager" : "lazy"}
                        />
                    </div>

                    {/* Caption: shown on hero & scrapbook layouts */}
                    {photo.caption && layout.range !== "mosaic" && (
                        <p
                            className="mt-2 text-center leading-snug line-clamp-2"
                            style={{
                                fontFamily: "var(--font-display), var(--font-display-deva), serif",
                                fontSize: "var(--type-ui-xs)",
                                fontStyle: "italic",
                                color: "var(--color-text-light)",
                                opacity: 0.8,
                            }}
                        >
                            {photo.caption}
                        </p>
                    )}
                </div>
            </div>
        );
    };

    const pocketX = mouthPos ? mouthPos.x : (typeof window !== "undefined" ? window.innerWidth / 2 : 180);
    const pocketY = mouthPos ? mouthPos.y : (typeof window !== "undefined" ? window.innerHeight * 0.7 : 400);

    return (
        <section
            ref={containerRef}
            aria-label={`Photo scrapbook for ${recipientName}`}
            onClick={!isSettled ? finishBurstImmediately : undefined}
            className="relative flex flex-col items-center w-full min-h-dvh overflow-x-hidden"
            style={{
                background: "var(--color-bg)",
                opacity: visible ? 1 : 0,
                transition: "opacity 400ms var(--ease-cinematic)",
                // Lock board scroll while bursting, unlock once settled
                overflowY: isSettled ? "auto" : "hidden",
                paddingTop: "calc(36px + env(safe-area-inset-top, 0px))",
                paddingBottom: "calc(100px + env(safe-area-inset-bottom, 0px))",
                cursor: !isSettled ? "pointer" : "default",
            }}
        >
            {/* Sparkle Canvas: ~1.5s radiant golden burst around envelope opening */}
            {showSparkle && (
                <PhotoBurstCanvas
                    origin={mouthPos || null}
                    palette={palette}
                    tone={tone}
                    onComplete={handleSparkleComplete}
                />
            )}

            {/* Envelope pocket front: photos visually rise through the opening slit */}
            {showEnvelopePocket && (
                <div
                    className="fixed pointer-events-none transition-opacity duration-600 ease-out"
                    style={{
                        left: `${pocketX}px`,
                        top: `${pocketY}px`,
                        transform: "translate(-50%, -40%)",
                        width: "min(88vw, 300px)",
                        zIndex: 25,
                        opacity: pocketFading ? 0 : 0.95,
                    }}
                    aria-hidden="true"
                >
                    <svg viewBox="0 0 320 140" fill="none" style={{ width: "100%", height: "auto" }}>
                        {/* Lower fold of envelope sitting in front of rising cards */}
                        <path
                            d="M4 20 L160 90 L316 20 L316 136 L4 136 Z"
                            fill="var(--theme-surface, var(--color-surface))"
                            stroke="var(--theme-accent, var(--color-accent))"
                            strokeWidth="1.5"
                            opacity="0.98"
                        />
                        <path d="M4 20 L160 90 L316 20" stroke="var(--color-muted)" strokeWidth="1" opacity="0.35" />
                    </svg>
                </div>
            )}

            {/* Scrapbook photo layout */}
            <div
                className="w-full max-w-4xl flex justify-center items-start px-3 sm:px-6"
                style={{
                    gap: layout.range === "mosaic" ? "var(--space-2)" : "var(--space-4)",
                }}
            >
                {columnsData.map((colItems, colIdx) => (
                    <div
                        key={`col-${colIdx}`}
                        className="flex flex-col items-center flex-1"
                        style={{
                            maxWidth: layout.range === "hero"
                                ? "340px"
                                : layout.range === "scrapbook"
                                    ? "240px"
                                    : "170px",
                        }}
                    >
                        {colItems.map((item) => renderCard(item))}
                    </div>
                ))}
            </div>

            {/* Sticky Continue CTA at bottom with safe-area spacing — fades in once settled */}
            <div
                className="fixed left-1/2 -translate-x-1/2 z-40 transition-all duration-500 ease-out"
                style={{
                    bottom: "calc(24px + env(safe-area-inset-bottom, 0px))",
                    opacity: isSettled ? 1 : 0,
                    transform: isSettled ? "translate(-50%, 0)" : "translate(-50%, 16px)",
                    pointerEvents: isSettled ? "auto" : "none",
                }}
            >
                <CinematicButton
                    ref={continueBtnRef}
                    variant="primary"
                    size="md"
                    onClick={() => {
                        triggerSideSparkles();
                        onContinue();
                    }}
                    aria-label={t.continue}
                >
                    {t.continue}
                </CinematicButton>
            </div>
        </section>
    );
}
