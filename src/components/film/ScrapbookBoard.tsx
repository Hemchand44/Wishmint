"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { CinematicButton } from "@/components/ui/CinematicButton";
import {
    computeBoardLayout,
    ViewportKind,
    BoardItemLayout,
} from "@/lib/film/boardLayout";
import { getThumbnailUrl } from "@/lib/film/usePreloadPhotos";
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
    onContinue: () => void;
}

export function ScrapbookBoard({
    photos,
    recipientName,
    hasTapeStrips = false,
    onContinue,
}: ScrapbookBoardProps) {
    const t = en.publicFilm;
    const continueBtnRef = useRef<HTMLButtonElement>(null);
    const [visible, setVisible] = useState(false);
    const [viewport, setViewport] = useState<ViewportKind>("mobile");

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

    // Fade-in board on mount and focus Continue button
    useEffect(() => {
        const timer = setTimeout(() => {
            setVisible(true);
            continueBtnRef.current?.focus();
        }, 50);
        return () => clearTimeout(timer);
    }, []);

    const renderCard = (item: BoardItemLayout) => {
        const photo = photoMap.get(item.id);
        if (!photo) return null;

        const thumbUrl = getThumbnailUrl(photo.src, 400);

        return (
            <div
                key={item.id}
                className="relative flex flex-col items-center flex-shrink-0"
                style={{
                    width: item.widthStyle,
                    transform: `rotate(${item.tilt}deg) translateX(${item.translateX}px)`,
                    marginTop: `${item.marginTop}px`,
                    zIndex: item.zIndex,
                    transition: "transform 300ms var(--ease-default)",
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

    return (
        <section
            aria-label={`Photo scrapbook for ${recipientName}`}
            className="relative flex flex-col items-center w-full min-h-dvh overflow-x-hidden overflow-y-auto"
            style={{
                background: "var(--color-bg)",
                opacity: visible ? 1 : 0,
                transition: "opacity 400ms var(--ease-cinematic)",
                paddingTop: "calc(36px + env(safe-area-inset-top, 0px))",
                paddingBottom: "calc(100px + env(safe-area-inset-bottom, 0px))",
            }}
        >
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

            {/* Sticky Continue CTA at bottom with safe-area spacing */}
            <div
                className="fixed left-1/2 -translate-x-1/2 z-40"
                style={{
                    bottom: "calc(24px + env(safe-area-inset-bottom, 0px))",
                }}
            >
                <CinematicButton
                    ref={continueBtnRef}
                    variant="primary"
                    size="md"
                    onClick={onContinue}
                    aria-label={t.continue}
                >
                    {t.continue}
                </CinematicButton>
            </div>
        </section>
    );
}
