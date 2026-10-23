"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import en from "@/lib/messages/en.json";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";

/**
 * HeroSection — Full-screen cinematic hero (100dvh).
 * One intentional animation: a single soft light orb that breathes.
 * Film grain via .grain-overlay utility from tokens.css.
 * prefers-reduced-motion: no orb animation, static layout.
 */
export function HeroSection() {
  const prefersReduced = useReducedMotion();
  const orbRef = useRef<HTMLDivElement>(null);

  // Subtle parallax on mouse move — desktop only, not on reduced motion
  useEffect(() => {
    if (prefersReduced || typeof window === "undefined") return;
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const handleMouseMove = (e: MouseEvent) => {
      const orb = orbRef.current;
      if (!orb) return;
      const x = (e.clientX / window.innerWidth - 0.5) * 24;
      const y = (e.clientY / window.innerHeight - 0.5) * 16;
      orb.style.transform = `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`;
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [prefersReduced]);

  return (
    <section
      aria-label="Hero"
      className="grain-overlay relative flex flex-col items-center justify-center"
      style={{
        minHeight: "100dvh",
        background: "var(--color-bg)",
        overflow: "hidden",
        paddingTop: "env(safe-area-inset-top, 0px)",
        paddingBottom: "env(safe-area-inset-bottom, 0px)",
      }}
    >
      {/* Soft light orb — the one intentional animation */}
      {!prefersReduced && (
        <div
          ref={orbRef}
          aria-hidden="true"
          style={{
            position: "absolute",
            top: "42%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: "min(90vw, 640px)",
            height: "min(90vw, 640px)",
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(183,110,121,0.13) 0%, rgba(183,110,121,0.04) 45%, transparent 70%)",
            filter: "blur(60px)",
            animation: "orbBreathe 8s var(--ease-default) infinite",
            pointerEvents: "none",
            zIndex: 0,
            transition: "transform 600ms var(--ease-cinematic)",
          }}
        />
      )}

      {/* Reduced-motion: static glow instead */}
      {prefersReduced && (
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            top: "42%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: "min(70vw, 500px)",
            height: "min(70vw, 500px)",
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(183,110,121,0.08) 0%, transparent 70%)",
            filter: "blur(60px)",
            pointerEvents: "none",
            zIndex: 0,
          }}
        />
      )}

      {/* Content */}
      <div
        className="relative flex flex-col items-center text-center px-6"
        style={{
          zIndex: 1,
          maxWidth: "720px",
          gap: "var(--space-8)",
        }}
      >
        {/* Overline — brand mark */}
        <p
          aria-hidden="true"
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: "var(--type-ui-xs)",
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            color: "var(--color-accent)",
            opacity: 0.7,
          }}
        >
          Birthday Film
        </p>

        {/* H1 — headline from en.json */}
        <h1
          style={{
            fontFamily: "var(--font-display), var(--font-display-deva), serif",
            fontSize: "var(--type-display-xl)",
            fontWeight: 300,
            lineHeight: 1.12,
            color: "var(--color-text-dark)",
            letterSpacing: "-0.01em",
            margin: 0,
          }}
        >
          {en.landing.headline}
        </h1>

        {/* Subtext */}
        <p
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: "var(--type-body-lg)",
            fontWeight: 400,
            lineHeight: 1.55,
            color: "var(--color-text-dark)",
            opacity: 0.6,
            maxWidth: "480px",
            margin: 0,
          }}
        >
          {en.landing.subtext}
        </p>

        {/* CTA */}
        <Link
          href="/studio"
          className="inline-flex items-center justify-center rounded-full transition-all"
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: "var(--type-ui-md)",
            fontWeight: 500,
            padding: "14px 32px",
            minHeight: "52px",
            background: "var(--color-accent)",
            color: "var(--color-bg)",
            letterSpacing: "0.02em",
            boxShadow: "0 4px 32px rgba(183, 110, 121, 0.35)",
            transitionProperty: "background, box-shadow, transform",
            transitionDuration: "250ms",
            transitionTimingFunction: "var(--ease-default)",
          }}
          onMouseEnter={(e) => {
            if (prefersReduced) return;
            (e.currentTarget as HTMLElement).style.background =
              "var(--color-accent-hover)";
            (e.currentTarget as HTMLElement).style.transform =
              "translateY(-2px)";
            (e.currentTarget as HTMLElement).style.boxShadow =
              "0 8px 40px rgba(183, 110, 121, 0.45)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.background =
              "var(--color-accent)";
            (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
            (e.currentTarget as HTMLElement).style.boxShadow =
              "0 4px 32px rgba(183, 110, 121, 0.35)";
          }}
        >
          {en.landing.cta}
        </Link>
      </div>

      {/* Scroll indicator */}
      {!prefersReduced && (
        <div
          aria-hidden="true"
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
          style={{ zIndex: 1 }}
        >
          <div
            style={{
              width: "1px",
              height: "48px",
              background:
                "linear-gradient(to bottom, var(--color-accent), transparent)",
              opacity: 0.4,
              animation: "scrollPulse 2.5s var(--ease-default) infinite",
            }}
          />
        </div>
      )}

      {/* Keyframes */}
      <style>{`
        @keyframes orbBreathe {
          0%, 100% { opacity: 0.8; transform: translate(-50%, -50%) scale(1); }
          50%       { opacity: 1;   transform: translate(-50%, -50%) scale(1.06); }
        }
        @keyframes scrollPulse {
          0%, 100% { opacity: 0.4; transform: translateX(-50%) scaleY(1); }
          50%       { opacity: 0.7; transform: translateX(-50%) scaleY(1.15); }
        }
        @media (prefers-reduced-motion: reduce) {
          @keyframes orbBreathe    { 0%, 100% { opacity: 0.8; } }
          @keyframes scrollPulse  { 0%, 100% { opacity: 0.4; } }
        }
      `}</style>
    </section>
  );
}
