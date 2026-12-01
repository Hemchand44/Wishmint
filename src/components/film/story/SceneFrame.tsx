"use client";

import type { ReactNode } from "react";

interface SceneFrameProps {
  /** Optional uppercase kicker above the title */
  kicker?: string;
  /** Optional centred heading */
  title?: string;
  children: ReactNode;
}

/**
 * SceneFrame — layout helper for story scenes.
 * Provides consistent top/bottom padding (room for the dock),
 * optional kicker and title, and a thin quiet scrollbar.
 */
export function SceneFrame({ kicker, title, children }: SceneFrameProps) {
  return (
    <div
      style={{
        paddingTop: "56px",
        paddingBottom: "104px",
        overflowY: "auto",
        overflowX: "hidden",
        WebkitOverflowScrolling: "touch",
        height: "100%",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        scrollbarWidth: "thin",
        scrollbarColor: "var(--color-line) transparent",
      }}
    >
      <div style={{ marginTop: "auto", marginBottom: "auto", width: "100%" }}>
        {kicker && (
          <p
            style={{
              margin: "0 0 8px",
              textAlign: "center",
              textTransform: "uppercase",
              letterSpacing: "0.2em",
              fontSize: "0.75rem",
              color: "var(--color-accent-strong)",
              fontFamily: "var(--font-ui)",
            }}
          >
            {kicker}
          </p>
        )}
        {title && (
          <h2
            style={{
              margin: "0 0 24px",
              textAlign: "center",
              font: "500 clamp(1.75rem, 7vw, 2.25rem) / 1.2 var(--font-heading)",
              color: "var(--color-ink-strong)",
              textWrap: "balance",
            }}
          >
            {title}
          </h2>
        )}
        {children}
      </div>
    </div>
  );
}

