"use client";

import Link from "next/link";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";
import en from "@/lib/messages/en.json";

/**
 * FinalCta — large serif headline, generous whitespace, film grain.
 * One button linking to /studio.
 * No extra decoration. Warm, quiet, confident.
 */
export function FinalCta() {
  const prefersReduced = useReducedMotion();

  return (
    <section
      aria-labelledby="final-cta-heading"
      className="grain-overlay"
      style={{
        background: "var(--color-bg)",
        paddingTop: "var(--space-24)",
        paddingBottom: "var(--space-24)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Faint radial glow — purely decorative */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse 60% 50% at 50% 60%, rgba(183,110,121,0.07) 0%, transparent 70%)",
          pointerEvents: "none",
        }}
      />

      <div
        className="px-6 relative"
        style={{
          maxWidth: "720px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "var(--space-12)",
          zIndex: 1,
        }}
      >
        <h2
          id="final-cta-heading"
          style={{
            fontFamily: "var(--font-display), serif",
            fontSize: "var(--type-display-xl)",
            fontWeight: 300,
            lineHeight: 1.1,
            color: "var(--color-text-dark)",
            letterSpacing: "-0.01em",
            margin: 0,
          }}
        >
          {en.landing.finalCta}
        </h2>

        <Link
          href="/studio"
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "9999px",
            fontFamily: "var(--font-ui)",
            fontSize: "var(--type-ui-md)",
            fontWeight: 500,
            letterSpacing: "0.02em",
            minHeight: "52px",
            padding: "14px 36px",
            background: "var(--color-accent)",
            color: "var(--color-bg)",
            textDecoration: "none",
            boxShadow: "0 4px 32px rgba(183,110,121,0.35)",
            transition: prefersReduced
              ? "none"
              : "background 220ms var(--ease-default), transform 220ms var(--ease-default), box-shadow 220ms var(--ease-default)",
          }}
          onMouseEnter={(e) => {
            if (prefersReduced) return;
            const el = e.currentTarget as HTMLElement;
            el.style.background = "var(--color-accent-hover)";
            el.style.transform = "translateY(-2px)";
            el.style.boxShadow = "0 8px 40px rgba(183,110,121,0.45)";
          }}
          onMouseLeave={(e) => {
            const el = e.currentTarget as HTMLElement;
            el.style.background = "var(--color-accent)";
            el.style.transform = "translateY(0)";
            el.style.boxShadow = "0 4px 32px rgba(183,110,121,0.35)";
          }}
        >
          {en.landing.finalCtaButton}
        </Link>
      </div>
    </section>
  );
}
