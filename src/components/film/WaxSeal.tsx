"use client";

// ============================================================
// Birthday Film — WaxSeal Component
// Irregular wavy outer edge, raised inner ring bevel, radial and
// linear gold gradients, embossed asterisk emblem, and a gentle
// ~6s light sweep (pure CSS transform).
// ============================================================

import React from "react";

export interface WaxSealProps {
  className?: string;
  style?: React.CSSProperties;
  size?: number | string;
}

const CSS = `
@keyframes waxLightSweep {
  0% {
    transform: translateX(-160%) rotate(30deg);
    opacity: 0;
  }
  3% {
    opacity: 0.45;
  }
  22% {
    transform: translateX(160%) rotate(30deg);
    opacity: 0;
  }
  100% {
    transform: translateX(160%) rotate(30deg);
    opacity: 0;
  }
}

.wax-sweep-bar {
  animation: waxLightSweep 6.2s cubic-bezier(0.4, 0, 0.2, 1) infinite;
  transform-origin: center;
}

@media (prefers-reduced-motion: reduce) {
  .wax-sweep-bar {
    animation: none !important;
    display: none !important;
  }
}
`;

export function WaxSeal({ className = "", style = {}, size }: WaxSealProps) {
  return (
    <div
      className={`relative select-none pointer-events-none ${className}`.trim()}
      style={{
        width: size ?? "100%",
        aspectRatio: "1 / 1",
        filter: "drop-shadow(0 6px 14px rgba(0, 0, 0, 0.55)) drop-shadow(0 2px 4px rgba(0, 0, 0, 0.35))",
        ...style,
      }}
      aria-hidden="true"
    >
      <style>{CSS}</style>
      <svg
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full block overflow-visible"
      >
        <defs>
          {/* Main outer wax body gradient */}
          <linearGradient id="waxBaseGrad" x1="18" y1="12" x2="104" y2="108" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="var(--env-gold-1, #ECC86C)" />
            <stop offset="42%" stopColor="var(--env-gold-2, #C59B3F)" />
            <stop offset="85%" stopColor="var(--env-gold-3, #8A651B)" />
            <stop offset="100%" stopColor="#63450E" />
          </linearGradient>

          {/* Inner recessed stamp pool */}
          <radialGradient id="waxInnerPool" cx="54" cy="52" r="42" fx="50" fy="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="var(--env-gold-1, #ECC86C)" stopOpacity="0.85" />
            <stop offset="45%" stopColor="var(--env-gold-2, #C59B3F)" />
            <stop offset="82%" stopColor="var(--env-gold-3, #8A651B)" />
            <stop offset="100%" stopColor="#553908" />
          </radialGradient>

          {/* Beveled ridge ring gradient */}
          <linearGradient id="waxRidgeGrad" x1="30" y1="26" x2="90" y2="94" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="var(--env-gold-1, #ECC86C)" />
            <stop offset="50%" stopColor="var(--env-gold-2, #C59B3F)" />
            <stop offset="100%" stopColor="var(--env-gold-3, #8A651B)" />
          </linearGradient>

          {/* Soft diagonal sheen bar for ~6s sweep */}
          <linearGradient id="waxSweepGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>

          {/* Clip path matching outer melted edge */}
          <clipPath id="waxOuterClip">
            <path
              d="M60 6
                 C77 5, 90 12, 100 23
                 C110 34, 115 48, 113 62
                 C111 77, 104 89, 93 99
                 C82 109, 69 114, 57 114
                 C42 114, 30 108, 20 97
                 C10 86, 5 73, 6 59
                 C7 44, 14 31, 25 21
                 C36 11, 48 7, 60 6 Z"
            />
          </clipPath>
        </defs>

        {/* 1. Organic Melted Wax Outer Puddle */}
        <path
          d="M60 6
             C77 5, 90 12, 100 23
             C110 34, 115 48, 113 62
             C111 77, 104 89, 93 99
             C82 109, 69 114, 57 114
             C42 114, 30 108, 20 97
             C10 86, 5 73, 6 59
             C7 44, 14 31, 25 21
             C36 11, 48 7, 60 6 Z"
          fill="url(#waxBaseGrad)"
        />

        {/* Subtle rim highlight stroke around the organic edge */}
        <path
          d="M60 7
             C76 6, 88 13, 98 23
             C107 33, 112 47, 110 60
             C108 74, 102 86, 92 95
             C81 104, 69 109, 58 109
             C44 109, 32 104, 23 94
             C13 84, 9 71, 10 58
             C11 44, 17 32, 27 23
             C37 13, 49 8, 60 7 Z"
          fill="none"
          stroke="var(--env-gold-1, #ECC86C)"
          strokeWidth="1.2"
          opacity="0.55"
        />

        {/* 2. Recessed Stamped Center Bed */}
        <circle
          cx="60"
          cy="60"
          r="41"
          fill="url(#waxInnerPool)"
        />

        {/* Outer shadow inside recess (giving 3D depth to the stamp) */}
        <circle
          cx="60"
          cy="60"
          r="41"
          fill="none"
          stroke="var(--env-gold-3, #8A651B)"
          strokeWidth="2.5"
          opacity="0.8"
        />

        {/* 3. Raised Inner Ring / Bevel */}
        <circle
          cx="60"
          cy="60"
          r="37"
          fill="none"
          stroke="url(#waxRidgeGrad)"
          strokeWidth="2.2"
        />
        {/* Ridge highlight crescent */}
        <path
          d="M34 54 A37 37 0 0 1 76 26"
          fill="none"
          stroke="var(--env-gold-1, #ECC86C)"
          strokeWidth="1.4"
          strokeLinecap="round"
          opacity="0.8"
        />

        {/* 4. Embossed Central Asterisk Emblem */}
        {/* Shadow layer (deboss effect) */}
        <g transform="translate(0.8, 1)" opacity="0.75">
          <line x1="60" y1="44" x2="60" y2="76" stroke="var(--env-gold-3, #8A651B)" strokeWidth="3" strokeLinecap="round" />
          <line x1="46" y1="52" x2="74" y2="68" stroke="var(--env-gold-3, #8A651B)" strokeWidth="3" strokeLinecap="round" />
          <line x1="46" y1="68" x2="74" y2="52" stroke="var(--env-gold-3, #8A651B)" strokeWidth="3" strokeLinecap="round" />
          <circle cx="60" cy="60" r="3" fill="var(--env-gold-3, #8A651B)" />
        </g>

        {/* Highlight layer */}
        <g>
          <line x1="60" y1="44" x2="60" y2="76" stroke="var(--env-gold-1, #ECC86C)" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="46" y1="52" x2="74" y2="68" stroke="var(--env-gold-1, #ECC86C)" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="46" y1="68" x2="74" y2="52" stroke="var(--env-gold-1, #ECC86C)" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="60" cy="60" r="2.6" fill="var(--env-gold-1, #ECC86C)" />
        </g>

        {/* 5. Slow, Low-Contrast Light Sweep across the Seal (~6.2s cycle) */}
        <g clipPath="url(#waxOuterClip)">
          <rect
            className="wax-sweep-bar"
            x="-40"
            y="-40"
            width="40"
            height="200"
            fill="url(#waxSweepGrad)"
            opacity="0.35"
          />
        </g>
      </svg>
    </div>
  );
}
