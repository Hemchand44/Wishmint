"use client";

import { useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import en from "@/lib/messages/en.json";

/**
 * LandingNav — minimal fixed nav for the landing page only.
 * No theme switcher (spec: landing uses base brand look, no switcher).
 * Transparent at the top. After a small scroll it gets a blurred,
 * darkened background and a hairline border.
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

/* ── Scroll state (no setState-in-effect, no hydration mismatch) ── */
const SCROLL_THRESHOLD = 12; // px

function subscribeToScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}
function getScrolled() {
  return window.scrollY > SCROLL_THRESHOLD;
}
function getScrolledOnServer() {
  return false;
}

const CSS = `
.lnav {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 50;
  box-sizing: border-box;
  height: calc(64px + env(safe-area-inset-top, 0px));
  padding: env(safe-area-inset-top, 0px) max(24px, env(safe-area-inset-right, 0px)) 0 max(24px, env(safe-area-inset-left, 0px));
  background: transparent;
  border-bottom: 1px solid transparent;
  transition-property: background-color, border-color, backdrop-filter;
  transition-duration: 300ms;
  transition-timing-function: var(--ease-default);
}
.lnav-inner {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}
@media (min-width: 1024px) {
  .lnav {
    padding-left: max(32px, env(safe-area-inset-left, 0px));
    padding-right: max(32px, env(safe-area-inset-right, 0px));
  }
  .lnav-inner {
    max-width: 1200px;
    margin: 0 auto;
  }
}
.lnav[data-scrolled="true"] {
  background: color-mix(in srgb, var(--color-bg) 80%, transparent);
  border-bottom-color: var(--color-line);
}
@supports ((-webkit-backdrop-filter: blur(1px)) or (backdrop-filter: blur(1px))) {
  .lnav[data-scrolled="true"] {
    background: color-mix(in srgb, var(--color-bg) 80%, transparent);
    -webkit-backdrop-filter: blur(16px) saturate(140%);
    backdrop-filter: blur(16px) saturate(140%);
    border-bottom-color: var(--color-line);
  }
}

.lnav-brand {
  flex-shrink: 0;
  white-space: nowrap;
  font-family: var(--font-heading);
  font-size: 1.6rem;
  font-weight: 500;
  letter-spacing: -0.02em;
  color: var(--color-ink-strong);
  text-decoration: none;
}
.lnav-right {
  display: flex;
  align-items: center;
  gap: 24px;
  min-width: 0;
}
.lnav-link {
  white-space: nowrap;
  font-family: var(--font-ui);
  font-size: var(--type-ui-sm);
  letter-spacing: 0.04em;
  color: var(--color-text-dark);
  text-decoration: none;
  opacity: 0.85;
  transition: opacity 200ms var(--ease-default), color 200ms var(--ease-default);
}
@media (hover: hover) {
  .lnav-link:hover {
    opacity: 1;
    color: var(--color-ink-strong);
  }
}
.lnav-cta {
  flex-shrink: 0;
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  min-height: 44px;
  padding: 10px 20px;
  border-radius: 999px;
  border: 1px solid var(--color-ink-strong);
  background: transparent;
  font-family: var(--font-ui);
  font-size: var(--type-ui-sm);
  font-weight: 500;
  letter-spacing: 0.02em;
  color: var(--color-ink-strong);
  text-decoration: none;
  transition-property: background-color, color, border-color, transform;
  transition-duration: 200ms;
  transition-timing-function: var(--ease-default);
}
.lnav-cta:hover {
  background: var(--color-ink-strong);
  color: var(--color-cta-text);
  transform: translateY(-1px);
}
.lnav-brand:focus-visible,
.lnav-link:focus-visible,
.lnav-cta:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 3px;
  border-radius: 6px;
}
.lnav-cta:focus-visible {
  border-radius: 999px;
}

/* Small screens: brand + button only, so nothing wraps or crowds */
@media (max-width: 639px) {
  .lnav { padding-left: max(20px, env(safe-area-inset-left, 0px)); padding-right: max(20px, env(safe-area-inset-right, 0px)); }
  .lnav-link { display: none; }
  .lnav-cta { padding: 10px 16px; }
}

@media (prefers-reduced-motion: reduce) {
  .lnav, .lnav-link, .lnav-cta { transition: none; }
  .lnav-cta:hover { transform: none; }
}
`;

export function LandingNav() {
  const scrolled = useSyncExternalStore(subscribeToScroll, getScrolled, getScrolledOnServer);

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
    <>
      <style>{CSS}</style>
      <nav aria-label="Main navigation" className="lnav" data-scrolled={scrolled}>
        <div className="lnav-inner">
          <Link href="/" aria-label="WishMint — home" className="lnav-brand">
            wishmint
          </Link>

          <div className="lnav-right">
            <Link
              href="/#how-it-works"
              className="lnav-link"
              onClick={(e) => {
                if (document.getElementById("how-it-works")) {
                  e.preventDefault();
                  scrollToId("how-it-works");
                }
              }}
            >
              {en.nav.howItWorks}
            </Link>
            <Link
              href="/#pricing"
              className="lnav-link"
              onClick={(e) => {
                if (document.getElementById("pricing")) {
                  e.preventDefault();
                  scrollToId("pricing");
                }
              }}
            >
              {en.nav.pricing}
            </Link>
            <Link
              href="/#faq"
              className="lnav-link"
              onClick={(e) => {
                if (document.getElementById("faq")) {
                  e.preventDefault();
                  scrollToId("faq");
                }
              }}
            >
              {en.nav.faq}
            </Link>
            <Link href="/blog" className="lnav-link">
              {en.nav.blog}
            </Link>
            <Link href="/studio" className="lnav-cta">
              {en.nav.createGift}
            </Link>
          </div>
        </div>
      </nav>
    </>
  );
}