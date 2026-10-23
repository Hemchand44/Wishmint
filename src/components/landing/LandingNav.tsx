"use client";

import Link from "next/link";
import en from "@/lib/messages/en.json";

/**
 * LandingNav — minimal sticky nav for the landing page only.
 * No theme switcher (spec: landing uses base brand look, no switcher).
 * Scrolls: transparent on top, adds a subtle backdrop-blur on scroll.
 */
export function LandingNav() {
  return (
    <nav
      aria-label="Main navigation"
      className="fixed top-0 inset-x-0 z-50 flex items-center justify-between pt-safe"
      style={{
        padding:
          "env(safe-area-inset-top, 0px) var(--space-6) 0 var(--space-6)",
        height: "64px",
        background: "transparent",
      }}
    >
      {/* Brand */}
      <Link
        href="/"
        aria-label="Birthday Film — home"
        style={{
          fontFamily: "var(--font-display), serif",
          fontSize: "var(--type-ui-md)",
          fontWeight: 500,
          color: "var(--color-text-dark)",
          letterSpacing: "0.04em",
          textDecoration: "none",
          opacity: 0.9,
        }}
      >
        Birthday Film
      </Link>

      {/* Links */}
      <div className="flex items-center gap-6">
        <a
          href="#how-it-works"
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: "var(--type-ui-sm)",
            color: "var(--color-text-dark)",
            opacity: 0.5,
            textDecoration: "none",
            letterSpacing: "0.04em",
            transition: "opacity 200ms var(--ease-default)",
          }}
          onMouseEnter={(e) =>
            ((e.currentTarget as HTMLElement).style.opacity = "0.85")
          }
          onMouseLeave={(e) =>
            ((e.currentTarget as HTMLElement).style.opacity = "0.5")
          }
        >
          {en.nav.howItWorks}
        </a>
        <a
          href="#pricing"
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: "var(--type-ui-sm)",
            color: "var(--color-text-dark)",
            opacity: 0.5,
            textDecoration: "none",
            letterSpacing: "0.04em",
            transition: "opacity 200ms var(--ease-default)",
          }}
          onMouseEnter={(e) =>
            ((e.currentTarget as HTMLElement).style.opacity = "0.85")
          }
          onMouseLeave={(e) =>
            ((e.currentTarget as HTMLElement).style.opacity = "0.5")
          }
        >
          {en.nav.pricing}
        </a>
        <Link
          href="/studio"
          className="inline-flex items-center justify-center rounded-full"
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: "var(--type-ui-sm)",
            fontWeight: 500,
            padding: "10px 20px",
            minHeight: "44px",
            background: "var(--color-accent)",
            color: "var(--color-bg)",
            textDecoration: "none",
            letterSpacing: "0.02em",
            transition:
              "background 200ms var(--ease-default), transform 200ms var(--ease-default)",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.background =
              "var(--color-accent-hover)";
            (e.currentTarget as HTMLElement).style.transform =
              "translateY(-1px)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.background =
              "var(--color-accent)";
            (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
          }}
        >
          {en.nav.createGift}
        </Link>
      </div>
    </nav>
  );
}
