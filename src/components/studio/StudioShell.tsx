"use client";

// ============================================================
// Birthday Film — Gift Studio: StudioShell
// Two-column desktop layout, mobile bottom sheet, ReelProgress
// builder variant, PlanChip, step routing.
// Layout lives in CSS classes (not inline styles) so media
// queries work reliably on desktop and mobile.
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
import { triggerSideSparkles } from "@/lib/film/sideSparkles";

const TOTAL_STEPS = 5;

/**
 * StudioShell
 *
 * - Desktop (>=1024px): left panel (steps) + right panel (live phone preview).
 * - Mobile (<1024px): one step per screen + floating "Preview gift" button
 *   that opens an animated bottom sheet.
 * - ReelProgress variant="builder" in the header.
 * - PlanChip reads ?tier= on the client.
 */
export function StudioShell() {
  const [step, setStep] = useState(0); // 0-indexed
  const [sheetOpen, setSheetOpen] = useState(false);
  const prefersReduced = useReducedMotion();
  const fabRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const goToStep = useCallback(
    (nextStep: number) => {
      if (nextStep > step) {
        triggerSideSparkles();
      }
      setStep(Math.max(0, Math.min(TOTAL_STEPS - 1, nextStep)));
      window.scrollTo({ top: 0, behavior: prefersReduced ? "instant" : "smooth" });
    },
    [step, prefersReduced]
  );

  const next = useCallback(() => {
    triggerSideSparkles();
    goToStep(step + 1);
  }, [step, goToStep]);
  const back = useCallback(() => goToStep(step - 1), [step, goToStep]);

  const closeSheet = useCallback(() => {
    setSheetOpen(false);
    fabRef.current?.focus();
  }, []);

  // Lock body scroll and focus the close button while the sheet is open
  useEffect(() => {
    if (!sheetOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = previous;
    };
  }, [sheetOpen]);

  // Close the sheet on Escape (only while it is open)
  useEffect(() => {
    if (!sheetOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeSheet();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [sheetOpen, closeSheet]);

  // If the window grows to desktop width, the sheet is no longer needed
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches) setSheetOpen(false);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return (
    <>
      <div className="studio-root">
        {/* ── Header ─────────────────────────────────────── */}
        <header className="studio-header">
          <div className="studio-header-inner">
            <Link href="/" aria-label="WishMint — home" className="studio-brand">
              WishMint
            </Link>

            <div className="studio-reel">
              <ReelProgress
                total={TOTAL_STEPS}
                current={step}
                onJump={goToStep}
                variant="builder"
              />
            </div>

            <div className="studio-plan">
              <PlanChip />
            </div>
          </div>
        </header>

        {/* ── Body: steps + live preview ─────────────────── */}
        <div className="studio-body">
          <main id="studio-main" className="studio-main">
            {step === 0 && <Step1WhoIsThisFor onNext={next} />}
            {step === 1 && <Step2Memories onNext={next} onBack={back} />}
            {step === 2 && <Step3Moments onNext={next} onBack={back} />}
            {step === 3 && <Step4Mood onNext={next} onBack={back} />}
            {step === 4 && <Step5Seal onBack={back} />}
          </main>

          {/* Desktop only (hidden below 1024px by CSS) */}
          <aside aria-label="Live gift preview" className="studio-preview-panel">
            <MobilePreviewFrame label="Live preview">
              <LiveFilmPreview />
            </MobilePreviewFrame>
          </aside>
        </div>
      </div>

      {/* ── Mobile: floating "Preview gift" button ──────── */}
      <div className="studio-preview-fab-wrap">
        <button
          ref={fabRef}
          id="studio-preview-fab"
          type="button"
          className="studio-fab"
          aria-label="Preview gift"
          aria-haspopup="dialog"
          aria-expanded={sheetOpen}
          onClick={() => setSheetOpen(true)}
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

      {/* ── Mobile: bottom sheet ────────────────────────── */}
      {sheetOpen && (
        <>
          <div aria-hidden="true" className="studio-backdrop" onClick={closeSheet} />

          <div role="dialog" aria-modal="true" aria-label="Gift preview" className="studio-sheet">
            <div className="studio-sheet-head">
              <div aria-hidden="true" className="studio-sheet-handle" />
              <button
                ref={closeRef}
                type="button"
                className="studio-sheet-close"
                onClick={closeSheet}
                aria-label="Close preview"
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

            <div className="studio-sheet-body">
              <div className="studio-sheet-frame">
                <MobilePreviewFrame>
                  <LiveFilmPreview />
                </MobilePreviewFrame>
              </div>
            </div>
          </div>
        </>
      )}

      <style>{`
        /* ── Page shell ───────────────────────────────────── */
        .studio-root {
          display: flex;
          flex-direction: column;
          min-height: 100dvh;
          width: 100%;
          background: var(--color-bg);
          /* clip (not hidden) so position: sticky keeps working */
          overflow-x: clip;
        }

        /* ── Header ───────────────────────────────────────── */
        .studio-header {
          position: sticky;
          top: 0;
          z-index: 50;
          padding-top: env(safe-area-inset-top, 0px);
          background: color-mix(in srgb, var(--color-bg) 92%, transparent);
          -webkit-backdrop-filter: blur(12px);
          backdrop-filter: blur(12px);
          border-bottom: 1px solid rgba(255, 255, 255, 0.06);
        }
        .studio-header-inner {
          box-sizing: border-box;
          max-width: 1280px;
          min-height: 72px;
          margin: 0 auto;
          padding: 12px max(24px, env(safe-area-inset-right, 0px)) 12px max(24px, env(safe-area-inset-left, 0px));
          display: grid;
          grid-template-columns: auto minmax(0, 1fr) auto;
          align-items: center;
          column-gap: 16px;
          row-gap: 8px;
        }
        .studio-brand {
          font-family: var(--font-display), serif;
          font-size: 1.1rem;
          font-weight: 400;
          color: var(--color-text-dark);
          text-decoration: none;
          letter-spacing: 0.02em;
          opacity: 0.75;
          white-space: nowrap;
          min-height: 44px;
          display: inline-flex;
          align-items: center;
        }
        .studio-reel {
          min-width: 0;
          width: 100%;
          max-width: 360px;
          justify-self: center;
        }
        .studio-plan {
          min-width: 0;
          justify-self: end;
        }

        /* ── Body: two columns on desktop ─────────────────── */
        .studio-body {
          flex: 1;
          width: 100%;
          max-width: 1280px;
          margin: 0 auto;
          box-sizing: border-box;
          display: flex;
          justify-content: center;
        }
        .studio-main {
          flex: 1 1 0;
          min-width: 0;
          max-width: 100%;
          box-sizing: border-box;
          padding:
            32px
            max(20px, env(safe-area-inset-right, 0px))
            calc(112px + env(safe-area-inset-bottom, 0px))
            max(20px, env(safe-area-inset-left, 0px));
        }

        /* Preview panel: hidden on mobile, shown on desktop */
        .studio-preview-panel {
          display: none;
        }
        .studio-preview-fab-wrap {
          display: block;
        }

        @media (min-width: 1024px) {
          .studio-header-inner {
            padding-left: 24px;
            padding-right: 24px;
          }
          .studio-main {
            flex: 1 1 0;
            max-width: 600px;
            padding: 32px 24px 64px;
          }
          .studio-preview-panel {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 16px;
            width: 440px;
            flex-shrink: 0;
            box-sizing: border-box;
            padding: 32px 24px;
            position: sticky;
            top: 73px; /* header: 72px min-height + 1px border */
            height: calc(100dvh - 73px);
            overflow-y: auto;
          }
          .studio-preview-fab-wrap {
            display: none;
          }
        }

        /* Mobile header: brand + plan on row 1, reel on row 2 */
        @media (max-width: 1023px) {
          .studio-header-inner {
            grid-template-columns: minmax(0, 1fr) auto;
            padding-top: 10px;
            padding-bottom: 12px;
            min-height: 0;
          }
          .studio-reel {
            grid-column: 1 / -1;
            grid-row: 2;
            max-width: none;
            justify-self: stretch;
          }
        }

        /* ── Floating "Preview gift" button ───────────────── */
        .studio-fab {
          position: fixed;
          right: max(20px, env(safe-area-inset-right, 0px));
          bottom: calc(20px + env(safe-area-inset-bottom, 0px));
          z-index: 60;
          display: flex;
          align-items: center;
          gap: 8px;
          height: 52px;
          min-width: 44px;
          padding: 0 20px;
          border: none;
          border-radius: 26px;
          background: var(--theme-accent, var(--color-accent));
          color: var(--color-bg);
          font-family: var(--font-ui);
          font-size: var(--type-ui-sm);
          font-weight: 500;
          white-space: nowrap;
          cursor: pointer;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
          transition-property: transform, box-shadow;
          transition-duration: 200ms;
          transition-timing-function: var(--ease-default);
        }
        @media (hover: hover) {
          .studio-fab:hover {
            transform: translateY(-2px);
            box-shadow: 0 12px 40px rgba(0, 0, 0, 0.6);
          }
        }
        .studio-fab:focus-visible,
        .studio-sheet-close:focus-visible {
          outline: 2px solid var(--color-text-dark);
          outline-offset: 3px;
        }

        /* ── Bottom sheet ─────────────────────────────────── */
        .studio-backdrop {
          position: fixed;
          inset: 0;
          z-index: 70;
          background: var(--color-overlay);
          animation: studioFade 250ms var(--ease-default);
        }
        .studio-sheet {
          position: fixed;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: 80;
          display: flex;
          flex-direction: column;
          max-height: 90dvh;
          background: var(--color-bg);
          border-radius: var(--radius-lg) var(--radius-lg) 0 0;
          box-shadow: 0 -16px 64px rgba(0, 0, 0, 0.7);
          animation: studioSlide 350ms var(--ease-cinematic);
        }
        .studio-sheet-head {
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px 24px 12px;
        }
        .studio-sheet-handle {
          width: 36px;
          height: 4px;
          border-radius: 2px;
          background: rgba(255, 255, 255, 0.2);
        }
        .studio-sheet-close {
          display: flex;
          align-items: center;
          justify-content: center;
          min-width: 44px;
          min-height: 44px;
          padding: 8px;
          border: none;
          border-radius: 50%;
          background: none;
          color: var(--color-text-dark);
          opacity: 0.6;
          cursor: pointer;
          transition: opacity 150ms var(--ease-default);
        }
        .studio-sheet-close:hover {
          opacity: 1;
        }
        .studio-sheet-body {
          flex: 1;
          min-height: 0;
          overflow-y: auto;
          overflow-x: hidden;
          display: flex;
          justify-content: center;
          padding: 16px 16px calc(32px + env(safe-area-inset-bottom, 0px));
        }
        .studio-sheet-frame {
          max-width: 100%;
          min-width: 0;
        }

        @keyframes studioFade {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        @keyframes studioSlide {
          from { transform: translateY(100%); }
          to   { transform: translateY(0); }
        }

        /* ── Shared step styles ───────────────────────────── */
        .step-section {
          display: flex;
          flex-direction: column;
          width: 100%;
          min-width: 0;
          max-width: 520px;
          box-sizing: border-box;
          padding-bottom: var(--space-16);
        }
        .step-heading {
          font-family: var(--font-display), var(--font-display-deva), serif;
          font-size: clamp(1.75rem, 4vw, 2.5rem);
          font-weight: 300;
          color: var(--color-text-dark);
          letter-spacing: 0.01em;
          line-height: 1.2;
          margin-bottom: var(--space-8);
        }
        .field-group {
          display: flex;
          flex-direction: column;
          gap: var(--space-2);
          margin-bottom: var(--space-6);
        }
        .field-label {
          font-family: var(--font-ui);
          font-size: var(--type-ui-xs);
          color: var(--color-text-dark);
          opacity: 0.5;
          letter-spacing: 0.1em;
          text-transform: uppercase;
        }

        .studio-input {
          display: block;
          box-sizing: border-box;
          width: 100%;
          min-width: 0;
          max-width: 100%;
          min-height: 52px;
          padding: var(--space-3) var(--space-4);
          border-radius: var(--radius-md);
          border: 1.5px solid rgba(255, 255, 255, 0.1);
          background: rgba(255, 255, 255, 0.04);
          color: var(--color-text-dark);
          font-family: var(--font-ui);
          font-size: var(--type-ui-md);
          line-height: 1.5;
          outline: none;
          -webkit-appearance: none;
          appearance: none;
          transition-property: border-color, background;
          transition-duration: 200ms;
          transition-timing-function: var(--ease-default);
        }
        /* Native date inputs have a wide intrinsic size on mobile */
        .studio-input[type="date"] {
          min-width: 0;
          -webkit-min-logical-width: calc(100% - 2px);
        }
        textarea.studio-input {
          resize: vertical;
        }
        .studio-input::placeholder {
          color: var(--color-text-dark);
          opacity: 0.3;
        }
        .studio-input:focus {
          border-color: var(--theme-accent, var(--color-accent));
          background: rgba(255, 255, 255, 0.06);
          outline: none;
        }

        .studio-primary-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          box-sizing: border-box;
          height: 52px;
          min-height: 44px;
          padding: 0 var(--space-6);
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
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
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

        .studio-ghost-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          box-sizing: border-box;
          height: 52px;
          min-height: 44px;
          padding: 0 var(--space-5);
          border-radius: var(--radius-lg);
          border: 1.5px solid rgba(255, 255, 255, 0.15);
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
          border-color: rgba(255, 255, 255, 0.3);
        }

        /* ── Reduced motion ───────────────────────────────── */
        @media (prefers-reduced-motion: reduce) {
          .studio-backdrop,
          .studio-sheet {
            animation: none;
          }
          .studio-fab,
          .studio-sheet-close,
          .studio-input,
          .studio-primary-btn,
          .studio-ghost-btn {
            transition: none;
          }
          .studio-fab:hover,
          .studio-primary-btn:hover:not(:disabled) {
            transform: none;
          }
        }
      `}</style>
    </>
  );
}