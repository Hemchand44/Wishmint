"use client";

// ============================================================
// Birthday Film — Envelope Florals Component
// Hand-crafted botanical florals: ivory garden roses & peonies,
// faint blush gradients, sage-green eucalyptus leaves, buds, and
// baby's breath pearl dots.
// Top-Left (large) and Bottom-Right (small) clusters.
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
  transform: translate(-16px, -16px) !important;
}

.floral-cluster-br.is-opening {
  transform: translate(16px, 16px) !important;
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
 * Large Top-Left Floral Cluster
 * Overlaps the top-left edge of the envelope with ivory garden rose,
 * soft blush center petals, sage eucalyptus leaves, buds and delicate baby's breath.
 */
export function FloralClusterTopLeft({ isOpening = false, className = "", style = {} }: FloralClusterProps) {
  return (
    <div
      className={`floral-cluster-tl absolute pointer-events-none select-none z-20 ${isOpening ? "is-opening" : ""} ${className}`.trim()}
      style={{
        width: "min(38cqw, 150px)",
        aspectRatio: "1 / 1",
        top: "-14%",
        left: "-12%",
        transition: "transform 400ms cubic-bezier(0.22, 1, 0.36, 1), opacity 400ms cubic-bezier(0.22, 1, 0.36, 1)",
        filter: "drop-shadow(0 8px 18px rgba(0, 0, 0, 0.42))",
        ...style,
      }}
      aria-hidden="true"
    >
      <style>{CSS}</style>
      <div className="floral-cluster-tl-inner w-full h-full">
        <svg
          viewBox="0 0 200 200"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full block overflow-visible"
        >
          <defs>
            {/* Sage eucalyptus leaf gradient */}
            <linearGradient id="sageLeafGrad1" x1="20" y1="30" x2="80" y2="90" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#9FB09B" />
              <stop offset="60%" stopColor="#7E8F7A" />
              <stop offset="100%" stopColor="#62735E" />
            </linearGradient>

            <linearGradient id="sageLeafGrad2" x1="80" y1="20" x2="140" y2="80" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#B2C2AD" />
              <stop offset="70%" stopColor="#869782" />
              <stop offset="100%" stopColor="#5E6F5A" />
            </linearGradient>

            {/* Ivory rose petal gradient */}
            <linearGradient id="ivoryPetalGrad" x1="60" y1="60" x2="150" y2="150" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="45%" stopColor="#F9F5EC" />
              <stop offset="100%" stopColor="#EADECB" />
            </linearGradient>

            {/* Soft blush peony heart gradient */}
            <radialGradient id="blushHeartGrad" cx="118" cy="116" r="38" fx="115" fy="112" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F7ECE5" />
              <stop offset="50%" stopColor="#EED8CE" />
              <stop offset="85%" stopColor="#DEBEB2" />
              <stop offset="100%" stopColor="#C9A395" />
            </radialGradient>
          </defs>

          {/* === SAGE LEAF UNDER-CANOPY === */}
          {/* Leaf 1 (extending top-left) */}
          <path
            d="M92 90 C70 65, 30 50, 16 38 C28 58, 48 88, 86 102 Z"
            fill="url(#sageLeafGrad1)"
            opacity="0.95"
          />
          <path d="M90 92 Q55 68 18 40" stroke="#52614E" strokeWidth="1.2" strokeLinecap="round" opacity="0.6" />

          {/* Leaf 2 (top leaf pointing up) */}
          <path
            d="M102 85 C95 55, 96 25, 94 12 C110 28, 122 55, 114 88 Z"
            fill="url(#sageLeafGrad2)"
            opacity="0.92"
          />
          <path d="M104 84 Q104 45 96 15" stroke="#4F5E4B" strokeWidth="1.1" strokeLinecap="round" opacity="0.5" />

          {/* Leaf 3 (side leaf pointing left) */}
          <path
            d="M85 106 C58 102, 32 108, 18 114 C32 125, 58 128, 82 118 Z"
            fill="url(#sageLeafGrad1)"
            opacity="0.9"
          />

          {/* Leaf 4 (extending bottom-left) */}
          <path
            d="M96 122 C75 142, 54 165, 42 178 C58 168, 82 152, 104 132 Z"
            fill="url(#sageLeafGrad2)"
            opacity="0.88"
          />

          {/* === BABY'S BREATH SPRIGS === */}
          <g stroke="#7C8D78" strokeWidth="1" strokeLinecap="round" opacity="0.75">
            <path d="M128 72 Q150 48 168 36" />
            <path d="M148 50 L160 56" />
            <path d="M155 42 L166 44" />
            <path d="M78 82 Q56 68 44 56" />
            <path d="M62 72 L60 62" />
          </g>

          {/* Baby's breath pearl dots */}
          <circle cx="168" cy="36" r="3.2" fill="#FFFFFF" stroke="#E5DACB" strokeWidth="0.8" />
          <circle cx="160" cy="56" r="2.8" fill="#FFFDF8" stroke="#E5DACB" strokeWidth="0.8" />
          <circle cx="166" cy="44" r="2.5" fill="#FFFFFF" stroke="#E5DACB" strokeWidth="0.8" />
          <circle cx="152" cy="38" r="2.2" fill="#FAF5ED" stroke="#E5DACB" strokeWidth="0.6" />
          <circle cx="44" cy="56" r="2.8" fill="#FFFFFF" stroke="#E5DACB" strokeWidth="0.8" />
          <circle cx="60" cy="62" r="2.4" fill="#FFFDF8" stroke="#E5DACB" strokeWidth="0.7" />

          {/* === ROSEBUD ON STEM === */}
          <g transform="translate(140, 58) rotate(32)">
            {/* Sepals */}
            <path d="M10 24 C5 16, 2 8, 4 2 C8 10, 12 18, 14 24 Z" fill="#6A7B66" />
            <path d="M14 24 C18 16, 22 8, 20 2 C16 10, 14 18, 12 24 Z" fill="#7E8F7A" />
            {/* Bud Petals */}
            <path d="M7 18 C7 10, 10 4, 12 4 C14 4, 17 10, 17 18 Z" fill="#F8EFEB" stroke="#DFC7BC" strokeWidth="0.8" />
          </g>

          {/* === MAIN OPEN GARDEN ROSE / PEONY BLOOM === */}
          {/* Outer large ivory petals */}
          <g>
            <path
              d="M74 116 C60 92, 78 70, 104 74 C116 58, 142 62, 150 78 C172 76, 185 96, 176 118 C186 138, 168 164, 144 162 C132 176, 104 176, 92 162 C72 168, 56 148, 64 128 C58 122, 65 116, 74 116 Z"
              fill="url(#ivoryPetalGrad)"
              stroke="#E8DCB9"
              strokeWidth="0.75"
            />
            {/* Mid layered petal cups */}
            <path
              d="M84 118 C76 100, 92 84, 114 86 C124 74, 144 78, 148 92 C164 92, 170 108, 164 122 C170 136, 156 154, 140 150 C128 160, 108 158, 98 148 C84 150, 74 136, 80 124 Z"
              fill="#FAF6EE"
              stroke="#E5D6C0"
              strokeWidth="0.8"
            />
            <path
              d="M92 118 C88 104, 102 94, 118 96 C126 88, 140 92, 144 102 C154 104, 158 116, 152 126 C156 136, 146 146, 134 144 C124 150, 110 148, 102 140 C92 140, 86 130, 92 118 Z"
              fill="#FDFBF7"
              stroke="#E2D0BA"
              strokeWidth="0.8"
            />
          </g>

          {/* Peony blush heart and curly rosettes */}
          <g>
            <circle cx="124" cy="122" r="22" fill="url(#blushHeartGrad)" opacity="0.92" />
            <path
              d="M112 114 C116 108, 126 108, 132 112 C136 115, 134 122, 128 124 C122 126, 114 122, 112 114 Z"
              fill="#F5E4DB"
              stroke="#CFAFA3"
              strokeWidth="0.9"
            />
            <path
              d="M120 124 C124 120, 132 122, 134 128 C135 133, 128 136, 122 134 C118 132, 118 126, 120 124 Z"
              fill="#EED3C6"
              stroke="#CFAFA3"
              strokeWidth="0.9"
            />
            <path
              d="M122 116 C124 114, 128 115, 129 118 C130 121, 127 123, 124 122 C122 121, 121 118, 122 116 Z"
              fill="#DAB2A2"
            />
          </g>
        </svg>
      </div>
    </div>
  );
}

/**
 * Small Bottom-Right Floral Cluster
 * Overlaps the bottom-right edge of the envelope with an ivory peony blossom,
 * soft blush accents, sage foliage, a baby rosebud, and tiny pearl sprigs.
 */
export function FloralClusterBottomRight({ isOpening = false, className = "", style = {} }: FloralClusterProps) {
  return (
    <div
      className={`floral-cluster-br absolute pointer-events-none select-none z-20 ${isOpening ? "is-opening" : ""} ${className}`.trim()}
      style={{
        width: "min(32cqw, 125px)",
        aspectRatio: "1 / 1",
        bottom: "-12%",
        right: "-10%",
        transition: "transform 400ms cubic-bezier(0.22, 1, 0.36, 1), opacity 400ms cubic-bezier(0.22, 1, 0.36, 1)",
        filter: "drop-shadow(0 8px 18px rgba(0, 0, 0, 0.42))",
        ...style,
      }}
      aria-hidden="true"
    >
      <style>{CSS}</style>
      <div className="floral-cluster-br-inner w-full h-full">
        <svg
          viewBox="0 0 160 160"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full block overflow-visible"
        >
          <defs>
            <linearGradient id="brSageGrad1" x1="40" y1="40" x2="120" y2="120" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#A2B49E" />
              <stop offset="65%" stopColor="#7B8C77" />
              <stop offset="100%" stopColor="#5D6D59" />
            </linearGradient>

            <linearGradient id="brIvoryGrad" x1="30" y1="30" x2="110" y2="110" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="55%" stopColor="#F8F3EA" />
              <stop offset="100%" stopColor="#E9DDCA" />
            </linearGradient>

            <radialGradient id="brBlushHeart" cx="68" cy="66" r="24" fx="66" fy="64" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F9ECE5" />
              <stop offset="50%" stopColor="#EFD9CE" />
              <stop offset="85%" stopColor="#DFC0B4" />
              <stop offset="100%" stopColor="#CBA597" />
            </radialGradient>
          </defs>

          {/* Sage Leaves spreading out right & bottom */}
          <path
            d="M70 70 C90 85, 125 95, 142 108 C132 88, 114 62, 80 54 Z"
            fill="url(#brSageGrad1)"
            opacity="0.95"
          />
          <path d="M72 68 Q105 85 140 106" stroke="#4F5E4B" strokeWidth="1.1" strokeLinecap="round" opacity="0.6" />

          <path
            d="M62 76 C65 105, 68 132, 72 146 C58 130, 48 104, 54 78 Z"
            fill="url(#brSageGrad1)"
            opacity="0.9"
          />

          <path
            d="M78 58 C102 52, 124 40, 136 28 C126 44, 112 60, 88 66 Z"
            fill="url(#brSageGrad1)"
            opacity="0.88"
          />

          {/* Baby's breath sprigs */}
          <g stroke="#7C8D78" strokeWidth="0.9" strokeLinecap="round" opacity="0.75">
            <path d="M52 82 Q32 102 18 116" />
            <path d="M36 96 L26 94" />
            <path d="M28 104 L34 112" />
          </g>
          <circle cx="18" cy="116" r="2.8" fill="#FFFFFF" stroke="#E5DACB" strokeWidth="0.7" />
          <circle cx="26" cy="94" r="2.3" fill="#FFFDF8" stroke="#E5DACB" strokeWidth="0.6" />
          <circle cx="34" cy="112" r="2.5" fill="#FAF5ED" stroke="#E5DACB" strokeWidth="0.6" />

          {/* Medium Peony bloom */}
          <g>
            <path
              d="M44 68 C34 50, 48 34, 66 38 C74 26, 94 28, 100 40 C114 38, 124 52, 118 68 C124 82, 112 100, 94 98 C86 108, 66 108, 58 98 C42 102, 30 88, 38 74 Z"
              fill="url(#brIvoryGrad)"
              stroke="#E8DCB9"
              strokeWidth="0.75"
            />
            <path
              d="M50 68 C44 54, 56 44, 70 46 C76 38, 90 40, 94 50 C104 50, 110 60, 106 72 C110 82, 100 94, 88 92 C80 98, 68 96, 62 88 C50 90, 44 80, 50 68 Z"
              fill="#FAF7F0"
              stroke="#E5D6C0"
              strokeWidth="0.75"
            />
            <path
              d="M56 68 C52 58, 62 50, 72 52 C78 46, 88 48, 90 56 C96 56, 100 64, 98 72 C100 78, 92 86, 84 84 C78 88, 70 86, 66 80 C58 80, 54 74, 56 68 Z"
              fill="#FDFCF9"
              stroke="#E2D0BA"
              strokeWidth="0.75"
            />
          </g>

          {/* Blush rosette core */}
          <g>
            <circle cx="76" cy="68" r="16" fill="url(#brBlushHeart)" opacity="0.9" />
            <path
              d="M68 62 C71 58, 78 58, 82 61 C85 63, 83 68, 79 70 C75 71, 69 68, 68 62 Z"
              fill="#F5E4DB"
              stroke="#CFAFA3"
              strokeWidth="0.8"
            />
            <path
              d="M74 70 C77 67, 82 68, 83 72 C84 76, 79 78, 75 77 C72 75, 72 71, 74 70 Z"
              fill="#EED3C6"
              stroke="#CFAFA3"
              strokeWidth="0.8"
            />
          </g>
        </svg>
      </div>
    </div>
  );
}
