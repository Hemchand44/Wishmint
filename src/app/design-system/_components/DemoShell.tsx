"use client";

import Link from "next/link";
import { ReactNode } from "react";

interface DemoShellProps {
  title: string;
  location: string;
  description: string;
  children: ReactNode;
  /** Override body background (default: --color-bg) */
  background?: string;
  /** If true, children are rendered full-width without card wrapping */
  fullWidth?: boolean;
}

export function DemoShell({
  title,
  location,
  description,
  children,
  background,
  fullWidth = false,
}: DemoShellProps) {
  return (
    <div
      className="min-h-dvh"
      style={{ background: background ?? "var(--color-bg)" }}
    >
      {/* Sticky header */}
      <header
        className="sticky top-0 z-20 flex items-center justify-between px-6 py-3 border-b"
        style={{
          background: "rgba(14,14,16,0.9)",
          backdropFilter: "blur(12px)",
          borderColor: "rgba(255,255,255,0.06)",
        }}
      >
        <div className="flex items-center gap-3">
          <Link
            href="/design-system"
            className="flex items-center gap-1.5 transition-opacity duration-200 hover:opacity-70"
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: "var(--type-ui-sm)",
              color: "var(--color-muted)",
            }}
            aria-label="Back to design system"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M19 12H5M12 5l-7 7 7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Design System
          </Link>
          <span style={{ color: "rgba(255,255,255,0.2)" }}>/</span>
          <span
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: "var(--type-ui-sm)",
              color: "var(--color-text-dark)",
            }}
          >
            {title}
          </span>
        </div>
        <span
          className="px-2 py-0.5 rounded-full border text-[11px]"
          style={{
            fontFamily: "var(--font-ui)",
            color: "var(--theme-accent, var(--color-accent))",
            borderColor: "var(--theme-accent, var(--color-accent))",
            opacity: 0.7,
          }}
        >
          {location}
        </span>
      </header>

      {/* Page content */}
      <main className={fullWidth ? "" : "max-w-5xl mx-auto px-6 py-12 sm:px-12 sm:py-16"}>
        {/* Component header */}
        {!fullWidth && (
          <div className="mb-10">
            <h1
              style={{
                fontFamily: "var(--font-display), serif",
                fontSize: "var(--type-display-md)",
                fontWeight: 300,
                color: "var(--color-text-dark)",
                marginBottom: "var(--space-3)",
              }}
            >
              {title}
            </h1>
            <p
              style={{
                fontFamily: "var(--font-ui)",
                fontSize: "var(--type-ui-md)",
                color: "var(--color-muted)",
              }}
            >
              {description}
            </p>
          </div>
        )}

        {children}
      </main>

      {/* Demo utility styles */}
      <style>{`
        .demo-section-title {
          font-family: var(--font-ui);
          font-size: var(--type-ui-xs);
          color: var(--color-muted);
          letter-spacing: 0.14em;
          text-transform: uppercase;
          margin-bottom: var(--space-4);
          margin-top: var(--space-8);
        }
        .demo-row {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: var(--space-4);
          margin-bottom: var(--space-6);
        }
        .demo-card {
          padding: var(--space-6);
          border-radius: var(--radius-lg);
          border: 1px solid rgba(255,255,255,0.07);
          background: rgba(255,255,255,0.03);
          margin-bottom: var(--space-6);
        }
      `}</style>
    </div>
  );
}
