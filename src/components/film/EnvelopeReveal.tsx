"use client";

import { useEffect, useRef, useState } from "react";

interface EnvelopeRevealProps {
  recipientName: string;
  onOpen: () => void;
}

/**
 * EnvelopeReveal — Scene 0 of the public film.
 *
 * A sealed envelope with the recipient's name breathes gently.
 * Tap anywhere (or press Enter/Space) to open it.
 * 700ms cinematic flap animation via CSS custom properties.
 * prefers-reduced-motion: instant cross-fade, no flap.
 */
export function EnvelopeReveal({ recipientName, onOpen }: EnvelopeRevealProps) {
  const [state, setState] = useState<"sealed" | "opening" | "opened">("sealed");
  const containerRef = useRef<HTMLDivElement>(null);

  const handleOpen = () => {
    if (state !== "sealed") return;
    setState("opening");
    // After 700ms cinematic transition, notify parent
    setTimeout(() => {
      setState("opened");
      onOpen();
    }, 700);
  };

  // Keyboard accessibility
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.key === "Enter" || e.key === " ") && state === "sealed") {
        e.preventDefault();
        handleOpen();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  const isOpening = state === "opening";

  return (
    <div
      ref={containerRef}
      className="grain-overlay relative flex flex-col items-center justify-center w-full min-h-dvh cursor-pointer select-none"
      style={{ background: "var(--color-bg)" }}
      onClick={handleOpen}
      role="button"
      tabIndex={0}
      aria-label={`Open birthday film for ${recipientName}. Press Enter or tap to open.`}
      onFocus={(e) => e.currentTarget.classList.add("focused")}
    >
      {/* Recipient name */}
      <p
        className="mb-8 text-center"
        style={{
          fontFamily: "var(--font-display), var(--font-display-deva), serif",
          fontSize: "var(--type-display-md)",
          fontWeight: 300,
          color: "var(--theme-accent, var(--color-accent))",
          letterSpacing: "0.04em",
          opacity: isOpening ? 0 : 1,
          transition: "opacity 300ms var(--ease-default)",
        }}
        aria-hidden="true"
      >
        For {recipientName}
      </p>

      {/* Envelope SVG */}
      <div
        className="relative"
        style={{
          width: "min(90vw, 320px)",
          // Breath-pulse animation — pauses when opening
          animation: state === "sealed" ? "envelopePulse 3s var(--ease-default) infinite" : "none",
          transform: isOpening ? "scale(1.08)" : undefined,
          transition: isOpening
            ? "transform 700ms var(--ease-cinematic), opacity 700ms var(--ease-cinematic)"
            : undefined,
          opacity: state === "opened" ? 0 : 1,
        }}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 320 220"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ width: "100%", height: "auto", display: "block" }}
        >
          {/* Envelope body */}
          <rect
            x="4" y="4" width="312" height="212" rx="12"
            fill="var(--theme-surface, var(--color-surface))"
            stroke="var(--theme-accent, var(--color-accent))"
            strokeWidth="1.5"
            opacity="0.95"
          />

          {/* Bottom fold lines */}
          <path d="M4 100 L160 150 L316 100" stroke="var(--color-muted)" strokeWidth="1" opacity="0.4"/>

          {/* Flap */}
          <g
            style={{
              transformOrigin: "160px 4px",
              transform: isOpening ? "rotateX(180deg)" : "rotateX(0deg)",
              transition: "transform 700ms var(--ease-cinematic)",
            }}
          >
            <path
              d="M4 4 L160 105 L316 4"
              fill="var(--theme-surface, var(--color-surface))"
              stroke="var(--theme-accent, var(--color-accent))"
              strokeWidth="1.5"
              strokeLinejoin="round"
              opacity="0.98"
            />
          </g>

          {/* Wax seal */}
          <g
            style={{
              opacity: isOpening ? 0 : 1,
              transition: "opacity 400ms var(--ease-default)",
            }}
          >
            <circle cx="160" cy="110" r="22" fill="var(--theme-accent, var(--color-accent))" opacity="0.9"/>
            <circle cx="160" cy="110" r="18" fill="none" stroke="var(--color-bg)" strokeWidth="1" opacity="0.4"/>
            {/* Decorative asterisk */}
            <line x1="160" y1="97" x2="160" y2="123" stroke="var(--color-bg)" strokeWidth="1.5" strokeLinecap="round" opacity="0.7"/>
            <line x1="147" y1="103" x2="173" y2="117" stroke="var(--color-bg)" strokeWidth="1.5" strokeLinecap="round" opacity="0.7"/>
            <line x1="147" y1="117" x2="173" y2="103" stroke="var(--color-bg)" strokeWidth="1.5" strokeLinecap="round" opacity="0.7"/>
          </g>
        </svg>
      </div>

      {/* "Tap to open" hint */}
      <p
        className="mt-8 text-center tracking-widest uppercase"
        style={{
          fontFamily: "var(--font-ui)",
          fontSize: "var(--type-ui-xs)",
          color: "var(--color-text-dark)",
          opacity: isOpening ? 0 : 0.45,
          letterSpacing: "0.18em",
          transition: "opacity 300ms var(--ease-default)",
        }}
        aria-hidden="true"
      >
        Tap to open
      </p>

      {/* Breath-pulse keyframes */}
      <style>{`
        @keyframes envelopePulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.015); }
        }
        @media (prefers-reduced-motion: reduce) {
          @keyframes envelopePulse {
            0%, 100% { transform: scale(1); }
          }
        }
      `}</style>
    </div>
  );
}
