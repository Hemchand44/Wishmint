import React from "react";

/* ── Decorative SVG Icons ─────────────────────────────────────────── */

function TeddyBearIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      width="56"
      height="62"
      viewBox="0 0 56 62"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      style={{ filter: "drop-shadow(0 6px 14px rgba(168,90,100,0.16))" }}
    >
      <defs>
        <radialGradient id="tbHead" cx="45%" cy="40%" r="55%">
          <stop offset="0%" stopColor="#EBD7C5" />
          <stop offset="70%" stopColor="#DFBF9E" />
          <stop offset="100%" stopColor="#CEAA86" />
        </radialGradient>
        <radialGradient id="tbBody" cx="45%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#EBD7C5" />
          <stop offset="75%" stopColor="#DBB793" />
          <stop offset="100%" stopColor="#CA9F76" />
        </radialGradient>
        <linearGradient id="tbMuzzle" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF9F2" />
          <stop offset="100%" stopColor="#F5E8D8" />
        </linearGradient>
        <linearGradient id="tbBow" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#B76E79" />
          <stop offset="100%" stopColor="#8F4650" />
        </linearGradient>
      </defs>
      {/* Hanging Ring */}
      <circle cx="28" cy="4" r="3" stroke="#D4AF37" strokeWidth="1.5" fill="none" />
      {/* Ears */}
      <circle cx="15" cy="18" r="8" fill="url(#tbHead)" />
      <circle cx="15" cy="18" r="4.5" fill="#F4CBC6" opacity="0.85" />
      <circle cx="41" cy="18" r="8" fill="url(#tbHead)" />
      <circle cx="41" cy="18" r="4.5" fill="#F4CBC6" opacity="0.85" />
      {/* Body */}
      <ellipse cx="28" cy="44" rx="15" ry="14" fill="url(#tbBody)" />
      <ellipse cx="28" cy="45" rx="9" ry="8" fill="#F9EFE6" opacity="0.6" />
      {/* Paws */}
      <circle cx="14" cy="48" r="5" fill="url(#tbHead)" />
      <circle cx="14" cy="48" r="2.5" fill="#F4CBC6" opacity="0.8" />
      <circle cx="42" cy="48" r="5" fill="url(#tbHead)" />
      <circle cx="42" cy="48" r="2.5" fill="#F4CBC6" opacity="0.8" />
      {/* Arms */}
      <ellipse cx="14" cy="38" rx="4" ry="7" transform="rotate(20 14 38)" fill="url(#tbHead)" />
      <ellipse cx="42" cy="38" rx="4" ry="7" transform="rotate(-20 42 38)" fill="url(#tbHead)" />
      {/* Head */}
      <circle cx="28" cy="25" r="14" fill="url(#tbHead)" />
      {/* Muzzle */}
      <ellipse cx="28" cy="28.5" rx="6.5" ry="5" fill="url(#tbMuzzle)" />
      {/* Nose */}
      <path d="M26 26.5 Q28 25.5 30 26.5 Q28 29 26 26.5 Z" fill="#422920" />
      {/* Mouth */}
      <path d="M28 28.5 V30.5 M26.5 30.5 Q28 32 29.5 30.5" stroke="#422920" strokeWidth="1" strokeLinecap="round" />
      {/* Eyes with catchlights */}
      <circle cx="23" cy="22.5" r="2" fill="#2E1B14" />
      <circle cx="22.3" cy="21.8" r="0.7" fill="#FFF" />
      <circle cx="33" cy="22.5" r="2" fill="#2E1B14" />
      <circle cx="32.3" cy="21.8" r="0.7" fill="#FFF" />
      {/* Blush Cheeks */}
      <circle cx="20" cy="27" r="2.5" fill="#E8969A" opacity="0.45" />
      <circle cx="36" cy="27" r="2.5" fill="#E8969A" opacity="0.45" />
      {/* Dusty Rose Bow Tie */}
      <path d="M28 35.5 L23 33 V38 Z" fill="url(#tbBow)" />
      <path d="M28 35.5 L33 33 V38 Z" fill="url(#tbBow)" />
      <circle cx="28" cy="35.5" r="2" fill="#D4AF37" />
    </svg>
  );
}

function PastelGiftBox({
  className = "",
  size = 48,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size + 6}
      viewBox="0 0 48 54"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      style={{ filter: "drop-shadow(0 6px 14px rgba(168,90,100,0.18))" }}
    >
      <defs>
        <linearGradient id="boxBg1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FDF2EE" />
          <stop offset="100%" stopColor="#F5DCD7" />
        </linearGradient>
        <linearGradient id="lidBg1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF8F5" />
          <stop offset="100%" stopColor="#F8E2DC" />
        </linearGradient>
        <linearGradient id="ribbon1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#B76E79" />
          <stop offset="100%" stopColor="#9C5A64" />
        </linearGradient>
      </defs>
      {/* Hanging Ring */}
      <circle cx="24" cy="4" r="3" stroke="#D4AF37" strokeWidth="1.5" fill="none" />
      {/* Bow */}
      <path d="M24 10 C21 6, 15 6, 18 10 C20 12, 23 11, 24 10 Z" fill="url(#ribbon1)" />
      <path d="M24 10 C27 6, 33 6, 30 10 C28 12, 25 11, 24 10 Z" fill="url(#ribbon1)" />
      <circle cx="24" cy="10" r="2.2" fill="#D4AF37" />
      {/* Box Body */}
      <rect
        x="7"
        y="19"
        width="34"
        height="30"
        rx="3"
        fill="url(#boxBg1)"
        stroke="rgba(168,90,100,0.18)"
        strokeWidth="1"
      />
      {/* Vertical Ribbon */}
      <rect x="21" y="19" width="6" height="30" fill="url(#ribbon1)" />
      {/* Box Lid */}
      <rect
        x="5"
        y="13"
        width="38"
        height="8"
        rx="2.5"
        fill="url(#lidBg1)"
        stroke="rgba(168,90,100,0.18)"
        strokeWidth="1"
      />
      <rect x="21" y="13" width="6" height="8" fill="url(#ribbon1)" />
      {/* Ribbon Highlight */}
      <line x1="24" y1="13" x2="24" y2="49" stroke="#E599A4" strokeWidth="1" opacity="0.6" />
    </svg>
  );
}

function CreamGiftBox({
  className = "",
  size = 52,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size + 6}
      viewBox="0 0 52 58"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      style={{ filter: "drop-shadow(0 6px 14px rgba(212,175,55,0.22))" }}
    >
      <defs>
        <linearGradient id="creamBox" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFDFB" />
          <stop offset="100%" stopColor="#F7EFE4" />
        </linearGradient>
        <linearGradient id="creamLid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#F9F3EA" />
        </linearGradient>
        <linearGradient id="goldRibbon" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F6E4A6" />
          <stop offset="50%" stopColor="#D4AF37" />
          <stop offset="100%" stopColor="#AA8214" />
        </linearGradient>
      </defs>
      {/* Hanging Ring */}
      <circle cx="26" cy="4" r="3.2" stroke="#D4AF37" strokeWidth="1.5" fill="none" />
      {/* Gold Bow */}
      <path d="M26 11 C22 6, 14 7, 18 12 C21 14, 25 12, 26 11 Z" fill="url(#goldRibbon)" />
      <path d="M26 11 C30 6, 38 7, 34 12 C31 14, 27 12, 26 11 Z" fill="url(#goldRibbon)" />
      <path d="M26 11 L23 16 M26 11 L29 16" stroke="url(#goldRibbon)" strokeWidth="2" strokeLinecap="round" />
      <circle cx="26" cy="11" r="2.5" fill="#FFE599" />
      {/* Box Body */}
      <rect
        x="8"
        y="21"
        width="36"
        height="32"
        rx="3"
        fill="url(#creamBox)"
        stroke="rgba(212,175,55,0.25)"
        strokeWidth="1"
      />
      <rect x="23" y="21" width="6" height="32" fill="url(#goldRibbon)" />
      {/* Lid */}
      <rect
        x="6"
        y="14"
        width="40"
        height="9"
        rx="2.5"
        fill="url(#creamLid)"
        stroke="rgba(212,175,55,0.25)"
        strokeWidth="1"
      />
      <rect x="23" y="14" width="6" height="9" fill="url(#goldRibbon)" />
      {/* Highlight */}
      <line x1="26" y1="14" x2="26" y2="53" stroke="#FFF7D6" strokeWidth="1" opacity="0.8" />
    </svg>
  );
}

function HangingHeart({
  className = "",
  size = 36,
  variant = "blush",
}: {
  className?: string;
  size?: number;
  variant?: "blush" | "gold";
}) {
  const isBlush = variant === "blush";
  return (
    <svg
      width={size}
      height={size + 6}
      viewBox="0 0 36 42"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      style={{
        filter: isBlush
          ? "drop-shadow(0 6px 12px rgba(168,90,100,0.2))"
          : "drop-shadow(0 6px 12px rgba(212,175,55,0.25))",
      }}
    >
      <defs>
        <linearGradient id={`heartGrad_${variant}`} x1="0.2" y1="0" x2="0.8" y2="1">
          {isBlush ? (
            <>
              <stop offset="0%" stopColor="#F8BAC0" />
              <stop offset="60%" stopColor="#E27E8B" />
              <stop offset="100%" stopColor="#B75865" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#FBE7A8" />
              <stop offset="60%" stopColor="#D4AF37" />
              <stop offset="100%" stopColor="#9C771C" />
            </>
          )}
        </linearGradient>
      </defs>
      {/* Eyelet Ring */}
      <circle
        cx="18"
        cy="4"
        r="3"
        stroke={isBlush ? "#B76E79" : "#D4AF37"}
        strokeWidth="1.5"
        fill="none"
      />
      {/* Heart Shape */}
      <path
        d="M18 13.5 C14 8, 4 10, 5 19 C6 26, 18 35, 18 35 C18 35, 30 26, 31 19 C32 10, 22 8, 18 13.5 Z"
        fill={`url(#heartGrad_${variant})`}
      />
      {/* Specular Highlight */}
      <ellipse
        cx="12"
        cy="17"
        rx="3.5"
        ry="2"
        transform="rotate(-30 12 17)"
        fill="#FFFFFF"
        opacity="0.45"
      />
    </svg>
  );
}

function GoldenStar({
  className = "",
  size = 28,
  hasRing = true,
}: {
  className?: string;
  size?: number;
  hasRing?: boolean;
}) {
  return (
    <svg
      width={size}
      height={hasRing ? size + 6 : size}
      viewBox="0 0 32 38"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      style={{ filter: "drop-shadow(0 0 8px rgba(229,193,88,0.38))" }}
    >
      <defs>
        <radialGradient id="goldStarGrad" cx="45%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#FFF2BF" />
          <stop offset="45%" stopColor="#ECC254" />
          <stop offset="85%" stopColor="#C49B2A" />
          <stop offset="100%" stopColor="#937217" />
        </radialGradient>
      </defs>
      {hasRing && (
        <circle cx="16" cy="4" r="2.8" stroke="#D4AF37" strokeWidth="1.4" fill="none" />
      )}
      <path
        d="M16 8 L18.8 14.8 L26 15.5 L20.5 20.3 L22.2 27.5 L16 23.8 L9.8 27.5 L11.5 20.3 L6 15.5 L13.2 14.8 Z"
        fill="url(#goldStarGrad)"
      />
      <path
        d="M16 8 L16 23.8 L9.8 27.5 L11.5 20.3 L6 15.5 L13.2 14.8 Z"
        fill="#FFFFFF"
        opacity="0.22"
      />
    </svg>
  );
}

function MiniEnvelope({
  className = "",
  size = 40,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 42 42"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      style={{ filter: "drop-shadow(0 6px 12px rgba(168,90,100,0.18))" }}
    >
      <defs>
        <linearGradient id="envGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFDFB" />
          <stop offset="100%" stopColor="#F6ECE1" />
        </linearGradient>
      </defs>
      <circle cx="21" cy="4" r="2.8" stroke="#D4AF37" strokeWidth="1.4" fill="none" />
      <rect
        x="4"
        y="11"
        width="34"
        height="24"
        rx="2.5"
        fill="url(#envGrad)"
        stroke="rgba(168,90,100,0.2)"
        strokeWidth="1"
      />
      <path d="M4 35 L17 22 M38 35 L25 22" stroke="rgba(168,90,100,0.18)" strokeWidth="1" />
      <path d="M4 12 L21 24 L38 12" fill="#FAF1E6" stroke="rgba(168,90,100,0.2)" strokeWidth="1" />
      <circle cx="21" cy="23" r="4" fill="#A85A64" />
      <path
        d="M21 21 C20 19.5, 17.5 20, 18 22 C18.5 23.5, 21 25, 21 25 C21 25, 23.5 23.5, 24 22 C24.5 20, 22 19.5, 21 21 Z"
        fill="#FFE8E8"
      />
    </svg>
  );
}

function RoseBlossom({
  className = "",
  size = 30,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      style={{ filter: "drop-shadow(0 4px 10px rgba(168,90,100,0.16))" }}
    >
      <defs>
        <radialGradient id="roseGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F9D4D7" />
          <stop offset="60%" stopColor="#E59FA7" />
          <stop offset="100%" stopColor="#C46E79" />
        </radialGradient>
      </defs>
      <path d="M9 10 C6 7, 5 13, 9 13 C12 13, 11 8, 9 10 Z" fill="#B2C2A8" opacity="0.85" />
      <path d="M23 22 C26 25, 27 19, 23 19 C20 19, 21 24, 23 22 Z" fill="#B2C2A8" opacity="0.85" />
      <circle cx="16" cy="16" r="10" fill="url(#roseGrad)" />
      <path
        d="M11 13 C13 9, 19 9, 21 13 C23 18, 17 21, 16 21 C15 21, 9 18, 11 13 Z"
        fill="#FDECEE"
        opacity="0.7"
      />
      <path
        d="M13 15 C14 12, 18 12, 19 15 C20 18, 17 19, 16 19 C15 19, 12 18, 13 15 Z"
        fill="#C46E79"
        opacity="0.6"
      />
      <circle cx="16" cy="16" r="2.5" fill="#FFE3E6" />
    </svg>
  );
}

function RibbonStreamer({
  className = "",
  width = 24,
  height = 50,
}: {
  className?: string;
  width?: number;
  height?: number;
}) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 28 54"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      style={{ filter: "drop-shadow(0 4px 8px rgba(168,90,100,0.14))" }}
    >
      <defs>
        <linearGradient id="ribbonCurl" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ECC2B9" />
          <stop offset="50%" stopColor="#D48690" />
          <stop offset="100%" stopColor="#A85A64" />
        </linearGradient>
      </defs>
      <path
        d="M14 0 C22 8, 24 16, 12 22 C2 27, 4 36, 16 40 C24 43, 22 50, 14 54"
        stroke="url(#ribbonCurl)"
        strokeWidth="3.2"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

function Sparkle({
  className = "",
  size = 18,
  color = "#ECC254",
}: {
  className?: string;
  size?: number;
  color?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      style={{ filter: `drop-shadow(0 0 4px ${color})` }}
    >
      <path
        d="M10 0 C10 6, 14 10, 20 10 C14 10, 10 14, 10 20 C10 14, 6 10, 0 10 C6 10, 10 6, 10 0 Z"
        fill={color}
      />
    </svg>
  );
}

/* ── Hanging Wrapper Component ────────────────────────────────────── */

interface HangingItemProps {
  left?: string;
  right?: string;
  stringLength: number;
  duration: string;
  delay: string;
  swingVariant?: "left" | "right";
  children: React.ReactNode;
  className?: string;
}

function HangingItem({
  left,
  right,
  stringLength,
  duration,
  delay,
  swingVariant = "left",
  children,
  className = "",
}: HangingItemProps) {
  return (
    <div
      className={`hero-hanging-item hero-swing-${swingVariant} ${className}`}
      style={{
        left,
        right,
        animationDuration: duration,
        animationDelay: delay,
      }}
    >
      <div
        className="hero-hanging-string"
        style={{ height: `${stringLength}px` }}
      />
      <div className="hero-hanging-ornament">{children}</div>
    </div>
  );
}

/* ── Main HeroDecorations Component ───────────────────────────────── */

export function HeroDecorations() {
  return (
    <div className="hero-decorations" aria-hidden="true">
      <style>{`
        .hero-decorations {
          position: absolute;
          inset: 0;
          pointer-events: none;
          overflow: hidden;
          z-index: 0;
        }

        .hero-hanging-item {
          position: absolute;
          top: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          transform-origin: top center;
        }

        .hero-hanging-string {
          width: 1px;
          background: linear-gradient(
            180deg,
            rgba(168, 90, 100, 0.35) 0%,
            rgba(212, 175, 55, 0.4) 100%
          );
        }

        .hero-hanging-ornament {
          display: flex;
          align-items: center;
          justify-content: center;
          margin-top: -3px;
        }

        .hero-floating-item {
          position: absolute;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        /* ── Animations ────────────────────────────────────────── */
        @keyframes heroSwingL {
          0% {
            transform: rotate(-2.4deg);
          }
          100% {
            transform: rotate(2.4deg);
          }
        }

        @keyframes heroSwingR {
          0% {
            transform: rotate(2.2deg);
          }
          100% {
            transform: rotate(-2.2deg);
          }
        }

        @keyframes heroFloatA {
          0%, 100% {
            transform: translateY(0px) rotate(0deg);
          }
          50% {
            transform: translateY(-7px) rotate(2deg);
          }
        }

        @keyframes heroFloatB {
          0%, 100% {
            transform: translateY(0px) rotate(0deg);
          }
          50% {
            transform: translateY(6px) rotate(-2.5deg);
          }
        }

        @keyframes heroSparkleTwinkle {
          0%, 100% {
            opacity: 0.35;
            transform: scale(0.85);
          }
          50% {
            opacity: 0.85;
            transform: scale(1.15);
          }
        }

        .hero-swing-left {
          animation: heroSwingL ease-in-out infinite alternate;
        }

        .hero-swing-right {
          animation: heroSwingR ease-in-out infinite alternate;
        }

        .hero-float-a {
          animation: heroFloatA 6.5s ease-in-out infinite;
        }

        .hero-float-b {
          animation: heroFloatB 7.5s ease-in-out infinite;
        }

        .hero-twinkle {
          animation: heroSparkleTwinkle 3.5s ease-in-out infinite;
        }

        /* ── Responsive Visibility ────────────────────────────── */
        .hero-deco-desktop-only {
          display: none;
        }

        @media (min-width: 768px) {
          .hero-deco-desktop-only {
            display: flex;
          }
        }

        @media (max-width: 767px) {
          .hero-deco-mobile-compact {
            transform: scale(0.8);
            transform-origin: top center;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .hero-swing-left,
          .hero-swing-right,
          .hero-float-a,
          .hero-float-b,
          .hero-twinkle {
            animation: none !important;
          }
        }
      `}</style>

      {/* ── TOP-LEFT HANGING & FLOATING ────────────────────────────── */}
      {/* 1. Left Heart (visible on mobile too, shortened string) */}
      <HangingItem
        left="3.5%"
        stringLength={85}
        duration="6.2s"
        delay="-1.8s"
        swingVariant="left"
        className="hero-deco-mobile-compact"
      >
        <HangingHeart size={34} variant="blush" />
      </HangingItem>

      {/* 2. Left Pastel Gift Box */}
      <HangingItem
        left="8%"
        stringLength={125}
        duration="7.4s"
        delay="-3.4s"
        swingVariant="right"
        className="hero-deco-desktop-only"
      >
        <PastelGiftBox size={46} />
      </HangingItem>

      {/* 3. Left Golden Star */}
      <HangingItem
        left="13.5%"
        stringLength={60}
        duration="5.4s"
        delay="-0.7s"
        swingVariant="left"
        className="hero-deco-desktop-only"
      >
        <GoldenStar size={26} />
      </HangingItem>

      {/* Floating Sparkles in Top-Left space */}
      <div
        className="hero-floating-item hero-twinkle hero-deco-desktop-only"
        style={{ left: "5%", top: "185px", animationDelay: "-0.5s" }}
      >
        <Sparkle size={16} color="#ECC254" />
      </div>
      <div
        className="hero-floating-item hero-float-a hero-deco-desktop-only"
        style={{ left: "12%", top: "145px", animationDelay: "-2.1s" }}
      >
        <Sparkle size={12} color="#D4AF37" />
      </div>

      {/* ── TOP-CENTER HANGING (DESKTOP ONLY) ───────────────────────── */}
      {/* 4. Cute Teddy Bear in center-top space */}
      <HangingItem
        left="47.5%"
        stringLength={70}
        duration="8.2s"
        delay="-2.5s"
        swingVariant="right"
        className="hero-deco-desktop-only"
      >
        <TeddyBearIcon />
      </HangingItem>

      {/* 5. Birthday Mini Envelope */}
      <HangingItem
        left="52%"
        stringLength={115}
        duration="6.8s"
        delay="-4.2s"
        swingVariant="left"
        className="hero-deco-desktop-only"
      >
        <MiniEnvelope size={38} />
      </HangingItem>

      {/* 6. Center Tiny Golden Star */}
      <HangingItem
        left="44%"
        stringLength={135}
        duration="7.2s"
        delay="-1.2s"
        swingVariant="right"
        className="hero-deco-desktop-only"
      >
        <GoldenStar size={22} />
      </HangingItem>

      <div
        className="hero-floating-item hero-twinkle hero-deco-desktop-only"
        style={{ left: "49.5%", top: "190px", animationDelay: "-1.5s" }}
      >
        <Sparkle size={14} color="#ECC254" />
      </div>

      {/* ── TOP-RIGHT HANGING & FLOATING ───────────────────────────── */}
      {/* 7. Right Golden Star (visible on mobile too) */}
      <HangingItem
        right="4%"
        stringLength={70}
        duration="5.8s"
        delay="-2.2s"
        swingVariant="left"
        className="hero-deco-mobile-compact"
      >
        <GoldenStar size={26} />
      </HangingItem>

      {/* 8. Right Cream / Champagne Gold Gift Box */}
      <HangingItem
        right="8.5%"
        stringLength={120}
        duration="7.8s"
        delay="-3.6s"
        swingVariant="right"
        className="hero-deco-desktop-only"
      >
        <CreamGiftBox size={50} />
      </HangingItem>

      {/* 9. Right Rose-Gold Hanging Heart */}
      <HangingItem
        right="14%"
        stringLength={150}
        duration="6.6s"
        delay="-1.4s"
        swingVariant="left"
        className="hero-deco-desktop-only"
      >
        <HangingHeart size={32} variant="gold" />
      </HangingItem>

      {/* Floating Sparkles in Top-Right space */}
      <div
        className="hero-floating-item hero-twinkle hero-deco-desktop-only"
        style={{ right: "6%", top: "205px", animationDelay: "-2.8s" }}
      >
        <Sparkle size={16} color="#ECC254" />
      </div>
      <div
        className="hero-floating-item hero-float-b hero-deco-desktop-only"
        style={{ right: "12%", top: "135px", animationDelay: "-1.2s" }}
      >
        <Sparkle size={13} color="#ECC254" />
      </div>

      {/* ── SIDE EDGES & LOWER FLOATING ELEMENTS ───────────────────── */}
      {/* Far Left Rose Blossom */}
      <div
        className="hero-floating-item hero-float-a hero-deco-desktop-only"
        style={{ left: "2%", top: "42%", animationDelay: "-0.9s" }}
      >
        <RoseBlossom size={28} />
      </div>

      {/* Far Right Curled Ribbon Streamer */}
      <div
        className="hero-floating-item hero-float-b hero-deco-desktop-only"
        style={{ right: "2%", top: "36%", animationDelay: "-2.7s" }}
      >
        <RibbonStreamer width={22} height={46} />
      </div>

      {/* Far Right Rose Blossom */}
      <div
        className="hero-floating-item hero-float-a hero-deco-desktop-only"
        style={{ right: "2.5%", top: "64%", animationDelay: "-4.3s" }}
      >
        <RoseBlossom size={26} />
      </div>

      {/* Subtle Confetti Dots in Peripheral Margins */}
      <div
        className="hero-floating-item hero-float-b hero-deco-desktop-only"
        style={{
          left: "1.8%",
          top: "60%",
          width: "6px",
          height: "6px",
          borderRadius: "50%",
          backgroundColor: "#D4AF37",
          opacity: 0.5,
        }}
      />
      <div
        className="hero-floating-item hero-float-a hero-deco-desktop-only"
        style={{
          left: "15%",
          top: "30%",
          width: "5px",
          height: "5px",
          borderRadius: "50%",
          backgroundColor: "#A85A64",
          opacity: 0.45,
        }}
      />
      <div
        className="hero-floating-item hero-float-b hero-deco-desktop-only"
        style={{
          right: "1.5%",
          top: "52%",
          width: "6px",
          height: "6px",
          borderRadius: "50%",
          backgroundColor: "#A85A64",
          opacity: 0.4,
        }}
      />
      <div
        className="hero-floating-item hero-float-a hero-deco-desktop-only"
        style={{
          right: "16%",
          top: "26%",
          width: "5px",
          height: "5px",
          borderRadius: "50%",
          backgroundColor: "#D4AF37",
          opacity: 0.5,
        }}
      />
    </div>
  );
}

