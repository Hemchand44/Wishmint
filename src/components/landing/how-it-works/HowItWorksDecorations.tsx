import React from "react";

/* ── Decorative SVG Components ────────────────────────────────────── */

function BottomGiftBox({ className = "" }: { className?: string }) {
  return (
    <svg
      width="90"
      height="75"
      viewBox="0 0 90 75"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      style={{ filter: "drop-shadow(0 8px 18px rgba(168,90,100,0.22))" }}
    >
      <defs>
        <linearGradient id="bgBox" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FDECEF" />
          <stop offset="100%" stopColor="#F6CCD2" />
        </linearGradient>
        <linearGradient id="bgLid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF4F5" />
          <stop offset="100%" stopColor="#F8D3D9" />
        </linearGradient>
        <linearGradient id="bgRibbon" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF5D6" />
          <stop offset="50%" stopColor="#ECC254" />
          <stop offset="100%" stopColor="#C49B2A" />
        </linearGradient>
      </defs>
      {/* Box Body */}
      <rect x="14" y="26" width="62" height="45" rx="4" fill="url(#bgBox)" stroke="rgba(168,90,100,0.18)" strokeWidth="1" />
      {/* Vertical Ribbon */}
      <rect x="38" y="26" width="14" height="45" fill="url(#bgRibbon)" />
      {/* Box Lid */}
      <rect x="10" y="16" width="70" height="14" rx="3.5" fill="url(#bgLid)" stroke="rgba(168,90,100,0.18)" strokeWidth="1" />
      <rect x="38" y="16" width="14" height="14" fill="url(#bgRibbon)" />
      {/* Bow loops */}
      <path d="M45 16 C38 8, 26 10, 34 18 C39 20, 44 18, 45 16 Z" fill="url(#bgRibbon)" />
      <path d="M45 16 C52 8, 64 10, 56 18 C51 20, 46 18, 45 16 Z" fill="url(#bgRibbon)" />
      <circle cx="45" cy="16" r="3.5" fill="#FFEAA7" />
      {/* Florals on Lid */}
      <circle cx="30" cy="15" r="3.5" fill="#FFFFFF" />
      <circle cx="30" cy="15" r="1.5" fill="#FADCE0" />
      <circle cx="60" cy="15" r="3.2" fill="#FFFFFF" />
      <circle cx="60" cy="15" r="1.3" fill="#FADCE0" />
    </svg>
  );
}

function PeekingTeddyBear({ className = "" }: { className?: string }) {
  return (
    <svg
      width="78"
      height="82"
      viewBox="0 0 78 82"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      style={{ filter: "drop-shadow(0 8px 18px rgba(168,90,100,0.18))" }}
    >
      <defs>
        <radialGradient id="tbhHead" cx="45%" cy="40%" r="55%">
          <stop offset="0%" stopColor="#EBD7C5" />
          <stop offset="70%" stopColor="#DFBF9E" />
          <stop offset="100%" stopColor="#CEAA86" />
        </radialGradient>
        <linearGradient id="tbhMuzzle" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF9F2" />
          <stop offset="100%" stopColor="#F5E8D8" />
        </linearGradient>
      </defs>
      {/* Ears */}
      <circle cx="22" cy="20" r="11" fill="url(#tbhHead)" />
      <circle cx="22" cy="20" r="6" fill="#F4CBC6" opacity="0.85" />
      <circle cx="56" cy="20" r="11" fill="url(#tbhHead)" />
      <circle cx="56" cy="20" r="6" fill="#F4CBC6" opacity="0.85" />
      {/* Body / Chest peeking */}
      <ellipse cx="39" cy="62" rx="22" ry="18" fill="url(#tbhHead)" />
      <ellipse cx="39" cy="64" rx="13" ry="10" fill="#F9EFE6" opacity="0.6" />
      {/* Paws resting */}
      <circle cx="18" cy="66" r="7" fill="url(#tbhHead)" />
      <circle cx="18" cy="66" r="3.5" fill="#F4CBC6" opacity="0.8" />
      <circle cx="60" cy="66" r="7" fill="url(#tbhHead)" />
      <circle cx="60" cy="66" r="3.5" fill="#F4CBC6" opacity="0.8" />
      {/* Head */}
      <circle cx="39" cy="34" r="20" fill="url(#tbhHead)" />
      {/* Muzzle */}
      <ellipse cx="39" cy="39" rx="9" ry="7" fill="url(#tbhMuzzle)" />
      <path d="M36 36 Q39 34.5 42 36 Q39 40 36 36 Z" fill="#422920" />
      <path d="M39 39 V42 M37 42 Q39 44 41 42" stroke="#422920" strokeWidth="1.2" strokeLinecap="round" />
      {/* Eyes */}
      <circle cx="31" cy="30" r="2.8" fill="#2E1B14" />
      <circle cx="30" cy="29" r="1" fill="#FFF" />
      <circle cx="47" cy="30" r="2.8" fill="#2E1B14" />
      <circle cx="46" cy="29" r="1" fill="#FFF" />
      {/* Blush cheeks */}
      <circle cx="27" cy="36" r="3.5" fill="#E8969A" opacity="0.45" />
      <circle cx="51" cy="36" r="3.5" fill="#E8969A" opacity="0.45" />
      {/* Bow Tie */}
      <path d="M39 48 L32 45 V51 Z" fill="#B76E79" />
      <path d="M39 48 L46 45 V51 Z" fill="#B76E79" />
      <circle cx="39" cy="48" r="2.5" fill="#D4AF37" />
    </svg>
  );
}

function FloatingPetal({
  className = "",
  size = 20,
  color = "#F4B8C0",
  rotation = 20,
}: {
  className?: string;
  size?: number;
  color?: string;
  rotation?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      style={{ transform: `rotate(${rotation}deg)` }}
    >
      <path
        d="M12 2 C18 6, 22 13, 19 19 C14 23, 7 21, 4 16 C1 10, 6 4, 12 2 Z"
        fill={color}
        opacity="0.8"
      />
    </svg>
  );
}

function FloatingHeart({
  className = "",
  size = 24,
  variant = "blush",
}: {
  className?: string;
  size?: number;
  variant?: "blush" | "rose";
}) {
  const isRose = variant === "rose";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      style={{
        filter: isRose
          ? "drop-shadow(0 4px 10px rgba(168,90,100,0.22))"
          : "drop-shadow(0 4px 8px rgba(226,106,120,0.18))",
      }}
    >
      <path
        d="M12 4.5 C9 1, 2 2.5, 2.5 9 C3.2 14.5, 12 21, 12 21 C12 21, 20.8 14.5, 21.5 9 C22 2.5, 15 1, 12 4.5 Z"
        fill={isRose ? "#C85B68" : "#F49FA9"}
      />
      <ellipse
        cx="7"
        cy="7.5"
        rx="2.4"
        ry="1.3"
        transform="rotate(-30 7 7.5)"
        fill="#FFFFFF"
        opacity="0.55"
      />
    </svg>
  );
}

function MiniPolaroid({ className = "" }: { className?: string }) {
  return (
    <svg
      width="48"
      height="58"
      viewBox="0 0 48 58"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      style={{ filter: "drop-shadow(0 6px 14px rgba(168,90,100,0.16))" }}
    >
      <rect x="2" y="2" width="44" height="54" rx="3" fill="#FFFFFF" stroke="rgba(168,90,100,0.18)" strokeWidth="0.8" />
      <rect x="5" y="5" width="38" height="36" rx="1.5" fill="#FCE9EB" />
      <circle cx="24" cy="20" r="5" fill="#FFDA80" />
      <path d="M10 38 Q24 28 38 38" fill="#F5A3B0" opacity="0.7" />
      <line x1="12" y1="48" x2="28" y2="48" stroke="#E2A6AF" strokeWidth="1" strokeLinecap="round" />
    </svg>
  );
}

function SideCurledRibbon({
  className = "",
  width = 24,
  height = 56,
}: {
  className?: string;
  width?: number;
  height?: number;
}) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      style={{ filter: "drop-shadow(0 4px 8px rgba(168,90,100,0.14))" }}
    >
      <path
        d="M12 0 C20 8, 22 16, 10 22 C0 28, 2 38, 14 42 C22 46, 20 52, 12 56"
        stroke="#E599A4"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

function SparkleStar({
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

        .how-ambient-floor {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          height: 180px;
          background: radial-gradient(
            ellipse 80% 60% at 50% 100%,
            rgba(254, 218, 210, 0.65) 0%,
            rgba(254, 238, 231, 0.25) 55%,
            transparent 100%
          );
        }

        .how-ambient-glow {
          position: absolute;
          top: 15%;
          left: 30%;
          width: 50vw;
          height: 50vh;
          background: radial-gradient(
            circle,
            rgba(253, 222, 214, 0.4) 0%,
            rgba(254, 240, 235, 0.15) 50%,
            transparent 70%
          );
          filter: blur(40px);
        }

        .how-floating-decor {
          position: absolute;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        /* ── Animations ────────────────────────────────────────── */
        @keyframes howFloatGentle {
          0%, 100% {
            transform: translateY(0px) rotate(0deg);
          }
          50% {
            transform: translateY(-8px) rotate(3deg);
          }
        }

        @keyframes howFloatSlow {
          0%, 100% {
            transform: translateY(0px) rotate(0deg);
          }
          50% {
            transform: translateY(7px) rotate(-3deg);
          }
        }

        @keyframes howSparkleTwinkle {
          0%, 100% {
            opacity: 0.35;
            transform: scale(0.85);
          }
          50% {
            opacity: 0.9;
            transform: scale(1.15);
          }
        }

        .how-anim-float-a {
          animation: howFloatGentle 6s ease-in-out infinite;
        }

        .how-anim-float-b {
          animation: howFloatSlow 7.5s ease-in-out infinite;
        }

        .how-anim-twinkle {
          animation: howSparkleTwinkle 3.5s ease-in-out infinite;
        }

        /* ── Responsive Visibility ────────────────────────────── */
        .how-decor-desktop-only {
          display: none;
        }

        @media (min-width: 1024px) {
          .how-decor-desktop-only {
            display: flex;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .how-anim-float-a,
          .how-anim-float-b,
          .how-anim-twinkle {
            animation: none !important;
          }
        }
      `}</style>

      {/* Ambient Lighting Layers */}
      <div className="how-ambient-glow" />
      <div className="how-ambient-floor" />

      {/* ── BOTTOM LEFT CORNER: Pastel Gift Box & Florals ───────────── */}
      <div
        className="how-floating-decor how-anim-float-a how-decor-desktop-only"
        style={{ left: "1.5%", bottom: "24px", animationDelay: "-1.2s" }}
      >
        <BottomGiftBox />
      </div>

      {/* ── BOTTOM RIGHT: Cute Peeking Teddy Bear ────────────────────── */}
      <div
        className="how-floating-decor how-anim-float-b how-decor-desktop-only"
        style={{ right: "1.2%", bottom: "28px", animationDelay: "-2.8s" }}
      >
        <PeekingTeddyBear />
      </div>

      {/* ── LEFT MARGIN DECORATIONS ─────────────────────────────────── */}
      {/* Mini Polaroid at left margin */}
      <div
        className="how-floating-decor how-anim-float-a how-decor-desktop-only"
        style={{ left: "1.8%", top: "28%", animationDelay: "-0.5s", transform: "rotate(-8deg)" }}
      >
        <MiniPolaroid />
      </div>

      {/* Curled Ribbon left margin */}
      <div
        className="how-floating-decor how-anim-float-b how-decor-desktop-only"
        style={{ left: "2.5%", top: "48%", animationDelay: "-3.1s" }}
      >
        <SideCurledRibbon width={22} height={52} />
      </div>

      {/* Floating Rose Heart left */}
      <div
        className="how-floating-decor how-anim-float-a how-decor-desktop-only"
        style={{ left: "3.5%", top: "18%", animationDelay: "-2.0s" }}
      >
        <FloatingHeart size={22} variant="rose" />
      </div>

      {/* ── RIGHT MARGIN DECORATIONS ────────────────────────────────── */}
      {/* Floating Rose Heart right */}
      <div
        className="how-floating-decor how-anim-float-b how-decor-desktop-only"
        style={{ right: "2.8%", top: "20%", animationDelay: "-1.5s" }}
      >
        <FloatingHeart size={24} variant="blush" />
      </div>

      {/* Curled Ribbon right margin */}
      <div
        className="how-floating-decor how-anim-float-a how-decor-desktop-only"
        style={{ right: "2.2%", top: "45%", animationDelay: "-4.2s" }}
      >
        <SideCurledRibbon width={24} height={56} />
      </div>

      {/* ── SCATTERED PETALS AROUND EDGES & CARDS ───────────────────── */}
      <div
        className="how-floating-decor how-anim-float-a how-decor-desktop-only"
        style={{ left: "12%", bottom: "16px", animationDelay: "-1.8s" }}
      >
        <FloatingPetal size={18} color="#F5B2BC" rotation={-15} />
      </div>
      <div
        className="how-floating-decor how-anim-float-b how-decor-desktop-only"
        style={{ left: "32%", bottom: "12px", animationDelay: "-3.5s" }}
      >
        <FloatingPetal size={16} color="#ECC254" rotation={40} />
      </div>
      <div
        className="how-floating-decor how-anim-float-a how-decor-desktop-only"
        style={{ left: "56%", bottom: "15px", animationDelay: "-0.8s" }}
      >
        <FloatingPetal size={19} color="#F2A2AD" rotation={25} />
      </div>
      <div
        className="how-floating-decor how-anim-float-b how-decor-desktop-only"
        style={{ right: "14%", bottom: "18px", animationDelay: "-2.4s" }}
      >
        <FloatingPetal size={17} color="#F5B2BC" rotation={-30} />
      </div>

      {/* Upper floating petals */}
      <div
        className="how-floating-decor how-anim-float-a how-decor-desktop-only"
        style={{ left: "26%", top: "12%", animationDelay: "-2.5s" }}
      >
        <FloatingPetal size={15} color="#F7C4CB" rotation={35} />
      </div>
      <div
        className="how-floating-decor how-anim-float-b how-decor-desktop-only"
        style={{ right: "24%", top: "10%", animationDelay: "-1.1s" }}
      >
        <FloatingPetal size={16} color="#F7C4CB" rotation={-20} />
      </div>

      {/* ── SUBTLE GOLDEN SPARKLES ──────────────────────────────────── */}
      <div
        className="how-floating-decor how-anim-twinkle how-decor-desktop-only"
        style={{ left: "8%", top: "12%", animationDelay: "-0.4s" }}
      >
        <SparkleStar size={16} color="#ECC254" />
      </div>
      <div
        className="how-floating-decor how-anim-twinkle how-decor-desktop-only"
        style={{ right: "8%", top: "14%", animationDelay: "-1.9s" }}
      >
        <SparkleStar size={18} color="#ECC254" />
      </div>
      <div
        className="how-floating-decor how-anim-twinkle how-decor-desktop-only"
        style={{ left: "28%", bottom: "35px", animationDelay: "-2.7s" }}
      >
        <SparkleStar size={13} color="#D4AF37" />
      </div>
      <div
        className="how-floating-decor how-anim-twinkle how-decor-desktop-only"
        style={{ right: "30%", bottom: "32px", animationDelay: "-1.3s" }}
      >
        <SparkleStar size={14} color="#D4AF37" />
      </div>
    </div>
  );
}
