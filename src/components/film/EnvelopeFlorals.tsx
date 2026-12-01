"use client";

// ============================================================
// Birthday Film — Envelope Florals Component
// Real transparent WebP floral clusters overlapping sealed envelope:
// - Top-Left: /film/florals/cluster-tl.webp (560 × 560)
// - Bottom-Right: /film/florals/cluster-br.webp (900 × 680)
// With slow idle sway (7s alternate), 400ms outward drift and fade
// on opening, natural contact drop-shadow, and container query sizing.
// ============================================================

import React from "react";

export interface FloralClusterProps {
  isOpening?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

const CSS = `
@keyframes floralSwayTopLeft {
  0% {
    transform: rotate(-1.5deg);
  }
  100% {
    transform: rotate(1.5deg);
  }
}

@keyframes floralSwayBottomRight {
  0% {
    transform: rotate(1.5deg);
  }
  100% {
    transform: rotate(-1.5deg);
  }
}

.floral-cluster-tl-inner {
  animation: floralSwayTopLeft 7s ease-in-out infinite alternate;
  transform-origin: 20% 20%;
  will-change: transform;
}

.floral-cluster-br-inner {
  animation: floralSwayBottomRight 7s ease-in-out infinite alternate;
  transform-origin: 80% 80%;
  will-change: transform;
}

.floral-cluster-tl.is-opening,
.floral-cluster-br.is-opening {
  opacity: 0 !important;
  transition: transform 400ms cubic-bezier(0.22, 1, 0.36, 1), opacity 400ms cubic-bezier(0.22, 1, 0.36, 1) !important;
}

.floral-cluster-tl.is-opening {
  transform: translate(-18px, -18px) !important;
}

.floral-cluster-br.is-opening {
  transform: translate(18px, 18px) !important;
}

@media (prefers-reduced-motion: reduce) {
  .floral-cluster-tl-inner,
  .floral-cluster-br-inner {
    animation: none !important;
    transform: none !important;
  }
  .floral-cluster-tl.is-opening,
  .floral-cluster-br.is-opening {
    transform: none !important;
    transition: opacity 400ms ease !important;
  }
}
`;

/**
 * Top-Left Floral Cluster
 * Real transparent cluster (560 × 560, 1:1) framing the top-left envelope corner.
 * Loaded eagerly with high fetchPriority.
 */
export function FloralClusterTopLeft({ isOpening = false, className = "", style = {} }: FloralClusterProps) {
  return (
    <div
      className={`floral-cluster-tl absolute pointer-events-none select-none z-20 ${isOpening ? "is-opening" : ""} ${className}`.trim()}
      style={{
        width: "min(48cqw, 220px)",
        aspectRatio: "1 / 1",
        top: "-12%",
        left: "-10%",
        transition: "transform 400ms cubic-bezier(0.22, 1, 0.36, 1), opacity 400ms cubic-bezier(0.22, 1, 0.36, 1)",
        filter: "drop-shadow(0 6px 12px rgba(0, 0, 0, 0.38))",
        ...style,
      }}
      aria-hidden="true"
    >
      <style>{CSS}</style>
      <div className="floral-cluster-tl-inner w-full h-full">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/film/florals/cluster-tl.webp"
          width={560}
          height={560}
          alt=""
          aria-hidden="true"
          decoding="async"
          loading="eager"
          fetchPriority="high"
          className="w-full h-auto block select-none pointer-events-none"
          style={{
            display: "block",
            width: "100%",
            height: "auto",
          }}
        />
      </div>
    </div>
  );
}

/**
 * Bottom-Right Floral Cluster
 * Real transparent cluster (900 × 680) framing the bottom-right envelope corner.
 * Loaded eagerly.
 */
export function FloralClusterBottomRight({ isOpening = false, className = "", style = {} }: FloralClusterProps) {
  return (
    <div
      className={`floral-cluster-br absolute pointer-events-none select-none z-20 ${isOpening ? "is-opening" : ""} ${className}`.trim()}
      style={{
        width: "min(50cqw, 250px)",
        aspectRatio: "900 / 680",
        bottom: "-10%",
        right: "-8%",
        transition: "transform 400ms cubic-bezier(0.22, 1, 0.36, 1), opacity 400ms cubic-bezier(0.22, 1, 0.36, 1)",
        filter: "drop-shadow(0 6px 12px rgba(0, 0, 0, 0.38))",
        ...style,
      }}
      aria-hidden="true"
    >
      <style>{CSS}</style>
      <div className="floral-cluster-br-inner w-full h-full">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/film/florals/cluster-br.webp"
          width={900}
          height={680}
          alt=""
          aria-hidden="true"
          decoding="async"
          loading="eager"
          className="w-full h-auto block select-none pointer-events-none"
          style={{
            display: "block",
            width: "100%",
            height: "auto",
          }}
        />
      </div>
    </div>
  );
}
