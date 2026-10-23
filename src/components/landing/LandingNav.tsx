"use client";

import { useEffect } from "react";
import Link from "next/link";
import en from "@/lib/messages/en.json";

/**
 * LandingNav — minimal sticky nav for the landing page only.
 * No theme switcher (spec: landing uses base brand look, no switcher).
 * Scrolls: transparent on top, adds a subtle backdrop-blur on scroll.
 */

/**
 * scrollToId — smooth-scrolls to an element by id, then re-checks
 * after 400 ms (in case a lazy-loaded section expanded the page and
 * shifted the target). Falls back to instant scroll if the user
 * prefers reduced motion. Always updates the URL hash via replaceState
 * so deep-links and bookmarks stay correct.
 */
function scrollToId(id: string) {
  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const behavior: ScrollBehavior = prefersReduced ? "auto" : "smooth";

  const el = document.getElementById(id);
  if (!el) return;

  el.scrollIntoView({ behavior, block: "start" });

  // Update URL hash immediately without triggering a native jump.
  history.replaceState(null, "", `#${id}`);

  /*
   * Correction scroll: the demo section loads lazily and can shift the
   * page layout after the first scroll. We re-scroll when the demo
   * section finishes mounting (it dispatches "demo-section-mounted"),
   * or after 800ms as a fallback — whichever comes first.
   */
  let corrected = false;
  const correct = () => {
    if (corrected) return;
    corrected = true;
    cleanup();
    const target = document.getElementById(id);
    if (target) target.scrollIntoView({ behavior: "auto", block: "start" });
  };

  const onMounted = () => correct();
  window.addEventListener("demo-section-mounted", onMounted, { once: true });
  const timer = setTimeout(correct, 800);

  function cleanup() {
    clearTimeout(timer);
    window.removeEventListener("demo-section-mounted", onMounted);
  }
}

export function LandingNav() {
  // On first load: if there is a hash in the URL, re-scroll to that
  // element after the demo section has mounted (and established its
  // real height) so the target is not obscured by layout shift.
  useEffect(() => {
    const hash = window.location.hash.slice(1); // e.g. "pricing"
    if (!hash) return;

    // The demo section dispatches this event once its inner component
    // has mounted. We listen for it and re-scroll to the target.
    const onMounted = () => {
      setTimeout(() => {
        const target = document.getElementById(hash);
        if (target) target.scrollIntoView({ behavior: "auto", block: "start" });
      }, 100);
    };

    window.addEventListener("demo-section-mounted", onMounted, { once: true });
    return () => window.removeEventListener("demo-section-mounted", onMounted);
  }, []);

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
          onClick={(e) => {
            e.preventDefault();
            scrollToId("how-it-works");
          }}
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
          onClick={(e) => {
            e.preventDefault();
            scrollToId("pricing");
          }}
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

