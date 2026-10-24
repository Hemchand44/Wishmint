"use client";

// ============================================================
// Birthday Film — Gift Studio: StudioShell
// The top-level shell: two-column desktop layout, mobile bottom
// sheet, ReelProgress builder variant, PlanChip, step routing.
// ============================================================

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ReelProgress } from "@/components/ui/ReelProgress";
import { MobilePreviewFrame } from "@/components/studio/MobilePreviewFrame";
import { LiveFilmPreview } from "@/components/studio/LiveFilmPreview";
import { PlanChip } from "@/components/studio/PlanChip";
import { Step1WhoIsThisFor } from "@/components/studio/Step1WhoIsThisFor";
import { Step2Memories } from "@/components/studio/Step2Memories";
import { Step3Moments } from "@/components/studio/Step3Moments";
import { Step4Mood } from "@/components/studio/Step4Mood";
import { Step5Seal } from "@/components/studio/Step5Seal";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";

const TOTAL_STEPS = 5;

/**
 * StudioShell
 *
 * - Desktop (≥1024px): left panel (steps) + right panel (live phone preview).
 * - Mobile (<1024px): one-step-per-screen + floating "Preview gift" button
 *   that opens an animated bottom sheet.
 * - ReelProgress variant="builder" at the top of the left panel.
 * - PlanChip reads ?tier= once on mount via useSearchParams.
 */
export function StudioShell() {
  const [step, setStep] = useState(0); // 0-indexed
  const [sheetOpen, setSheetOpen] = useState(false);
  const prefersReduced = useReducedMotion();
  const mainRef = useRef<HTMLElement>(null);

  const goToStep = useCallback(
    (nextStep: number) => {
      setStep(Math.max(0, Math.min(TOTAL_STEPS - 1, nextStep)));
      // Scroll the left panel back to top on step change
      if (mainRef.current) {
        mainRef.current.scrollTop = 0;
      }
      window.scrollTo({ top: 0, behavior: prefersReduced ? "instant" : "smooth" });
    },
    [prefersReduced]
  );

  const next = useCallback(() => goToStep(step + 1), [step, goToStep]);
  const back = useCallback(() => goToStep(step - 1), [step, goToStep]);

  // Lock body scroll when mobile sheet is open
  useEffect(() => {
    if (sheetOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [sheetOpen]);

  // Close sheet on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSheetOpen(false);
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  return (
    <>
      {/* ── Page-level layout ──────────────────────────────── */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          minHeight: "100dvh",
          background: "var(--color-bg)",
        }}
      >
        {/* ── Studio chrome: header ──────────────────────── */}
        <header
          style={{
            position: "sticky",
            top: 0,
            zIndex: 50,
            background: "rgba(14,14,16,0.92)",
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)",
            borderBottom: "1px solid rgba(255,255,255,0.06)",
          }}
        >
          <div
            style={{
              maxWidth: "1280px",
              margin: "0 auto",
              padding: "var(--space-3) var(--space-6)",
              display: "flex",
              alignItems: "center",
              gap: "var(--space-4)",
              flexWrap: "wrap",
            }}
          >
            {/* Brand */}
            <Link
              href="/"
              aria-label="Birthday Film — home"
              style={{
                fontFamily: "var(--font-display), serif",
                fontSize: "1.1rem",
                fontWeight: 400,
                color: "var(--color-text-dark)",
                textDecoration: "none",
                letterSpacing: "0.02em",
                opacity: 0.75,
                flexShrink: 0,
              }}
            >
              Birthday Film
            </Link>

            {/* ReelProgress — centred */}
            <div style={{ flex: 1, minWidth: "200px", maxWidth: "360px" }}>
              <ReelProgress
                total={TOTAL_STEPS}
                current={step}
                onJump={goToStep}
                variant="builder"
              />
            </div>

            {/* Plan chip — right side */}
            <div style={{ marginLeft: "auto" }}>
              <PlanChip />
            </div>
          </div>
        </header>

        {/* ── Main two-column area ────────────────────────── */}
        <div
          style={{
            flex: 1,
            display: "flex",
            maxWidth: "1280px",
            margin: "0 auto",
            width: "100%",
          }}
        >
          {/* Left panel: steps */}
          <main
            ref={mainRef}
            id="studio-main"
            style={{
              flex: 1,
              padding: "var(--space-8) var(--space-6)",
              overflowY: "auto",
              maxWidth: "600px",
            }}
          >
            {step === 0 && (
              <Step1WhoIsThisFor onNext={next} />
            )}
            {step === 1 && (
              <Step2Memories onNext={next} onBack={back} />
            )}
            {step === 2 && (
              <Step3Moments onNext={next} onBack={back} />
            )}
            {step === 3 && (
              <Step4Mood onNext={next} onBack={back} />
            )}
            {step === 4 && (
              <Step5Seal onBack={back} />
            )}
          </main>

          {/* Right panel: live phone preview — desktop only */}
          <aside
            aria-label="Live gift preview"
            style={{
              width: "440px",
              flexShrink: 0,
              padding: "var(--space-8) var(--space-6)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "var(--space-4)",
              position: "sticky",
              top: "73px", // header height
              height: "calc(100dvh - 73px)",
              overflowY: "auto",
              // Hidden on mobile — shown via JS class below
            }}
            className="studio-preview-panel"
          >
            <MobilePreviewFrame label="Live preview">
              <LiveFilmPreview />
            </MobilePreviewFrame>
          </aside>
        </div>
      </div>

      {/* ── Mobile: Floating "Preview gift" button ─────────── */}
      <div className="studio-preview-fab-wrap">
        <button
          id="studio-preview-fab"
          aria-label="Preview gift"
          aria-expanded={sheetOpen}
          onClick={() => setSheetOpen(true)}
          style={{
            position: "fixed",
            bottom: "calc(var(--space-6) + env(safe-area-inset-bottom, 0px))",
            right: "var(--space-6)",
            zIndex: 60,
            display: "flex",
            alignItems: "center",
            gap: "var(--space-2)",
            padding: "0 var(--space-5)",
            height: "52px",
            borderRadius: "26px",
            border: "none",
            background: "var(--theme-accent, var(--color-accent))",
            color: "var(--color-bg)",
            fontFamily: "var(--font-ui)",
            fontSize: "var(--type-ui-sm)",
            fontWeight: 500,
            cursor: "pointer",
            boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
            whiteSpace: "nowrap",
            transitionProperty: "transform, box-shadow",
            transitionDuration: "200ms",
            transitionTimingFunction: "var(--ease-default)",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = "translateY(-2px)";
            e.currentTarget.style.boxShadow = "0 12px 40px rgba(0,0,0,0.6)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow = "0 8px 32px rgba(0,0,0,0.5)";
          }}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
          Preview gift
        </button>
      </div>

      {/* ── Mobile: Bottom sheet ────────────────────────────── */}
      {sheetOpen && (
        <>
          {/* Backdrop */}
          <div
            aria-hidden="true"
            onClick={() => setSheetOpen(false)}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.7)",
              zIndex: 70,
              animation: prefersReduced
                ? "none"
                : "fadeIn 250ms var(--ease-default)",
            }}
          />

          {/* Sheet panel */}
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Gift preview"
            style={{
              position: "fixed",
              bottom: 0,
              left: 0,
              right: 0,
              zIndex: 80,
              background: "#0A0A0C",
              borderRadius: "var(--radius-lg) var(--radius-lg) 0 0",
              boxShadow: "0 -16px 64px rgba(0,0,0,0.7)",
              maxHeight: "90dvh",
              display: "flex",
              flexDirection: "column",
              animation: prefersReduced
                ? "none"
                : "slideUp 350ms var(--ease-cinematic)",
            }}
          >
            {/* Drag handle + close */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "var(--space-4) var(--space-6) var(--space-3)",
                flexShrink: 0,
              }}
            >
              <div
                aria-hidden="true"
                style={{
                  width: "36px",
                  height: "4px",
                  borderRadius: "2px",
                  background: "rgba(255,255,255,0.2)",
                }}
              />
              <button
                onClick={() => setSheetOpen(false)}
                aria-label="Close preview"
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "var(--color-text-dark)",
                  opacity: 0.5,
                  padding: "var(--space-2)",
                  minWidth: "44px",
                  minHeight: "44px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: "50%",
                  transitionProperty: "opacity",
                  transitionDuration: "150ms",
                  transitionTimingFunction: "var(--ease-default)",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.opacity = "1")}
                onMouseLeave={(e) => (e.currentTarget.style.opacity = "0.5")}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Preview content */}
            <div
              style={{
                flex: 1,
                overflowY: "auto",
                display: "flex",
                justifyContent: "center",
                padding: "var(--space-4) var(--space-4) var(--space-8)",
                paddingBottom: "calc(var(--space-8) + env(safe-area-inset-bottom, 0px))",
              }}
            >
              <MobilePreviewFrame>
                <LiveFilmPreview />
              </MobilePreviewFrame>
            </div>
          </div>
        </>
      )}

      {/* ── Shared CSS for studio elements ─────────────────── */}
      <style>{`
        /* Responsive: hide preview panel on mobile, show FAB instead */
        .studio-preview-panel {
          display: none;
        }
        .studio-preview-fab-wrap {
          display: block;
        }
        @media (min-width: 1024px) {
          .studio-preview-panel {
            display: flex;
          }
          .studio-preview-fab-wrap {
            display: none;
          }
        }

        /* Shared step section */
        .step-section {
          display: flex;
          flex-direction: column;
          max-width: 520px;
          padding-bottom: var(--space-16);
        }

        /* Step heading */
        .step-heading {
          font-family: var(--font-display), var(--font-display-deva), serif;
          font-size: clamp(1.75rem, 4vw, 2.5rem);
          font-weight: 300;
          color: var(--color-text-dark);
          letter-spacing: 0.01em;
          line-height: 1.2;
          margin-bottom: var(--space-8);
        }

        /* Field group */
        .field-group {
          display: flex;
          flex-direction: column;
          gap: var(--space-2);
          margin-bottom: var(--space-6);
        }

        /* Field label */
        .field-label {
          font-family: var(--font-ui);
          font-size: var(--type-ui-xs);
          color: var(--color-text-dark);
          opacity: 0.5;
          letter-spacing: 0.1em;
          text-transform: uppercase;
        }

        /* Studio text input */
        .studio-input {
          display: block;
          width: 100%;
          padding: var(--space-3) var(--space-4);
          border-radius: var(--radius-md);
          border: 1.5px solid rgba(255,255,255,0.1);
          background: rgba(255,255,255,0.04);
          color: var(--color-text-dark);
          font-family: var(--font-ui);
          font-size: var(--type-ui-md);
          line-height: 1.5;
          min-height: 52px;
          transition-property: border-color, background;
          transition-duration: 200ms;
          transition-timing-function: var(--ease-default);
          outline: none;
          -webkit-appearance: none;
        }
        .studio-input::placeholder {
          color: var(--color-text-dark);
          opacity: 0.3;
        }
        .studio-input:focus {
          border-color: var(--theme-accent, var(--color-accent));
          background: rgba(255,255,255,0.06);
          outline: none;
        }

        /* Primary button */
        .studio-primary-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 0 var(--space-6);
          height: 52px;
          min-height: 44px;
          border-radius: var(--radius-lg);
          border: none;
          background: var(--theme-accent, var(--color-accent));
          color: var(--color-bg);
          font-family: var(--font-ui);
          font-size: var(--type-ui-md);
          font-weight: 500;
          cursor: pointer;
          transition-property: transform, box-shadow, opacity;
          transition-duration: 200ms;
          transition-timing-function: var(--ease-default);
        }
        .studio-primary-btn:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 8px 24px rgba(0,0,0,0.35);
        }
        .studio-primary-btn:active:not(:disabled) {
          transform: translateY(0);
        }
        .studio-primary-btn:disabled,
        .studio-primary-btn[aria-disabled="true"] {
          opacity: 0.35;
          cursor: not-allowed;
          transform: none;
        }

        /* Ghost button */
        .studio-ghost-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 0 var(--space-5);
          height: 52px;
          min-height: 44px;
          border-radius: var(--radius-lg);
          border: 1.5px solid rgba(255,255,255,0.15);
          background: transparent;
          color: var(--color-text-dark);
          font-family: var(--font-ui);
          font-size: var(--type-ui-md);
          cursor: pointer;
          opacity: 0.7;
          transition-property: opacity, border-color;
          transition-duration: 200ms;
          transition-timing-function: var(--ease-default);
        }
        .studio-ghost-btn:hover {
          opacity: 1;
          border-color: rgba(255,255,255,0.3);
        }

        /* Bottom-sheet animations */
        @keyframes fadeIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        @keyframes slideUp {
          from { transform: translateY(100%); }
          to   { transform: translateY(0); }
        }
        @media (prefers-reduced-motion: reduce) {
          @keyframes fadeIn  { from { opacity: 1; } to { opacity: 1; } }
          @keyframes slideUp { from { transform: translateY(0); } to { transform: translateY(0); } }
        }
      `}</style>
    </>
  );
}
