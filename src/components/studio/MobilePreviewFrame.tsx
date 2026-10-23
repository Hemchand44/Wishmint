"use client";

import { ReactNode } from "react";

interface MobilePreviewFrameProps {
  children: ReactNode;
  /** Optional label shown above the frame */
  label?: string;
}

/**
 * MobilePreviewFrame
 *
 * A phone-shaped container at 375px width used in the Gift Studio
 * to show the sender a live preview of the film.
 * On desktop (Phase 3): right panel of the two-column layout.
 * On mobile: shown via "Preview gift" → bottom sheet.
 */
export function MobilePreviewFrame({ children, label }: MobilePreviewFrameProps) {
  return (
    <div className="flex flex-col items-center gap-3">
      {label && (
        <p
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: "var(--type-ui-xs)",
            color: "var(--color-text-dark)",
            opacity: 0.5,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
          }}
        >
          {label}
        </p>
      )}

      {/* Phone shell */}
      <div
        className="relative flex flex-col"
        style={{
          width: "375px",
          maxWidth: "100%",
          borderRadius: "40px",
          border: "8px solid #1C1C1E",
          boxShadow: [
            "0 0 0 1px rgba(255,255,255,0.08)",
            "0 32px 64px rgba(0,0,0,0.6)",
            "inset 0 1px 0 rgba(255,255,255,0.08)",
          ].join(", "),
          background: "#1C1C1E",
          overflow: "hidden",
        }}
      >
        {/* Dynamic island / notch */}
        <div
          className="absolute top-3 left-1/2 -translate-x-1/2 z-10"
          style={{
            width: "120px",
            height: "34px",
            background: "#0A0A0C",
            borderRadius: "20px",
          }}
          aria-hidden="true"
        />

        {/* Screen */}
        <div
          style={{
            height: "812px",
            overflowY: "auto",
            overflowX: "hidden",
            borderRadius: "32px",
            position: "relative",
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
              width: "134px",
              height: "5px",
              borderRadius: "3px",
              background: "rgba(255,255,255,0.3)",
            }}
          />
        </div>
      </div>
    </div>
  );
}
