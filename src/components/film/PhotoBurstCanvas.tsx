"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { ToneId } from "@/lib/config/themes";

interface Particle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    size: number;
    color: string;
    duration: number; // ms
}

interface PhotoBurstCanvasProps {
    origin: { x: number; y: number } | null;
    palette: string[];
    tone?: ToneId | string;
    onComplete?: () => void;
}

const BRIGHT_GOLD_PALETTE = [
    "#FFD700", // radiant pure gold
    "#FFE57F", // bright champagne sparkle
    "#FFFFFF", // diamond white
    "#FFA726", // warm amber
    "#FFF8DC", // cornsilk shimmer
];

const emptySubscribe = () => () => {};

export function PhotoBurstCanvas({
    origin,
    palette,
    onComplete,
}: PhotoBurstCanvasProps) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const isClient = useSyncExternalStore(
        emptySubscribe,
        () => true,
        () => false
    );

    useEffect(() => {
        if (!isClient) return;

        // prefers-reduced-motion check: zero particles
        const prefersReduced =
            typeof window !== "undefined" &&
            window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (prefersReduced) {
            onComplete?.();
            return;
        }

        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        // Size to exact viewport dimensions with device pixel ratio
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = window.innerWidth;
        const h = window.innerHeight;
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        ctx.scale(dpr, dpr);

        // Particle count: exactly 35 on mobile, 55 on desktop
        const isDesktop = w >= 768;
        const count = isDesktop ? 55 : 35;

        // Origin at envelope mouth position (in viewport coordinates)
        const startX = origin ? origin.x : w / 2;
        const startY = origin ? origin.y : h * 0.65;

        // Bright theme-palette colors with golden radiance
        const colorSet = [...BRIGHT_GOLD_PALETTE];
        if (palette && palette.length > 0) {
            palette.forEach((c) => {
                if (c) colorSet.push(c);
            });
        }

        // Initialize particles: size 2 to 5px, upward arc velocities
        const particles: Particle[] = Array.from({ length: count }, () => {
            // Upward fanning arc: -90 degrees +/- ~33 degrees
            const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.15;
            const speed = 4.2 + Math.random() * 3.6;
            const size = 2 + Math.random() * 3; // 2px to 5px
            const color = colorSet[Math.floor(Math.random() * colorSet.length)];
            const duration = 1000 + Math.random() * 200; // lasting ~1.1s

            return {
                x: startX + (Math.random() - 0.5) * 20,
                y: startY + (Math.random() - 0.5) * 10,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                size,
                color,
                duration,
            };
        });

        const gravity = 0.14;
        const drag = 0.968;
        const startTime = performance.now();
        let rafId: number | null = null;
        let isDone = false;

        const finish = () => {
            if (isDone) return;
            isDone = true;
            if (rafId) cancelAnimationFrame(rafId);
            ctx.clearRect(0, 0, w, h);
            onComplete?.();
        };

        const tick = (now: number) => {
            if (isDone) return;

            if (document.visibilityState === "hidden") {
                finish();
                return;
            }

            const elapsed = now - startTime;
            ctx.clearRect(0, 0, w, h);

            let aliveCount = 0;

            for (let i = 0; i < particles.length; i++) {
                const p = particles[i];
                if (elapsed >= p.duration) continue;

                aliveCount++;
                p.x += p.vx;
                p.y += p.vy;
                p.vx *= drag;
                p.vy = p.vy * drag + gravity;

                // Smooth quadratic opacity fade-out over ~1.1s (no linear easing, no flash)
                const progress = Math.min(1, elapsed / p.duration);
                const opacity = Math.max(0, 1 - Math.pow(progress, 1.8));

                ctx.save();
                ctx.globalAlpha = opacity;
                ctx.shadowColor = p.color;
                ctx.shadowBlur = 4;
                ctx.fillStyle = p.color;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size / 2, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }

            if (aliveCount > 0 && elapsed < 1250) {
                rafId = requestAnimationFrame(tick);
            } else {
                finish();
            }
        };

        rafId = requestAnimationFrame(tick);

        const handleVisibilityChange = () => {
            if (document.visibilityState === "hidden") {
                finish();
            }
        };
        document.addEventListener("visibilitychange", handleVisibilityChange);

        return () => {
            isDone = true;
            if (rafId) cancelAnimationFrame(rafId);
            document.removeEventListener("visibilitychange", handleVisibilityChange);
        };
    }, [isClient, origin, palette, onComplete]);

    // SSR and unmounted guard
    if (!isClient || typeof document === "undefined") {
        return null;
    }

    // Portal to document.body ensures fixed canvas is outside any ancestor transforms,
    // overflow clipping, or opacity fading containers.
    return createPortal(
        <canvas
            ref={canvasRef}
            className="fixed inset-0 pointer-events-none"
            style={{
                position: "fixed",
                top: 0,
                left: 0,
                width: "100vw",
                height: "100vh",
                zIndex: 60,
                pointerEvents: "none",
            }}
            aria-hidden="true"
        />,
        document.body
    );
}
