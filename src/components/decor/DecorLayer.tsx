"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { DECOR_PRESETS, type DecorPresetKey } from "@/lib/config/decor";

export interface DecorLayerProps {
  preset: DecorPresetKey;
}

/** Intrinsic dimensions matching each asset's viewBox so Next/Image keeps exact aspect ratio */
const DECOR_INTRINSIC_SIZE: Record<string, { w: number; h: number }> = {
  "/images/decor/envelope.svg": { w: 42, h: 42 },
  "/images/decor/gift.svg": { w: 48, h: 54 },
  "/images/decor/heart.svg": { w: 36, h: 42 },
  "/images/decor/sparkle.svg": { w: 20, h: 20 },
  "/images/decor/star.svg": { w: 32, h: 38 },
  "/images/decor/teddy.svg": { w: 56, h: 62 },
};

function DecorImage({ src, fallbackSize }: { src: string; fallbackSize: number }) {
  const size = DECOR_INTRINSIC_SIZE[src] ?? { w: fallbackSize, h: fallbackSize };
  return (
    <Image
      src={src}
      alt=""
      width={size.w}
      height={size.h}
      style={{ width: "100%", height: "auto" }}
      loading="lazy"
      decoding="async"
      sizes={`${fallbackSize}px`}
      draggable={false}
      unoptimized={src.endsWith(".svg")}
    />
  );
}

export function DecorLayer({ preset }: DecorLayerProps) {
  const layerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = layerRef.current;
    if (!el) return;

    if (typeof IntersectionObserver === "undefined") {
      el.setAttribute("data-run", "1");
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          el.setAttribute("data-run", entry.isIntersecting ? "1" : "0");
        }
      },
      { rootMargin: "100px" }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
    };
  }, []);

  const config = DECOR_PRESETS[preset];
  const desktopItems = config ? config.items.slice(0, config.maxDesktop) : [];

  let mobileCount = 0;
  const processedItems = desktopItems.map((item) => {
    const isMobileEligible = item.wMobile > 0;
    let isMobileHidden = !isMobileEligible;
    if (isMobileEligible) {
      mobileCount++;
      if (mobileCount > config.maxMobile) {
        isMobileHidden = true;
      }
    }
    return { item, isMobileHidden };
  });

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      data-run="0"
      className="decor-layer"
    >
      <style>{`
        .decor-layer {
          position: absolute;
          inset: 0;
          pointer-events: none;
          z-index: 1;
          user-select: none;
        }

        .decor-layer[data-run="0"] * {
          animation-play-state: paused !important;
        }

        @media (prefers-reduced-motion: reduce) {
          .decor-layer * {
            animation: none !important;
          }
        }

        @keyframes decorSwing {
          0% {
            transform: rotate(-3deg);
          }
          100% {
            transform: rotate(3deg);
          }
        }

        @keyframes decorFloat {
          0%, 100% {
            transform: translateY(calc(-1 * var(--amp, 6px))) rotate(-1.5deg);
          }
          50% {
            transform: translateY(var(--amp, 6px)) rotate(1.5deg);
          }
        }

        @keyframes decorSparkle {
          0%, 100% {
            opacity: 0.5;
            transform: scale(0.9);
          }
          50% {
            opacity: 1;
            transform: scale(1.1);
          }
        }

        .decor-item-wrap {
          width: var(--w);
          height: auto;
        }

        .decor-item-wrap img {
          width: 100%;
          height: auto;
          display: block;
        }

        @media (max-width: 639px) {
          .decor-item-wrap {
            width: var(--wm);
            height: auto;
          }

          .decor-item-wrap img {
            width: 100%;
            height: auto;
          }

          .decor-hide-mobile {
            display: none !important;
          }
        }
      `}</style>

      {processedItems.map(({ item, isMobileHidden }) => {
        if (item.kind === "hang") {
          return (
            <div
              key={item.id}
              className={`decor-hang-anchor${isMobileHidden ? " decor-hide-mobile" : ""}`}
              style={{
                position: "absolute",
                top: 0,
                left: `${item.x}%`,
                height: `${item.y}%`,
                width: 0,
                "--w": `${item.w}px`,
                "--wm": `${item.wMobile}px`,
              } as React.CSSProperties}
            >
              <div
                className="decor-hang-swing"
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: 0,
                  height: "100%",
                  transformOrigin: "top center",
                  animation: `decorSwing ${item.dur ?? 6}s ease-in-out infinite alternate`,
                  animationDelay: `${item.delay ?? 0}s`,
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "1px",
                    height: "100%",
                    backgroundColor: "var(--color-accent)",
                    opacity: 0.35,
                    transform: "translateX(-50%)",
                  }}
                />
                <div
                  className="decor-item-wrap"
                  style={{
                    position: "absolute",
                    top: "100%",
                    left: 0,
                    transform: `translate(-50%, -50%) rotate(${item.rotate ?? 0}deg)`,
                  }}
                >
                  <DecorImage src={item.src} fallbackSize={item.w} />
                </div>
              </div>
            </div>
          );
        }

        if (item.kind === "sparkle") {
          return (
            <div
              key={item.id}
              className={`decor-item-wrap${isMobileHidden ? " decor-hide-mobile" : ""}`}
              style={{
                position: "absolute",
                left: `${item.x}%`,
                top: `${item.y}%`,
                transform: `translate(-50%, -50%) rotate(${item.rotate ?? 0}deg)`,
                "--w": `${item.w}px`,
                "--wm": `${item.wMobile}px`,
              } as React.CSSProperties}
            >
              <div
                className="decor-inner-sparkle"
                style={{
                  animation: `decorSparkle ${item.dur ?? 3.5}s ease-in-out infinite`,
                  animationDelay: `${item.delay ?? 0}s`,
                }}
              >
                <DecorImage src={item.src} fallbackSize={item.w} />
              </div>
            </div>
          );
        }

        // Default kind === "float"
        return (
          <div
            key={item.id}
            className={`decor-item-wrap${isMobileHidden ? " decor-hide-mobile" : ""}`}
            style={{
              position: "absolute",
              left: `${item.x}%`,
              top: `${item.y}%`,
              transform: `translate(-50%, -50%) rotate(${item.rotate ?? 0}deg)`,
              "--w": `${item.w}px`,
              "--wm": `${item.wMobile}px`,
            } as React.CSSProperties}
          >
            <div
              className="decor-inner-float"
              style={{
                animation: `decorFloat ${item.dur ?? 6.5}s ease-in-out infinite`,
                animationDelay: `${item.delay ?? 0}s`,
                "--amp": `${item.amp ?? 6}px`,
              } as React.CSSProperties}
            >
              <DecorImage src={item.src} fallbackSize={item.w} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

