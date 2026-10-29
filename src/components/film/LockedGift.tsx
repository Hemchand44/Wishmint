// ============================================================
// Birthday Film — Locked Gift Component (Scheduled Delivery)
// Server-safe, static, accessible, reduced-motion safe.
// Security: displays only first name and opensOn date.
// ============================================================

import React from "react";
import en from "@/lib/messages/en.json";

export interface LockedGiftProps {
  firstName: string;
  opensOn: string;
}

export function LockedGift({ firstName, opensOn }: LockedGiftProps) {
  const t = en.publicFilm;

  return (
    <div
      className="relative flex flex-col items-center justify-center w-full min-h-dvh select-none overflow-hidden"
      style={{
        background: "var(--color-bg, #0E0E10)",
        padding:
          "calc(env(safe-area-inset-top, 0px) + 24px) 16px calc(env(safe-area-inset-bottom, 0px) + 24px)",
        boxSizing: "border-box",
        ["--env-paper" as string]: "var(--theme-env-paper, #464E37)",
        ["--env-paper-dark" as string]: "var(--theme-env-paper-dark, #343B25)",
        ["--env-flap" as string]: "var(--theme-env-flap, #414932)",
      }}
    >
      <div
        className="relative z-10 flex flex-col items-center justify-center w-full"
        style={{
          maxWidth: "520px",
          gap: "clamp(12px, 3vw, 24px)",
          margin: "0 auto",
        }}
      >
        {/* Top Header: Eyebrow + Recipient First Name */}
        <div
          className="flex flex-col items-center text-center w-full px-2"
          aria-hidden="true"
        >
          <p
            style={{
              margin: "0 0 6px 0",
              fontFamily: "var(--font-ui), sans-serif",
              fontSize: "clamp(11px, 2.5vw, 12px)",
              fontWeight: 600,
              letterSpacing: "0.24em",
              textTransform: "uppercase",
              color: "var(--theme-accent, var(--color-accent, #ECC86C))",
              textShadow: "0 1px 8px rgba(0, 0, 0, 0.75)",
            }}
          >
            {t.envelopeEyebrow || "A birthday film"}
          </p>

          <h1
            style={{
              margin: 0,
              fontFamily: "var(--font-display), var(--font-display-deva), serif",
              fontSize: "clamp(30px, 7.8vw, 48px)",
              fontWeight: 300,
              lineHeight: 1.16,
              color: "var(--color-text-dark, #F5F1E8)",
              textShadow: "0 2px 18px rgba(0, 0, 0, 0.8)",
              textWrap: "balance",
              overflow: "hidden",
            }}
          >
            For {firstName}
          </h1>
        </div>

        {/* Sealed Olive Envelope with Gold Wax Seal & Florals */}
        <div
          className="relative my-2"
          style={{
            width: "min(86vw, 420px)",
            aspectRatio: "1.45 / 1",
          }}
          aria-hidden="true"
        >
          {/* Top-Left Floral Cluster (Static) */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/film/florals/cluster-tl.webp"
            width={560}
            height={560}
            alt=""
            loading="eager"
            decoding="async"
            className="absolute pointer-events-none select-none z-20"
            style={{
              width: "min(46%, 190px)",
              aspectRatio: "1 / 1",
              top: "-12%",
              left: "-10%",
              filter: "drop-shadow(0 6px 12px rgba(0, 0, 0, 0.38))",
            }}
          />

          {/* Bottom-Right Floral Cluster (Static) */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/film/florals/cluster-br.webp"
            width={900}
            height={680}
            alt=""
            loading="eager"
            decoding="async"
            className="absolute pointer-events-none select-none z-20"
            style={{
              width: "min(48%, 210px)",
              aspectRatio: "900 / 680",
              bottom: "-10%",
              right: "-8%",
              filter: "drop-shadow(0 6px 12px rgba(0, 0, 0, 0.38))",
            }}
          />

          {/* Envelope Body */}
          <div
            className="relative w-full h-full rounded-[12px] overflow-hidden"
            style={{
              boxShadow:
                "0 20px 48px -10px rgba(0, 0, 0, 0.65), 0 8px 20px -4px rgba(0, 0, 0, 0.45)",
              background: "var(--env-paper-dark, #343B25)",
            }}
          >
            {/* Paper texture overlay */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.045'/%3E%3C/svg%3E")`,
                mixBlendMode: "overlay",
              }}
            />

            {/* Left pocket flap fold */}
            <div
              className="absolute inset-0"
              style={{
                clipPath: "polygon(0% 0%, 54% 50%, 0% 100%)",
                background:
                  "linear-gradient(90deg, var(--env-paper-dark, #343B25) 0%, var(--env-paper, #464E37) 100%)",
                filter: "drop-shadow(2px 0 6px rgba(0, 0, 0, 0.28))",
              }}
            />

            {/* Right pocket flap fold */}
            <div
              className="absolute inset-0"
              style={{
                clipPath: "polygon(100% 0%, 46% 50%, 100% 100%)",
                background:
                  "linear-gradient(270deg, var(--env-paper-dark, #343B25) 0%, var(--env-paper, #464E37) 100%)",
                filter: "drop-shadow(-2px 0 6px rgba(0, 0, 0, 0.28))",
              }}
            />

            {/* Bottom pocket triangular flap */}
            <div
              className="absolute inset-0"
              style={{
                clipPath: "polygon(0% 100%, 50% 46%, 100% 100%)",
                background:
                  "linear-gradient(0deg, var(--env-paper-dark, #343B25) 0%, var(--env-paper, #464E37) 100%)",
                filter: "drop-shadow(0 -3px 8px rgba(0, 0, 0, 0.35))",
              }}
            />

            {/* Closed Top Triangular Flap */}
            <div
              className="absolute top-0 left-0 right-0 w-full"
              style={{
                height: "56%",
                clipPath: "polygon(0% 0%, 100% 0%, 50% 100%)",
                background:
                  "linear-gradient(180deg, var(--env-flap, #414932) 0%, var(--env-paper, #464E37) 100%)",
                filter: "drop-shadow(0 4px 10px rgba(0, 0, 0, 0.38))",
              }}
            />
          </div>

          {/* Gold Wax Seal at Flap Tip */}
          <div
            className="absolute pointer-events-none select-none z-10"
            style={{
              top: "56%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              width: "clamp(56px, 16vw, 76px)",
              height: "clamp(56px, 16vw, 76px)",
              filter: "drop-shadow(0 6px 14px rgba(0, 0, 0, 0.55))",
            }}
          >
            <svg
              viewBox="0 0 100 100"
              className="w-full h-full block"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <radialGradient id="lockedGoldGrad" cx="38%" cy="34%" r="62%">
                  <stop offset="0%" stopColor="#FFF2B8" />
                  <stop offset="28%" stopColor="#ECC86C" />
                  <stop offset="68%" stopColor="#C59B3F" />
                  <stop offset="100%" stopColor="#8A651B" />
                </radialGradient>
                <linearGradient
                  id="lockedGoldRim"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="#FFF8D6" stopOpacity="0.9" />
                  <stop offset="50%" stopColor="#ECC86C" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#6E4F12" stopOpacity="0.8" />
                </linearGradient>
              </defs>
              <path
                d="M50 4 C64 3, 76 10, 85 20 C94 30, 98 44, 96 58 C94 72, 85 84, 73 91 C61 98, 45 97, 32 93 C19 89, 8 78, 5 65 C2 52, 6 38, 14 27 C22 16, 36 5, 50 4 Z"
                fill="url(#lockedGoldGrad)"
                stroke="url(#lockedGoldRim)"
                strokeWidth="1.5"
              />
              <circle
                cx="50"
                cy="51"
                r="33"
                stroke="#8A651B"
                strokeWidth="1.5"
                strokeOpacity="0.6"
                fill="none"
              />
              <circle
                cx="50"
                cy="50"
                r="32"
                stroke="#FFF2B8"
                strokeWidth="1.2"
                strokeOpacity="0.45"
                fill="none"
              />
              <g
                stroke="#785310"
                strokeWidth="3.2"
                strokeLinecap="round"
                opacity="0.85"
              >
                <line x1="50" y1="36" x2="50" y2="64" />
                <line x1="38" y1="43" x2="62" y2="57" />
                <line x1="38" y1="57" x2="62" y2="43" />
              </g>
              <g
                stroke="#FFF6C8"
                strokeWidth="1.6"
                strokeLinecap="round"
                opacity="0.65"
              >
                <line x1="49.5" y1="36.5" x2="49.5" y2="63.5" />
                <line x1="38.5" y1="43.5" x2="61.5" y2="56.5" />
                <line x1="38.5" y1="56.5" x2="61.5" y2="43.5" />
              </g>
            </svg>
          </div>
        </div>

        {/* Bottom Text: Unlocks date + Come back then */}
        <div className="flex flex-col items-center text-center w-full px-4 mt-2">
          <p
            style={{
              margin: "0 0 6px 0",
              fontFamily: "var(--font-display), var(--font-display-deva), serif",
              fontSize: "clamp(18px, 4.5vw, 24px)",
              fontWeight: 400,
              color: "var(--color-text-dark, #F5F1E8)",
              textShadow: "0 2px 14px rgba(0, 0, 0, 0.75)",
            }}
          >
            {t.lockedTitle?.replace("{date}", opensOn) || `This gift opens on ${opensOn}`}
          </p>
          <p
            style={{
              margin: 0,
              fontFamily: "var(--font-ui), sans-serif",
              fontSize: "14px",
              color: "var(--color-text-dark, #F5F1E8)",
              opacity: 0.55,
              letterSpacing: "0.02em",
            }}
          >
            {t.lockedSubtitle || "Come back then."}
          </p>
        </div>
      </div>
    </div>
  );
}
