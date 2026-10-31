import React from "react";

/* ── Birthday Decorative Objects Around Cards ─────────────────────── */

function SeatedTeddyBear({ size = 66 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size * 1.08}
      viewBox="0 0 60 65"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{ filter: "drop-shadow(0 8px 18px rgba(168,90,100,0.18))" }}
    >
      <defs>
        <radialGradient id="htwSTHead" cx="45%" cy="38%" r="55%">
          <stop offset="0%" stopColor="#EBD7C5" />
          <stop offset="70%" stopColor="#DEBE9E" />
          <stop offset="100%" stopColor="#CDA884" />
        </radialGradient>
        <radialGradient id="htwSTBody" cx="45%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#EBD7C5" />
          <stop offset="75%" stopColor="#DBB793" />
          <stop offset="100%" stopColor="#CA9F76" />
        </radialGradient>
        <linearGradient id="htwSTMuzzle" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF9F2" />
          <stop offset="100%" stopColor="#F5E8D8" />
        </linearGradient>
        <linearGradient id="htwSTBow" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#B76E79" />
          <stop offset="100%" stopColor="#8F4650" />
        </linearGradient>
      </defs>
      {/* Ears */}
      <circle cx="16" cy="14" r="8.5" fill="url(#htwSTHead)" />
      <circle cx="16" cy="14" r="4.8" fill="#F4CBC6" opacity="0.85" />
      <circle cx="44" cy="14" r="8.5" fill="url(#htwSTHead)" />
      <circle cx="44" cy="14" r="4.8" fill="#F4CBC6" opacity="0.85" />
      {/* Body */}
      <ellipse cx="30" cy="42" rx="16" ry="15" fill="url(#htwSTBody)" />
      <ellipse cx="30" cy="43" rx="10" ry="9" fill="#F9EFE6" opacity="0.65" />
      {/* Feet */}
      <ellipse cx="14" cy="52" rx="7.5" ry="5.5" fill="url(#htwSTHead)" />
      <circle cx="14" cy="51.5" r="3.2" fill="#F4CBC6" opacity="0.85" />
      <ellipse cx="46" cy="52" rx="7.5" ry="5.5" fill="url(#htwSTHead)" />
      <circle cx="46" cy="51.5" r="3.2" fill="#F4CBC6" opacity="0.85" />
      {/* Arms */}
      <ellipse cx="15" cy="36" rx="4.5" ry="7" transform="rotate(22 15 36)" fill="url(#htwSTHead)" />
      <ellipse cx="45" cy="36" rx="4.5" ry="7" transform="rotate(-22 45 36)" fill="url(#htwSTHead)" />
      {/* Head */}
      <circle cx="30" cy="22" r="15" fill="url(#htwSTHead)" />
      <ellipse cx="30" cy="25.5" rx="7" ry="5.5" fill="url(#htwSTMuzzle)" />
      <path d="M28 23.5 Q30 22.5 32 23.5 Q30 26 28 23.5 Z" fill="#422920" />
      <path d="M30 25.5 V27.5 M28.5 27.5 Q30 29 31.5 27.5" stroke="#422920" strokeWidth="1" strokeLinecap="round" />
      <circle cx="24.5" cy="19.5" r="2.2" fill="#2E1B14" />
      <circle cx="23.8" cy="18.8" r="0.8" fill="#FFF" />
      <circle cx="35.5" cy="19.5" r="2.2" fill="#2E1B14" />
      <circle cx="34.8" cy="18.8" r="0.8" fill="#FFF" />
      <circle cx="21" cy="24" r="2.8" fill="#E8969A" opacity="0.45" />
      <circle cx="39" cy="24" r="2.8" fill="#E8969A" opacity="0.45" />
      {/* Bow Tie */}
      <path d="M30 33 L24 30.5 V35.5 Z" fill="url(#htwSTBow)" />
      <path d="M30 33 L36 30.5 V35.5 Z" fill="url(#htwSTBow)" />
      <circle cx="30" cy="33" r="2" fill="#D4AF37" />
    </svg>
  );
}

function PastelGiftBox({
  size = 52,
  angle = -7,
}: {
  size?: number;
  angle?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 50 50"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{
        transform: `rotate(${angle}deg)`,
        filter: "drop-shadow(0 8px 16px rgba(168,90,100,0.18))",
      }}
    >
      <defs>
        <linearGradient id="htwBoxPink" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FDF2EE" />
          <stop offset="100%" stopColor="#F5DCD7" />
        </linearGradient>
        <linearGradient id="htwLidPink" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF8F5" />
          <stop offset="100%" stopColor="#F8E2DC" />
        </linearGradient>
        <linearGradient id="htwRibbonRose" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#B76E79" />
          <stop offset="100%" stopColor="#9C5A64" />
        </linearGradient>
      </defs>
      <path d="M25 8 C21 4, 15 4, 18 8 C20 10, 24 9, 25 8 Z" fill="url(#htwRibbonRose)" />
      <path d="M25 8 C29 4, 35 4, 32 8 C30 10, 26 9, 25 8 Z" fill="url(#htwRibbonRose)" />
      <circle cx="25" cy="8" r="2.2" fill="#D4AF37" />
      <rect
        x="8"
        y="17"
        width="34"
        height="30"
        rx="3"
        fill="url(#htwBoxPink)"
        stroke="rgba(168,90,100,0.18)"
        strokeWidth="1"
      />
      <rect x="22" y="17" width="6" height="30" fill="url(#htwRibbonRose)" />
      <rect x="8" y="29" width="34" height="6" fill="url(#htwRibbonRose)" />
      <rect
        x="6"
        y="11"
        width="38"
        height="8"
        rx="2.5"
        fill="url(#htwLidPink)"
        stroke="rgba(168,90,100,0.18)"
        strokeWidth="1"
      />
      <rect x="22" y="11" width="6" height="8" fill="url(#htwRibbonRose)" />
      <line x1="25" y1="11" x2="25" y2="47" stroke="#E599A4" strokeWidth="1" opacity="0.6" />
    </svg>
  );
}

function CreamGiftBox({
  size = 56,
  angle = 8,
}: {
  size?: number;
  angle?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 54 54"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{
        transform: `rotate(${angle}deg)`,
        filter: "drop-shadow(0 8px 18px rgba(212,175,55,0.22))",
      }}
    >
      <defs>
        <linearGradient id="htwCreamBox" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFDFB" />
          <stop offset="100%" stopColor="#F7EFE4" />
        </linearGradient>
        <linearGradient id="htwCreamLid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#F9F3EA" />
        </linearGradient>
        <linearGradient id="htwGoldRibbon" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F6E4A6" />
          <stop offset="50%" stopColor="#D4AF37" />
          <stop offset="100%" stopColor="#AA8214" />
        </linearGradient>
      </defs>
      <path d="M27 9 C23 4, 15 5, 19 10 C22 12, 26 10, 27 9 Z" fill="url(#htwGoldRibbon)" />
      <path d="M27 9 C31 4, 39 5, 35 10 C32 12, 28 10, 27 9 Z" fill="url(#htwGoldRibbon)" />
      <circle cx="27" cy="9" r="2.5" fill="#FFE599" />
      <rect
        x="9"
        y="19"
        width="36"
        height="32"
        rx="3"
        fill="url(#htwCreamBox)"
        stroke="rgba(212,175,55,0.25)"
        strokeWidth="1"
      />
      <rect x="24" y="19" width="6" height="32" fill="url(#htwGoldRibbon)" />
      <rect
        x="7"
        y="12"
        width="40"
        height="9"
        rx="2.5"
        fill="url(#htwCreamLid)"
        stroke="rgba(212,175,55,0.25)"
        strokeWidth="1"
      />
      <rect x="24" y="12" width="6" height="9" fill="url(#htwGoldRibbon)" />
      <line x1="27" y1="12" x2="27" y2="51" stroke="#FFF7D6" strokeWidth="1" opacity="0.8" />
    </svg>
  );
}

function FloatingPolaroid({
  size = 54,
  angle = -7,
}: {
  size?: number;
  angle?: number;
}) {
  return (
    <svg
      width={size}
      height={size * 1.15}
      viewBox="0 0 54 62"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{
        transform: `rotate(${angle}deg)`,
        filter: "drop-shadow(0 10px 22px rgba(168,90,100,0.2))",
      }}
    >
      <defs>
        <linearGradient id="htwPolPhoto" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FEECE8" />
          <stop offset="50%" stopColor="#F9D4D7" />
          <stop offset="100%" stopColor="#ECC2C6" />
        </linearGradient>
      </defs>
      <rect
        x="2"
        y="2"
        width="50"
        height="58"
        rx="4"
        fill="#FFFDFB"
        stroke="rgba(168,90,100,0.16)"
        strokeWidth="1"
      />
      <rect x="6" y="6" width="42" height="38" rx="2" fill="url(#htwPolPhoto)" />
      <path
        d="M27 21 C25 18, 19 19, 20 24 C20.5 28, 27 33, 27 33 C27 33, 33.5 28, 34 24 C35 19, 29 18, 27 21 Z"
        fill="#A85A64"
        opacity="0.65"
      />
      <rect
        x="19"
        y="0"
        width="16"
        height="6"
        rx="1"
        fill="#F4CED2"
        opacity="0.85"
        transform="rotate(-4 27 3)"
      />
    </svg>
  );
}

function RoseBlossom({
  size = 36,
  angle = 12,
}: {
  size?: number;
  angle?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{
        transform: `rotate(${angle}deg)`,
        filter: "drop-shadow(0 6px 12px rgba(168,90,100,0.18))",
      }}
    >
      <defs>
        <radialGradient id="htwRoseGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FCE7E9" />
          <stop offset="55%" stopColor="#EAA4AC" />
          <stop offset="100%" stopColor="#C46E79" />
        </radialGradient>
      </defs>
      <path d="M10 11 C6 8, 5 15, 10 15 C13 15, 12 9, 10 11 Z" fill="#B2C2A8" opacity="0.85" />
      <path d="M26 25 C29 28, 30 21, 26 21 C23 21, 24 27, 26 25 Z" fill="#B2C2A8" opacity="0.85" />
      <circle cx="18" cy="18" r="11" fill="url(#htwRoseGrad)" />
      <path
        d="M12 14 C14 10, 22 10, 24 14 C26 20, 19 23, 18 23 C17 23, 10 20, 12 14 Z"
        fill="#FDECEE"
        opacity="0.75"
      />
      <path
        d="M15 17 C16 13, 20 13, 21 17 C22 20, 19 21, 18 21 C17 21, 14 20, 15 17 Z"
        fill="#C46E79"
        opacity="0.65"
      />
      <circle cx="18" cy="18" r="3" fill="#FFF0F2" />
    </svg>
  );
}

function FloatingHeart({
  size = 32,
  variant = "blush",
  angle = 10,
}: {
  size?: number;
  variant?: "blush" | "gold";
  angle?: number;
}) {
  const isBlush = variant === "blush";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{
        transform: `rotate(${angle}deg)`,
        filter: isBlush
          ? "drop-shadow(0 6px 14px rgba(168,90,100,0.22))"
          : "drop-shadow(0 6px 14px rgba(212,175,55,0.25))",
      }}
    >
      <defs>
        <linearGradient id={`htwHHeart_${variant}`} x1="0.2" y1="0" x2="0.8" y2="1">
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
      <path
        d="M18 10 C14 4, 3 6, 4 16 C5 24, 18 33, 18 33 C18 33, 31 24, 32 16 C33 6, 22 4, 18 10 Z"
        fill={`url(#htwHHeart_${variant})`}
      />
      <ellipse
        cx="11"
        cy="14"
        rx="4"
        ry="2.2"
        transform="rotate(-30 11 14)"
        fill="#FFFFFF"
        opacity="0.45"
      />
    </svg>
  );
}

function FloatingEnvelope({
  size = 38,
  angle = 12,
}: {
  size?: number;
  angle?: number;
}) {
  return (
    <svg
      width={size}
      height={size * 0.85}
      viewBox="0 0 42 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{
        transform: `rotate(${angle}deg)`,
        filter: "drop-shadow(0 6px 14px rgba(168,90,100,0.18))",
      }}
    >
      <defs>
        <linearGradient id="htwEnvGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFDFB" />
          <stop offset="100%" stopColor="#F6ECE1" />
        </linearGradient>
      </defs>
      <rect
        x="3"
        y="4"
        width="36"
        height="26"
        rx="2.5"
        fill="url(#htwEnvGrad)"
        stroke="rgba(168,90,100,0.2)"
        strokeWidth="1"
      />
      <path d="M3 30 L16 17 M39 30 L26 17" stroke="rgba(168,90,100,0.18)" strokeWidth="1" />
      <path d="M3 5 L21 18 L39 5" fill="#FAF1E6" stroke="rgba(168,90,100,0.2)" strokeWidth="1" />
      <circle cx="21" cy="18" r="3.8" fill="#A85A64" />
      <path
        d="M21 16.5 C20 15, 17.5 15.5, 18 17.5 C18.5 19, 21 20.5, 21 20.5 C21 20.5, 23.5 19, 24 17.5 C24.5 15.5, 22 15, 21 16.5 Z"
        fill="#FFE8E8"
      />
    </svg>
  );
}

function CurledRibbon({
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
      viewBox="0 0 28 54"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{ filter: "drop-shadow(0 4px 8px rgba(168,90,100,0.14))" }}
    >
      <defs>
        <linearGradient id="htwRibbonCurl" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ECC2B9" />
          <stop offset="50%" stopColor="#D48690" />
          <stop offset="100%" stopColor="#A85A64" />
        </linearGradient>
      </defs>
      <path
        d="M14 0 C22 8, 24 16, 12 22 C2 27, 4 36, 16 40 C24 43, 22 50, 14 54"
        stroke="url(#htwRibbonCurl)"
        strokeWidth="3.2"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

function GoldenSparkle({
  size = 18,
  color = "#ECC254",
}: {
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
      aria-hidden="true"
      style={{ filter: `drop-shadow(0 0 5px ${color})` }}
    >
      <path
        d="M10 0 C10 6, 14 10, 20 10 C14 10, 10 14, 10 20 C10 14, 6 10, 0 10 C6 10, 10 6, 10 0 Z"
        fill={color}
      />
    </svg>
  );
}

function RosePetal({
  size = 16,
  angle = 24,
}: {
  size?: number;
  angle?: number;
}) {
  return (
    <svg
      width={size}
      height={size * 1.2}
      viewBox="0 0 16 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{
        transform: `rotate(${angle}deg)`,
        filter: "drop-shadow(0 3px 6px rgba(168,90,100,0.15))",
      }}
    >
      <defs>
        <linearGradient id="htwPetalGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FBDADB" />
          <stop offset="100%" stopColor="#E69FA7" />
        </linearGradient>
      </defs>
      <path
        d="M8 0 C14 6, 16 14, 10 19 C4 22, 0 14, 6 6 Z"
        fill="url(#htwPetalGrad)"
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

/* ── Main Component ───────────────────────────────────────────────── */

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

        .how-deco-item {
          position: absolute;
          display: flex;
          align-items: center;
          justify-content: center;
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
        @keyframes howFloatA {
          0%, 100% {
            transform: translateY(0px) rotate(0deg);
          }
          50% {
            transform: translateY(-6px) rotate(2deg);
          }
        }

        @keyframes howFloatB {
          0%, 100% {
            transform: translateY(0px) rotate(0deg);
          }
          50% {
            transform: translateY(6px) rotate(-2deg);
          }
        }

        @keyframes howFloatSlow {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-8px);
          }
        }

        @keyframes howTwinkle {
          0%, 100% {
            opacity: 0.35;
            transform: scale(0.85);
          }
          50% {
            opacity: 0.85;
            transform: scale(1.15);
          }
        }

        .how-anim-float-a {
          animation: howFloatA 6.8s ease-in-out infinite;
        }

        .how-anim-float-b {
          animation: howFloatB 7.5s ease-in-out infinite;
        }

        .how-anim-float-slow {
          animation: howFloatSlow 8.5s ease-in-out infinite;
        }

        .how-anim-twinkle {
          animation: howTwinkle 3.6s ease-in-out infinite;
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
          .how-anim-float-a,
          .how-anim-float-b,
          .how-anim-float-slow,
          .how-anim-twinkle {
            animation: none !important;
          }
        }
      `}</style>

      {/* ── 1. UPPER-RIGHT OPEN SPACE (Across from left-aligned heading) ── */}
      {/* Floating Polaroid photo */}
      <div
        className="how-deco-item how-anim-float-a how-deco-desktop-only"
        style={{
          right: "max(36px, calc((100% - 1200px) / 2 + 70px))",
          top: "45px",
          animationDelay: "-1.5s",
        }}
      >
        <FloatingPolaroid size={52} angle={-6} />
      </div>

      {/* Rose blossom next to polaroid */}
      <div
        className="how-deco-item how-anim-float-b how-deco-desktop-only"
        style={{
          right: "max(24px, calc((100% - 1200px) / 2 + 15px))",
          top: "105px",
          animationDelay: "-3.2s",
        }}
      >
        <RoseBlossom size={34} angle={14} />
      </div>

      {/* Floating 3D Heart */}
      <div
        className="how-deco-item how-anim-float-slow how-deco-desktop-only"
        style={{
          right: "max(85px, calc((100% - 1200px) / 2 + 185px))",
          top: "75px",
          animationDelay: "-2.1s",
        }}
      >
        <FloatingHeart size={30} variant="blush" angle={8} />
      </div>

      {/* Golden Sparkles in upper right */}
      <div
        className="how-deco-item how-anim-twinkle how-deco-desktop-only"
        style={{
          right: "max(140px, calc((100% - 1200px) / 2 + 270px))",
          top: "55px",
          animationDelay: "-0.8s",
        }}
      >
        <GoldenSparkle size={16} color="#ECC254" />
      </div>
      <div
        className="how-deco-item how-anim-twinkle how-deco-desktop-only"
        style={{
          right: "max(50px, calc((100% - 1200px) / 2 + 120px))",
          top: "140px",
          animationDelay: "-2.4s",
        }}
      >
        <GoldenSparkle size={13} color="#D4AF37" />
      </div>

      {/* ── 2. LEFT EDGE SURROUNDINGS (Beside Card 01) ─────────────── */}
      {/* Cute Seated Teddy Bear */}
      <div
        className="how-deco-item how-anim-float-slow how-deco-desktop-only"
        style={{
          left: "max(8px, calc((100% - 1200px) / 2 - 76px))",
          top: "330px",
          animationDelay: "-2.7s",
        }}
      >
        <SeatedTeddyBear size={64} />
      </div>

      {/* Pastel Pink Gift Box */}
      <div
        className="how-deco-item how-anim-float-a how-deco-desktop-only"
        style={{
          left: "max(12px, calc((100% - 1200px) / 2 - 68px))",
          top: "450px",
          animationDelay: "-4.5s",
        }}
      >
        <PastelGiftBox size={50} angle={-8} />
      </div>

      {/* Rose Blossom arrangement */}
      <div
        className="how-deco-item how-anim-float-b how-deco-desktop-only"
        style={{
          left: "max(16px, calc((100% - 1200px) / 2 - 45px))",
          top: "240px",
          animationDelay: "-1.1s",
        }}
      >
        <RoseBlossom size={32} angle={-15} />
      </div>

      {/* Golden sparkle on left edge */}
      <div
        className="how-deco-item how-anim-twinkle how-deco-desktop-only"
        style={{
          left: "max(24px, calc((100% - 1200px) / 2 - 30px))",
          top: "410px",
          animationDelay: "-1.8s",
        }}
      >
        <GoldenSparkle size={15} color="#ECC254" />
      </div>

      {/* Floating Heart near left */}
      <div
        className="how-deco-item how-anim-float-b how-deco-desktop-only"
        style={{
          left: "max(18px, calc((100% - 1200px) / 2 - 40px))",
          top: "525px",
          animationDelay: "-3.5s",
        }}
      >
        <FloatingHeart size={26} variant="blush" angle={12} />
      </div>

      {/* ── 3. RIGHT EDGE SURROUNDINGS (Beside Card 04) ────────────── */}
      {/* Cream / Champagne Gold Gift Box */}
      <div
        className="how-deco-item how-anim-float-slow how-deco-desktop-only"
        style={{
          right: "max(10px, calc((100% - 1200px) / 2 - 72px))",
          top: "350px",
          animationDelay: "-3.6s",
        }}
      >
        <CreamGiftBox size={52} angle={9} />
      </div>

      {/* Floating Polaroid on right */}
      <div
        className="how-deco-item how-anim-float-b how-deco-desktop-only"
        style={{
          right: "max(16px, calc((100% - 1200px) / 2 - 60px))",
          top: "450px",
          animationDelay: "-2.3s",
        }}
      >
        <FloatingPolaroid size={48} angle={10} />
      </div>

      {/* Rose arrangement on right */}
      <div
        className="how-deco-item how-anim-float-a how-deco-desktop-only"
        style={{
          right: "max(14px, calc((100% - 1200px) / 2 - 50px))",
          top: "250px",
          animationDelay: "-0.6s",
        }}
      >
        <RoseBlossom size={32} angle={20} />
      </div>

      {/* Floating Rose-Gold Heart on right edge */}
      <div
        className="how-deco-item how-anim-float-b how-deco-desktop-only"
        style={{
          right: "max(20px, calc((100% - 1200px) / 2 - 45px))",
          top: "540px",
          animationDelay: "-2.9s",
        }}
      >
        <FloatingHeart size={28} variant="gold" angle={-12} />
      </div>

      {/* Golden sparkle on right edge */}
      <div
        className="how-deco-item how-anim-twinkle how-deco-desktop-only"
        style={{
          right: "max(20px, calc((100% - 1200px) / 2 - 35px))",
          top: "405px",
          animationDelay: "-3.1s",
        }}
      >
        <GoldenSparkle size={14} color="#D4AF37" />
      </div>

      {/* ── 4. EMPTY SPACES BETWEEN STAGGERED CARDS ────────────────── */}
      {/* Subtle floating heart above Card 02 (which is offset down 48px) */}
      <div
        className="how-deco-item how-anim-float-b how-deco-desktop-only"
        style={{
          left: "calc((100% - 1200px) / 2 + 288px)",
          top: "220px",
          animationDelay: "-1.9s",
          opacity: 0.75,
        }}
      >
        <FloatingHeart size={22} variant="blush" angle={-8} />
      </div>

      {/* Subtle mini envelope above Card 04 (which is offset down 48px) */}
      <div
        className="how-deco-item how-anim-float-a how-deco-desktop-only"
        style={{
          left: "calc((100% - 1200px) / 2 + 895px)",
          top: "225px",
          animationDelay: "-3.8s",
          opacity: 0.8,
        }}
      >
        <FloatingEnvelope size={28} angle={10} />
      </div>

      {/* Tiny sparkle between Card 02 and Card 03 */}
      <div
        className="how-deco-item how-anim-twinkle how-deco-desktop-only"
        style={{
          left: "calc((100% - 1200px) / 2 + 590px)",
          top: "215px",
          animationDelay: "-0.5s",
        }}
      >
        <GoldenSparkle size={12} color="#ECC254" />
      </div>

      {/* ── 5. BOTTOM CORNERS & AMBIENT FLORALS ────────────────────── */}
      <CornerGiftFloral side="left" />
      <CornerGiftFloral side="right" />

      {/* Curled ribbon streamer near bottom-left */}
      <div
        className="how-deco-item how-anim-float-b how-deco-desktop-only"
        style={{
          left: "max(24px, calc((100% - 1200px) / 2 - 40px))",
          bottom: "35px",
          animationDelay: "-1.4s",
        }}
      >
        <CurledRibbon width={22} height={48} />
      </div>

      {/* Floating Rose Petal near bottom-left */}
      <div
        className="how-deco-item how-anim-float-a how-deco-desktop-only"
        style={{
          left: "max(45px, calc((100% - 1200px) / 2 + 30px))",
          bottom: "22px",
          animationDelay: "-2.6s",
        }}
      >
        <RosePetal size={16} angle={35} />
      </div>

      {/* Curled ribbon streamer near bottom-right */}
      <div
        className="how-deco-item how-anim-float-a how-deco-desktop-only"
        style={{
          right: "max(24px, calc((100% - 1200px) / 2 - 40px))",
          bottom: "30px",
          animationDelay: "-3.1s",
        }}
      >
        <CurledRibbon width={20} height={44} />
      </div>
      <div
        className="how-deco-item how-anim-float-b how-deco-desktop-only"
        style={{
          right: "max(50px, calc((100% - 1200px) / 2 + 25px))",
          bottom: "20px",
          animationDelay: "-0.8s",
        }}
      >
        <RosePetal size={15} angle={-25} />
      </div>

      {/* Subtle Pastel Confetti Dots in background pockets */}
      <div
        className="how-deco-item how-anim-float-b how-deco-desktop-only"
        style={{
          left: "max(10px, calc((100% - 1200px) / 2 - 55px))",
          top: "180px",
          width: "5px",
          height: "5px",
          borderRadius: "50%",
          backgroundColor: "#D4AF37",
          opacity: 0.45,
        }}
      />
      <div
        className="how-deco-item how-anim-float-a how-deco-desktop-only"
        style={{
          right: "max(12px, calc((100% - 1200px) / 2 - 55px))",
          top: "190px",
          width: "6px",
          height: "6px",
          borderRadius: "50%",
          backgroundColor: "#A85A64",
          opacity: 0.4,
        }}
      />
      <div
        className="how-deco-item how-anim-float-b how-deco-desktop-only"
        style={{
          right: "max(30px, calc((100% - 1200px) / 2 + 220px))",
          top: "160px",
          width: "5px",
          height: "5px",
          borderRadius: "50%",
          backgroundColor: "#D4AF37",
          opacity: 0.4,
        }}
      />
    </div>
  );
}
