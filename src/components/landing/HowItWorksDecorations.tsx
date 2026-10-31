import React from "react";

/* ── Top Hanging Ornaments ────────────────────────────────────────── */

function GoldenStar({ size = 26 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size + 6}
      viewBox="0 0 32 38"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{ filter: "drop-shadow(0 0 8px rgba(229,193,88,0.4))" }}
    >
      <defs>
        <radialGradient id="htwGoldStar" cx="45%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#FFF2BF" />
          <stop offset="45%" stopColor="#ECC254" />
          <stop offset="85%" stopColor="#C49B2A" />
          <stop offset="100%" stopColor="#937217" />
        </radialGradient>
      </defs>
      <circle cx="16" cy="4" r="2.8" stroke="#D4AF37" strokeWidth="1.4" fill="none" />
      <path
        d="M16 8 L18.8 14.8 L26 15.5 L20.5 20.3 L22.2 27.5 L16 23.8 L9.8 27.5 L11.5 20.3 L6 15.5 L13.2 14.8 Z"
        fill="url(#htwGoldStar)"
      />
      <path
        d="M16 8 L16 23.8 L9.8 27.5 L11.5 20.3 L6 15.5 L13.2 14.8 Z"
        fill="#FFFFFF"
        opacity="0.25"
      />
    </svg>
  );
}

function HangingHeart({ size = 32 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size + 6}
      viewBox="0 0 36 42"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{ filter: "drop-shadow(0 6px 14px rgba(168,90,100,0.22))" }}
    >
      <defs>
        <linearGradient id="htwHangHeart" x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="#FBBEC4" />
          <stop offset="60%" stopColor="#E27E8B" />
          <stop offset="100%" stopColor="#B75865" />
        </linearGradient>
      </defs>
      <circle cx="18" cy="4" r="3" stroke="#B76E79" strokeWidth="1.5" fill="none" />
      <path
        d="M18 13.5 C14 8, 4 10, 5 19 C6 26, 18 35, 18 35 C18 35, 30 26, 31 19 C32 10, 22 8, 18 13.5 Z"
        fill="url(#htwHangHeart)"
      />
      <ellipse
        cx="12"
        cy="17"
        rx="3.5"
        ry="2"
        transform="rotate(-30 12 17)"
        fill="#FFFFFF"
        opacity="0.5"
      />
    </svg>
  );
}

function HangingTeddy({ size = 52 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size * 1.15}
      viewBox="0 0 56 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{ filter: "drop-shadow(0 8px 18px rgba(168,90,100,0.18))" }}
    >
      <defs>
        <radialGradient id="htwHHead" cx="45%" cy="38%" r="55%">
          <stop offset="0%" stopColor="#EBD7C5" />
          <stop offset="70%" stopColor="#DEBE9E" />
          <stop offset="100%" stopColor="#CDA884" />
        </radialGradient>
        <radialGradient id="htwHBody" cx="45%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#EBD7C5" />
          <stop offset="75%" stopColor="#DBB793" />
          <stop offset="100%" stopColor="#CA9F76" />
        </radialGradient>
      </defs>
      <circle cx="28" cy="4" r="3.2" stroke="#D4AF37" strokeWidth="1.5" fill="none" />
      <circle cx="15" cy="18" r="8" fill="url(#htwHHead)" />
      <circle cx="15" cy="18" r="4.5" fill="#F4CBC6" opacity="0.85" />
      <circle cx="41" cy="18" r="8" fill="url(#htwHHead)" />
      <circle cx="41" cy="18" r="4.5" fill="#F4CBC6" opacity="0.85" />
      <ellipse cx="28" cy="44" rx="15" ry="14" fill="url(#htwHBody)" />
      <ellipse cx="28" cy="45" rx="9" ry="8" fill="#F9EFE6" opacity="0.6" />
      <circle cx="14" cy="48" r="5" fill="url(#htwHHead)" />
      <circle cx="14" cy="48" r="2.5" fill="#F4CBC6" opacity="0.8" />
      <circle cx="42" cy="48" r="5" fill="url(#htwHHead)" />
      <circle cx="42" cy="48" r="2.5" fill="#F4CBC6" opacity="0.8" />
      <circle cx="28" cy="25" r="14" fill="url(#htwHHead)" />
      <ellipse cx="28" cy="28.5" rx="6.5" ry="5" fill="#FFF9F2" />
      <path d="M26 26.5 Q28 25.5 30 26.5 Q28 29 26 26.5 Z" fill="#422920" />
      <circle cx="23" cy="22.5" r="2" fill="#2E1B14" />
      <circle cx="22.3" cy="21.8" r="0.7" fill="#FFF" />
      <circle cx="33" cy="22.5" r="2" fill="#2E1B14" />
      <circle cx="32.3" cy="21.8" r="0.7" fill="#FFF" />
      <circle cx="20" cy="27" r="2.5" fill="#E8969A" opacity="0.45" />
      <circle cx="36" cy="27" r="2.5" fill="#E8969A" opacity="0.45" />
      <path d="M28 35.5 L23 33 V38 Z" fill="#B76E79" />
      <path d="M28 35.5 L33 33 V38 Z" fill="#B76E79" />
      <circle cx="28" cy="35.5" r="2" fill="#D4AF37" />
    </svg>
  );
}

function HangingPolaroidClip({
  size = 46,
  angle = 6,
}: {
  size?: number;
  angle?: number;
}) {
  return (
    <svg
      width={size}
      height={size * 1.3}
      viewBox="0 0 46 60"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{
        transform: `rotate(${angle}deg)`,
        filter: "drop-shadow(0 8px 16px rgba(168,90,100,0.18))",
      }}
    >
      <defs>
        <linearGradient id="htwPolSunset" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FDB592" />
          <stop offset="60%" stopColor="#F37E88" />
          <stop offset="100%" stopColor="#9C4459" />
        </linearGradient>
      </defs>
      <rect x="20" y="2" width="6" height="9" rx="1.5" fill="#D4AF37" />
      <line x1="23" y1="2" x2="23" y2="11" stroke="#FFF0B3" strokeWidth="1" />
      <rect
        x="3"
        y="9"
        width="40"
        height="48"
        rx="2.5"
        fill="#FFFDFB"
        stroke="rgba(168,90,100,0.18)"
        strokeWidth="0.8"
      />
      <rect x="6" y="12" width="34" height="32" rx="1.5" fill="url(#htwPolSunset)" />
      <circle cx="19" cy="26" r="2.6" fill="#3D1E28" />
      <path d="M16 33 C16 30, 22 30, 22 33 Z" fill="#3D1E28" />
      <circle cx="26" cy="26" r="2.6" fill="#3D1E28" />
      <path d="M23 33 C23 30, 29 30, 29 33 Z" fill="#3D1E28" />
    </svg>
  );
}

function HangingGlowingEnvelope({ size = 44 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 44 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{ filter: "drop-shadow(0 6px 14px rgba(236,194,84,0.35))" }}
    >
      <defs>
        <linearGradient id="htwHEnvGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFDFB" />
          <stop offset="100%" stopColor="#F8E5EB" />
        </linearGradient>
      </defs>
      <circle cx="22" cy="4" r="2.8" stroke="#D4AF37" strokeWidth="1.4" fill="none" />
      <rect
        x="4"
        y="12"
        width="36"
        height="26"
        rx="2.5"
        fill="url(#htwHEnvGrad)"
        stroke="rgba(168,90,100,0.2)"
        strokeWidth="1"
      />
      <path d="M4 36 L17 23 M40 36 L27 23" stroke="rgba(168,90,100,0.18)" strokeWidth="1" />
      <path d="M4 13 L22 26 L40 13" fill="#FAF1E6" stroke="rgba(168,90,100,0.2)" strokeWidth="1" />
      <circle cx="22" cy="25" r="4.2" fill="#E26A78" />
      <path
        d="M22 23.5 C21.2 22.3, 19.5 22.8, 19.8 24.2 C20.2 25.2, 22 26.5, 22 26.5 C22 26.5, 23.8 25.2, 24.2 24.2 C24.5 22.8, 22.8 22.3, 22 23.5 Z"
        fill="#FFF0F2"
      />
    </svg>
  );
}

function GlowingGlassBauble({ size = 48 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size + 10}
      viewBox="0 0 48 58"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{ filter: "drop-shadow(0 0 14px rgba(255,220,120,0.55))" }}
    >
      <defs>
        <radialGradient id="htwBaubleGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="35%" stopColor="#FFF2BF" />
          <stop offset="70%" stopColor="#FFD375" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#FFD375" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="htwGlassSphere" cx="35%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
          <stop offset="45%" stopColor="#FFF2EE" stopOpacity="0.25" />
          <stop offset="85%" stopColor="#F5D0D7" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#E2AAB3" stopOpacity="0.6" />
        </radialGradient>
      </defs>
      <circle cx="24" cy="5" r="3.5" stroke="#D4AF37" strokeWidth="1.5" fill="none" />
      <rect x="20" y="8" width="8" height="5" rx="1.5" fill="#D4AF37" />
      <circle
        cx="24"
        cy="33"
        r="22"
        fill="url(#htwGlassSphere)"
        stroke="rgba(255,255,255,0.7)"
        strokeWidth="1"
      />
      <circle cx="24" cy="33" r="16" fill="url(#htwBaubleGlow)" />
      <path
        d="M24 25 L25.8 30 L31 30.5 L27 34 L28.2 39 L24 36.2 L19.8 39 L21 34 L17 30.5 L22.2 30 Z"
        fill="#ECC254"
      />
      <ellipse
        cx="17"
        cy="23"
        rx="4.5"
        ry="2.5"
        transform="rotate(-35 17 23)"
        fill="#FFFFFF"
        opacity="0.8"
      />
    </svg>
  );
}

function CurledRibbonStreamer({
  width = 24,
  height = 54,
}: {
  width?: number;
  height?: number;
}) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 54"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{ filter: "drop-shadow(0 4px 8px rgba(168,90,100,0.14))" }}
    >
      <defs>
        <linearGradient id="htwCurledRibbonGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F8C4CC" />
          <stop offset="50%" stopColor="#E27E8B" />
          <stop offset="100%" stopColor="#B75865" />
        </linearGradient>
      </defs>
      <path
        d="M12 0 C20 8, 22 16, 10 22 C1 27, 3 36, 14 40 C22 43, 20 50, 12 54"
        stroke="url(#htwCurledRibbonGrad)"
        strokeWidth="3.2"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

/* ── Bottom Corner Florals & Gift Boxes ───────────────────────────── */

function CornerGiftFloral({ side = "left" }: { side?: "left" | "right" }) {
  const isLeft = side === "left";
  return (
    <div
      className={`how-corner-gift-floral ${
        isLeft ? "how-corner-left" : "how-corner-right"
      }`}
      aria-hidden="true"
    >
      <svg
        width="220"
        height="180"
        viewBox="0 0 220 180"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{
          transform: isLeft ? "none" : "scaleX(-1)",
          filter: "drop-shadow(0 14px 28px rgba(168,90,100,0.22))",
        }}
      >
        <defs>
          <linearGradient id={`cgBox_${side}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFF7F5" />
            <stop offset="60%" stopColor="#FDE3DD" />
            <stop offset="100%" stopColor="#F7CCD4" />
          </linearGradient>
          <linearGradient id={`cgRibbon_${side}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E599A4" />
            <stop offset="50%" stopColor="#C96876" />
            <stop offset="100%" stopColor="#9C4453" />
          </linearGradient>
          <linearGradient id={`cgSmallBox_${side}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#F9E6E9" />
          </linearGradient>
        </defs>

        {/* Baby's breath foliage behind box */}
        <g opacity="0.95">
          <path
            d="M30 110 Q50 60 90 70 M60 80 Q80 40 120 50 M80 90 Q110 50 140 75"
            stroke="#9BB095"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle cx="90" cy="70" r="4.5" fill="#FFFFFF" />
          <circle cx="90" cy="70" r="1.8" fill="#FADCE0" />
          <circle cx="120" cy="50" r="4.2" fill="#FFFFFF" />
          <circle cx="120" cy="50" r="1.6" fill="#FADCE0" />
          <circle cx="140" cy="75" r="4" fill="#FFFFFF" />
          <circle cx="70" cy="55" r="3.5" fill="#FFFFFF" />
          <circle cx="100" cy="45" r="3.8" fill="#FFFFFF" />
          <circle cx="50" cy="75" r="3.2" fill="#FFFFFF" />
        </g>

        {/* Small Companion Box */}
        <g transform="translate(130, 115) rotate(12)">
          <rect
            x="0"
            y="10"
            width="54"
            height="44"
            rx="4"
            fill={`url(#cgSmallBox_${side})`}
            stroke="rgba(168,90,100,0.2)"
            strokeWidth="1"
          />
          <rect x="22" y="10" width="10" height="44" fill={`url(#cgRibbon_${side})`} />
          <rect x="0" y="26" width="54" height="8" fill={`url(#cgRibbon_${side})`} />
          <rect
            x="-3"
            y="4"
            width="60"
            height="10"
            rx="3"
            fill="#FFFFFF"
            stroke="rgba(168,90,100,0.2)"
            strokeWidth="1"
          />
          <rect x="22" y="4" width="10" height="10" fill={`url(#cgRibbon_${side})`} />
          <circle cx="27" cy="4" r="3" fill="#D4AF37" />
        </g>

        {/* Big Romantic Main Gift Box */}
        <g transform="translate(15, 60) rotate(-6)">
          <rect
            x="10"
            y="30"
            width="105"
            height="80"
            rx="6"
            fill={`url(#cgBox_${side})`}
            stroke="rgba(168,90,100,0.22)"
            strokeWidth="1.2"
          />
          <rect x="52" y="30" width="20" height="80" fill={`url(#cgRibbon_${side})`} />
          <line x1="62" y1="30" x2="62" y2="110" stroke="#FFF2F4" strokeWidth="1.2" opacity="0.6" />
          <rect x="10" y="62" width="105" height="16" fill={`url(#cgRibbon_${side})`} />
          <line x1="10" y1="70" x2="115" y2="70" stroke="#FFF2F4" strokeWidth="1.2" opacity="0.6" />

          {/* Lid */}
          <rect
            x="5"
            y="14"
            width="115"
            height="20"
            rx="5"
            fill="#FFFDFD"
            stroke="rgba(168,90,100,0.22)"
            strokeWidth="1.2"
          />
          <rect x="52" y="14" width="20" height="20" fill={`url(#cgRibbon_${side})`} />

          {/* Large Bow */}
          <path
            d="M62 14 C48 0, 22 4, 38 18 C46 24, 56 18, 62 14 Z"
            fill={`url(#cgRibbon_${side})`}
          />
          <path
            d="M62 14 C76 0, 102 4, 86 18 C78 24, 68 18, 62 14 Z"
            fill={`url(#cgRibbon_${side})`}
          />
          <circle cx="62" cy="14" r="5.5" fill="#9C4453" />
          <circle cx="62" cy="14" r="3" fill="#D4AF37" />

          {/* Ribbon strands */}
          <path
            d="M62 18 C52 35, 30 45, 15 42"
            stroke={`url(#cgRibbon_${side})`}
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M62 18 C74 38, 92 50, 105 48"
            stroke={`url(#cgRibbon_${side})`}
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
          />
        </g>

        {/* Scattered Rose Petals */}
        <ellipse
          cx="115"
          cy="162"
          rx="9"
          ry="5"
          transform="rotate(-15 115 162)"
          fill="#F4BAC2"
          opacity="0.85"
        />
        <ellipse
          cx="145"
          cy="168"
          rx="8"
          ry="4.5"
          transform="rotate(25 145 168)"
          fill="#E896A2"
          opacity="0.85"
        />
        <ellipse
          cx="85"
          cy="165"
          rx="7"
          ry="4"
          transform="rotate(10 85 165)"
          fill="#F8CBD2"
          opacity="0.9"
        />
      </svg>
    </div>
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
      className={`how-hanging-item how-swing-${swingVariant} ${className}`}
      style={{
        left,
        right,
        animationDuration: duration,
        animationDelay: delay,
      }}
    >
      <div
        className="how-hanging-string"
        style={{ height: `${stringLength}px` }}
      />
      <div className="how-hanging-ornament">{children}</div>
    </div>
  );
}

/* ── Main HowItWorksDecorations Component ─────────────────────────── */

export function HowItWorksDecorations() {
  return (
    <div className="how-decorations" aria-hidden="true">
      <style>{`
        .how-decorations {
          position: absolute;
          inset: 0;
          pointer-events: none;
          overflow: hidden;
          z-index: 0;
        }

        .how-hanging-item {
          position: absolute;
          top: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          transform-origin: top center;
        }

        .how-hanging-string {
          width: 1px;
          background: linear-gradient(
            180deg,
            rgba(212, 175, 55, 0.45) 0%,
            rgba(168, 90, 100, 0.35) 100%
          );
        }

        .how-hanging-ornament {
          display: flex;
          align-items: center;
          justify-content: center;
          margin-top: -2px;
        }

        .how-floating-dot {
          position: absolute;
          border-radius: 50%;
        }

        .how-corner-gift-floral {
          position: absolute;
          bottom: -15px;
          pointer-events: none;
          z-index: 1;
        }

        .how-corner-left {
          left: -20px;
        }

        .how-corner-right {
          right: -20px;
        }

        /* ── Animations ────────────────────────────────────────── */
        @keyframes howSwingL {
          0% {
            transform: rotate(-2.5deg);
          }
          100% {
            transform: rotate(2.5deg);
          }
        }

        @keyframes howSwingR {
          0% {
            transform: rotate(2.2deg);
          }
          100% {
            transform: rotate(-2.2deg);
          }
        }

        @keyframes howFloatGentle {
          0%, 100% {
            transform: translateY(0px) rotate(0deg);
          }
          50% {
            transform: translateY(-6px) rotate(2deg);
          }
        }

        @keyframes howSparkleGlow {
          0%, 100% {
            opacity: 0.35;
            transform: scale(0.85);
          }
          50% {
            opacity: 0.85;
            transform: scale(1.15);
          }
        }

        .how-swing-left {
          animation: howSwingL ease-in-out infinite alternate;
        }

        .how-swing-right {
          animation: howSwingR ease-in-out infinite alternate;
        }

        .how-float-gentle {
          animation: howFloatGentle 6.5s ease-in-out infinite;
        }

        .how-sparkle-glow {
          animation: howSparkleGlow 3.5s ease-in-out infinite;
        }

        /* ── Responsive visibility ────────────────────────────── */
        .how-deco-desktop-only {
          display: none;
        }

        @media (min-width: 1024px) {
          .how-deco-desktop-only {
            display: flex;
          }
        }

        @media (max-width: 767px) {
          .how-corner-gift-floral {
            transform: scale(0.65);
            transform-origin: bottom center;
          }
          .how-corner-left {
            left: -50px;
            bottom: -30px;
          }
          .how-corner-right {
            right: -50px;
            bottom: -30px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .how-swing-left,
          .how-swing-right,
          .how-float-gentle,
          .how-sparkle-glow {
            animation: none !important;
          }
        }
      `}</style>

      {/* ── TOP HANGING ORNAMENTS ───────────────────────────────────── */}
      {/* 1. Far Left Star */}
      <HangingItem
        left="3.5%"
        stringLength={70}
        duration="5.6s"
        delay="-1.2s"
        swingVariant="left"
        className="how-deco-desktop-only"
      >
        <GoldenStar size={24} />
      </HangingItem>

      {/* 2. Left Hanging Heart */}
      <HangingItem
        left="8%"
        stringLength={115}
        duration="6.8s"
        delay="-3.4s"
        swingVariant="right"
        className="how-deco-desktop-only"
      >
        <HangingHeart size={30} />
      </HangingItem>

      {/* 3. Left Ribbon Streamer */}
      <div
        className="how-hanging-item how-swing-left how-deco-desktop-only"
        style={{ left: "19%", top: 0, animationDuration: "7.2s", animationDelay: "-0.8s" }}
      >
        <CurledRibbonStreamer width={22} height={52} />
      </div>

      {/* 4. Hanging Teddy Bear (above Card 01 / 02 gap) */}
      <HangingItem
        left="37%"
        stringLength={80}
        duration="8.2s"
        delay="-2.5s"
        swingVariant="right"
        className="how-deco-desktop-only"
      >
        <HangingTeddy size={50} />
      </HangingItem>

      {/* 5. Hanging Polaroid with Clip (above Card 01 / 02 gap) */}
      <HangingItem
        left="45%"
        stringLength={130}
        duration="7.4s"
        delay="-4.1s"
        swingVariant="left"
        className="how-deco-desktop-only"
      >
        <HangingPolaroidClip size={44} angle={6} />
      </HangingItem>

      {/* 6. Center Golden Star */}
      <HangingItem
        left="53.5%"
        stringLength={75}
        duration="6.2s"
        delay="-1.6s"
        swingVariant="right"
        className="how-deco-desktop-only"
      >
        <GoldenStar size={24} />
      </HangingItem>

      {/* 7. Center Hanging Glowing Envelope */}
      <HangingItem
        left="59.5%"
        stringLength={118}
        duration="7.0s"
        delay="-3.8s"
        swingVariant="left"
        className="how-deco-desktop-only"
      >
        <HangingGlowingEnvelope size={42} />
      </HangingItem>

      {/* 8. Glowing Glass Bauble with Star */}
      <HangingItem
        left="68.5%"
        stringLength={105}
        duration="8.0s"
        delay="-2.2s"
        swingVariant="right"
        className="how-deco-desktop-only"
      >
        <GlowingGlassBauble size={46} />
      </HangingItem>

      {/* 9. 3D Hanging Heart (above Card 03 / 04) */}
      <HangingItem
        left="76.5%"
        stringLength={95}
        duration="6.5s"
        delay="-1.9s"
        swingVariant="left"
        className="how-deco-desktop-only"
      >
        <HangingHeart size={28} />
      </HangingItem>

      {/* 10. Golden Star */}
      <HangingItem
        left="83.5%"
        stringLength={80}
        duration="5.8s"
        delay="-3.1s"
        swingVariant="right"
        className="how-deco-desktop-only"
      >
        <GoldenStar size={24} />
      </HangingItem>

      {/* 11. Hanging Polaroid on Right */}
      <HangingItem
        left="91.5%"
        stringLength={125}
        duration="7.2s"
        delay="-0.6s"
        swingVariant="left"
        className="how-deco-desktop-only"
      >
        <HangingPolaroidClip size={42} angle={-5} />
      </HangingItem>

      {/* 12. Far Right Star */}
      <HangingItem
        right="3.5%"
        stringLength={70}
        duration="5.4s"
        delay="-2.8s"
        swingVariant="right"
        className="how-deco-desktop-only"
      >
        <GoldenStar size={24} />
      </HangingItem>

      {/* Curled Ribbon Streamer on Far Right */}
      <div
        className="how-hanging-item how-swing-left how-deco-desktop-only"
        style={{ right: "1.5%", top: 0, animationDuration: "6.8s", animationDelay: "-3.5s" }}
      >
        <CurledRibbonStreamer width={22} height={56} />
      </div>

      {/* ── BOTTOM CORNERS: GIFTS & FLORALS ────────────────────────── */}
      <CornerGiftFloral side="left" />
      <CornerGiftFloral side="right" />

      {/* ── FLOATING HEARTS & SPARKLES ─────────────────────────────── */}
      <div
        className="how-floating-dot how-sparkle-glow how-deco-desktop-only"
        style={{
          left: "28%",
          top: "140px",
          width: "7px",
          height: "7px",
          backgroundColor: "#ECC254",
          boxShadow: "0 0 8px #ECC254",
        }}
      />
      <div
        className="how-floating-dot how-sparkle-glow how-deco-desktop-only"
        style={{
          left: "49%",
          top: "185px",
          width: "6px",
          height: "6px",
          backgroundColor: "#E26A78",
          boxShadow: "0 0 6px #E26A78",
        }}
      />
      <div
        className="how-floating-dot how-sparkle-glow how-deco-desktop-only"
        style={{
          left: "64%",
          top: "160px",
          width: "7px",
          height: "7px",
          backgroundColor: "#ECC254",
          boxShadow: "0 0 8px #ECC254",
        }}
      />
      <div
        className="how-floating-dot how-sparkle-glow how-deco-desktop-only"
        style={{
          right: "24%",
          top: "135px",
          width: "6px",
          height: "6px",
          backgroundColor: "#E26A78",
          boxShadow: "0 0 6px #E26A78",
        }}
      />
    </div>
  );
}
