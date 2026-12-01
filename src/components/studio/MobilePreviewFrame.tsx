"use client";

import { ReactNode } from "react";

export interface MobilePreviewFrameProps {
  children: ReactNode;
  /** Optional label shown above the frame */
  label?: string;
  width?: number | string;
  screenHeight?: number | string;
  compact?: boolean;
  className?: string;
}

/**
 * MobilePreviewFrame
 *
 * A phone-shaped container used in the Gift Studio
 * to show the sender a live preview of the film.
 * On desktop (Phase 3): right panel of the two-column layout.
 * On mobile: shown via "Preview gift" → bottom sheet.
 */
export function MobilePreviewFrame({
  children,
  label,
  width,
  screenHeight,
  compact = false,
  className = "",
}: MobilePreviewFrameProps) {
  const phoneWidth =
    width ?? (compact ? "clamp(255px, calc((100dvh - 180px) * 0.50), 290px)" : "375px");
  const phoneScreenHeight =
    screenHeight ?? (compact ? "clamp(420px, calc(100dvh - 180px), 540px)" : "812px");
  const shellBorderRadius = compact ? "36px" : "40px";
  const shellBorder = compact ? "6px solid #282124" : "8px solid #282124";
  const notchWidth = compact ? "92px" : "120px";
  const notchHeight = compact ? "24px" : "34px";
  const notchRadius = compact ? "14px" : "20px";
  const notchTop = compact ? "8px" : "12px";
  const screenRadius = compact ? "28px" : "32px";
  const homeWidth = compact ? "96px" : "134px";
  const homeHeight = compact ? "4px" : "5px";

  return (
    <div className={`flex flex-col items-center gap-3 ${className}`.trim()}>
      {label && (
        <p
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: "var(--type-ui-xs)",
            color: "var(--color-text-dark)",
            opacity: 0.65,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            fontWeight: 600,
          }}
        >
          {label}
        </p>
      )}

      {/* Phone shell */}
      <div
        className="relative flex flex-col"
        style={{
          width: phoneWidth,
          maxWidth: "100%",
          borderRadius: shellBorderRadius,
          border: shellBorder,
          boxShadow: [
            "0 0 0 1.5px rgba(183,110,121,0.35)",
            "0 24px 60px -12px rgba(143,70,80,0.24)",
            "0 8px 24px -4px rgba(40,33,36,0.35)",
            "inset 0 1px 1px rgba(255,255,255,0.2)",
          ].join(", "),
          background: "#1C181A",
          overflow: "hidden",
        }}
      >
        {/* Dynamic island / notch */}
        <div
          className="absolute left-1/2 -translate-x-1/2 z-10 pointer-events-none"
          style={{
            top: notchTop,
            width: notchWidth,
            height: notchHeight,
            background: "#0A0A0C",
            borderRadius: notchRadius,
          }}
          aria-hidden="true"
        />

        {/* Screen */}
        <div
          style={{
            height: phoneScreenHeight,
            overflowY: "auto",
            overflowX: "hidden",
            WebkitOverflowScrolling: "touch",
            borderRadius: screenRadius,
            position: "relative",
            scrollbarWidth: "none",
            msOverflowStyle: "none",
          }}
          className="scrollbar-none"
        >
          {children}
        </div>

        {/* Home indicator */}
        <div
          className="flex justify-center py-2"
          aria-hidden="true"
        >
          <div
            style={{
              width: homeWidth,
              height: homeHeight,
              borderRadius: "3px",
              background: "rgba(255,255,255,0.3)",
            }}
          />
        </div>
      </div>
    </div>
  );
}
