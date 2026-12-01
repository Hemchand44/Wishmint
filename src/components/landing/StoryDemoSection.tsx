"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";
import { DEMO_SCENES, DEMO_VH_PER_MOMENT } from "@/lib/config/story-demo";

/*
 * Height tokens that MUST stay in sync with StoryDemoInner:
 *
 * Desktop (≥ lg = 1024px):
 *   – Section header padding: var(--space-24) top + var(--space-16) bottom
 *     = 96px + 64px = 160px
 *   – Sticky scroll region: DEMO_SCENES.length (8) × 75vh = 600vh
 *   → Total: calc(160px + 600vh)
 *
 * Mobile (< lg):
 *   – No sticky scroll; height is natural content.
 *   – ScaledPhone at scale 0.78: (879px shell) × 0.78 ≈ 685px
 *   – Plus section header (~160px), dots, copy, buttons, padding ≈ 300px
 *   → Reserve 960px as a safe lower bound.
 */
const DESKTOP_PLACEHOLDER_HEIGHT = `calc(160px + ${DEMO_SCENES.length * DEMO_VH_PER_MOMENT}vh)`;
const MOBILE_PLACEHOLDER_HEIGHT = "960px";

// Lazy-load the heavy inner component so it does not affect first paint
const StoryDemoInner = dynamic(
  () =>
    import("./StoryDemoInner").then((m) => ({
      default: m.StoryDemoInner,
    })),
  {
    ssr: false,
    // No loading spinner — the outer wrapper already reserves height.
    loading: () => null,
  }
);

/**
 * StoryDemoSection — replaces DemoSection on the landing page.
 *
 * Shows the REAL StoryStage (story film) inside a phone frame, driven by
 * scroll exactly as DemoSection did with its custom PhoneScreen.
 *
 * Layout contract (identical to DemoSection):
 *   • The outer <div id="demo"> always reserves the same height so nothing
 *     below it shifts when the inner component mounts.
 *   • After mount it dispatches "demo-section-mounted" so LandingNav's
 *     pending hash-scroll can re-run once the real height is in place.
 */
const DEMO_BACKGROUND =
  "linear-gradient(180deg, var(--color-bg) 0%, var(--color-bg-blush) 50%, var(--color-bg) 100%)";

export function StoryDemoSection() {
  const prefersReduced = useReducedMotion();
  const sentinelRef = useRef<HTMLDivElement>(null);
  const [shouldRender, setShouldRender] = useState(false);
  const [innerMounted, setInnerMounted] = useState(false);

  // Trigger lazy-load when section approaches the viewport
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setShouldRender(true);
          observer.disconnect();
        }
      },
      {
        rootMargin: "400px 0px", // start loading 400px before visible
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Once StoryDemoInner has mounted, fire a custom event so that any
  // pending hash-scroll (e.g. /#pricing on first load) can re-run after
  // the real section height has been established.
  useEffect(() => {
    if (!shouldRender) return;
    // Give the dynamic import one frame to paint before signalling
    const raf = requestAnimationFrame(() => {
      setInnerMounted(true);
      window.dispatchEvent(new CustomEvent("demo-section-mounted"));
    });
    return () => cancelAnimationFrame(raf);
  }, [shouldRender]);

  // While the placeholder is showing, reserve the same space the loaded
  // section will occupy so there is no layout shift.
  const showPlaceholder = !innerMounted;

  return (
    <div
      id="demo"
      ref={sentinelRef}
      style={{
        background: DEMO_BACKGROUND,
      }}
    >
      {/* Height-reserving placeholder — removed once inner component mounts */}
      {showPlaceholder && (
        <>
          {/* Desktop skeleton */}
          <div
            className="demo-desktop-skeleton"
            style={{
              minHeight: DESKTOP_PLACEHOLDER_HEIGHT,
              alignItems: "flex-start",
              justifyContent: "center",
              paddingTop: "var(--space-24)",
            }}
            aria-hidden="true"
          >
            <div
              style={{
                width: "270px",
                height: "634px",
                borderRadius: "40px",
                border: "8px solid #1C1C1E",
                background: "var(--color-surface)",
                boxShadow: "var(--shadow-card)",
                opacity: 0.6,
                animation: "demoPulse 2s cubic-bezier(0.25, 0.1, 0.25, 1) infinite",
                marginTop: "var(--space-16)",
              }}
            />
          </div>

          {/* Mobile skeleton */}
          <div
            className="demo-mobile-skeleton"
            style={{
              minHeight: MOBILE_PLACEHOLDER_HEIGHT,
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "center",
              paddingTop: "var(--space-24)",
            }}
            aria-hidden="true"
          >
            <div
              style={{
                width: "270px",
                height: "534px",
                borderRadius: "40px",
                border: "8px solid #1C1C1E",
                background: "var(--color-surface)",
                boxShadow: "var(--shadow-card)",
                opacity: 0.6,
                animation: "demoPulse 2s cubic-bezier(0.25, 0.1, 0.25, 1) infinite",
              }}
            />
          </div>

          <style>{`
            .demo-desktop-skeleton {
              display: none;
            }
            .demo-mobile-skeleton {
              display: flex;
            }
            @media (min-width: 1024px) {
              .demo-desktop-skeleton {
                display: flex !important;
              }
              .demo-mobile-skeleton {
                display: none !important;
              }
            }
            @keyframes demoPulse {
              0%, 100% { opacity: 0.4; }
              50%       { opacity: 0.65; }
            }
            @media (prefers-reduced-motion: reduce) {
              @keyframes demoPulse { 0%, 100% { opacity: 0.4; } }
            }
          `}</style>
        </>
      )}

      {shouldRender && <StoryDemoInner prefersReduced={prefersReduced} />}
    </div>
  );
}
