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
import { MobilePreviewFrame } from "@/components/studio/MobilePreviewFrame";
import { LiveFilmPreview } from "@/components/studio/LiveFilmPreview";
import { PlanChip } from "@/components/studio/PlanChip";
import { StudioProgress } from "@/components/studio/StudioProgress";
import { Step1WhoIsThisFor } from "@/components/studio/Step1WhoIsThisFor";
import { Step2Memories } from "@/components/studio/Step2Memories";
import { Step3Moments } from "@/components/studio/Step3Moments";
import { Step4Mood } from "@/components/studio/Step4Mood";
import { Step5Seal } from "@/components/studio/Step5Seal";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";
import { triggerSideSparkles } from "@/lib/film/sideSparkles";
import en from "@/lib/messages/en.json";
import { useDraft } from "@/lib/studio/DraftContext";
import { OCCASIONS } from "@/lib/config/occasions";

const TOTAL_STEPS = 5;

const STEP_LABELS = [
  en.studio.steps["1"].title,
  en.studio.steps["2"].title,
  en.studio.steps["3"].title,
  en.studio.steps["4"].title,
  en.studio.steps["5"].title,
];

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
  const { draft } = useDraft();
  const [step, setStep] = useState(0); // 0-indexed
  const [sheetOpen, setSheetOpen] = useState(false);
  const [previewKey, setPreviewKey] = useState(0); // bump to replay preview
  const prefersReduced = useReducedMotion();
  const fabRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  // Map studio step (0-indexed) to the scene the preview starts at
  const STEP_START_SCENES: Array<import("@/components/film/story/types").SceneId> = [
    "envelope",  // step 0: who is this for
    "mints",     // step 1: memories → wish mints
    "moments",   // step 2: photos
    "envelope",  // step 3: mood/theme — restart from top to see theme change
    "letter",    // step 4: letter
  ];
  const previewStartAt = STEP_START_SCENES[step] ?? "envelope";

  const goToStep = useCallback(
    (nextStep: number) => {
      if (nextStep > step) {
        triggerSideSparkles();
      }
      setStep(Math.max(0, Math.min(TOTAL_STEPS - 1, nextStep)));
      setPreviewKey((k) => k + 1); // re-mount preview at the step's start scene
      window.scrollTo({ top: 0, behavior: prefersReduced ? "instant" : "smooth" });
      document.getElementById("studio-main")?.scrollTo({ top: 0, behavior: prefersReduced ? "instant" : "smooth" });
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
            {/* Home pill */}
            <Link href="/" aria-label="WishMint — home" className="studio-home-pill">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polyline points="15 18 9 12 15 6" />
              </svg>
              {en.studio.header.home}
            </Link>

            {/* Current step label pill — hidden below 640px */}
            <span className="studio-step-label-pill" aria-hidden="true">
              {STEP_LABELS[step]}
            </span>

            {/* Segmented progress */}
            <div className="studio-reel">
              <StudioProgress
                total={TOTAL_STEPS}
                current={step}
                onJump={goToStep}
                labels={STEP_LABELS}
              />
            </div>

            {/* Price chip */}
            <div className="studio-plan">
              <PlanChip free={OCCASIONS[draft.occasion].free} />
            </div>
          </div>
        </header>

        {/* ── Body: steps + live preview ─────────────────── */}
        <div className="studio-body">
          <main id="studio-main" className="studio-main">
            {/* Step kicker */}
            <p className="step-kicker">
              {en.studio.stepKicker
                .replace("{n}", String(step + 1))
                .replace("{total}", String(TOTAL_STEPS))}
            </p>
            {step === 0 && <Step1WhoIsThisFor onNext={next} />}
            {step === 1 && <Step2Memories onNext={next} onBack={back} />}
            {step === 2 && <Step3Moments onNext={next} onBack={back} />}
            {step === 3 && <Step4Mood onNext={next} onBack={back} />}
            {step === 4 && <Step5Seal onBack={back} />}
          </main>

          {/* Desktop only (hidden below 1024px by CSS) */}
          <aside aria-label="Live gift preview" className="studio-preview-panel">
            {/* Toolbar: Live preview label + Replay button */}
            <div className="studio-preview-toolbar">
              <span className="studio-preview-live-label">
                {en.studio.preview.liveLabel}
              </span>
              <button
                type="button"
                className="studio-replay-btn"
                aria-label={en.studio.preview.replay}
                onClick={() => setPreviewKey((k) => k + 1)}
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
                  <polyline points="1 4 1 10 7 10" />
                  <path d="M3.51 15a9 9 0 1 0 .49-3.14" />
                </svg>
              </button>
            </div>

            <MobilePreviewFrame
              width="clamp(270px, calc((100dvh - 215px) * 0.48), 310px)"
              screenHeight="clamp(460px, calc(100dvh - 215px), 620px)"
            >
              <LiveFilmPreview key={previewKey} startAt={previewStartAt} />
            </MobilePreviewFrame>

            {/* Caption pill */}
            <p className="studio-preview-caption" aria-hidden="true">
              {en.studio.preview.caption}
            </p>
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
          <span className="studio-fab-dot" aria-hidden="true" />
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
              <div className="studio-sheet-bar">
                <span className="studio-sheet-title">
                  <span className="studio-sheet-dot" aria-hidden="true" />
                  Live Film Preview
                </span>
                <button
                  ref={closeRef}
                  type="button"
                  className="studio-sheet-close"
                  onClick={closeSheet}
                  aria-label="Close preview"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <path d="M18 6L6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="studio-sheet-body">
              <div className="studio-sheet-frame">
                <MobilePreviewFrame compact>
                  <LiveFilmPreview key={previewKey} startAt={previewStartAt} />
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
          background: rgba(254, 249, 243, 0.92);
          -webkit-backdrop-filter: blur(16px);
          backdrop-filter: blur(16px);
          border-bottom: 1px solid rgba(183, 110, 121, 0.18);
          box-shadow: 0 4px 20px -4px rgba(168, 90, 100, 0.05);
        }
        .studio-header-inner {
          box-sizing: border-box;
          max-width: 1280px;
          min-height: 64px;
          margin: 0 auto;
          padding: 10px max(24px, env(safe-area-inset-right, 0px)) 10px max(24px, env(safe-area-inset-left, 0px));
          display: grid;
          grid-template-columns: auto auto minmax(0, 1fr) auto;
          align-items: center;
          column-gap: 12px;
          row-gap: 8px;
        }

        /* Home pill */
        .studio-home-pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          height: 40px;
          padding: 0 16px;
          border-radius: 999px;
          border: 1px solid rgba(183, 110, 121, 0.24);
          background: #FFFDFB;
          font-family: var(--font-ui);
          font-size: 0.75rem;
          font-weight: 600;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: var(--color-ink-strong);
          text-decoration: none;
          white-space: nowrap;
          box-shadow: 0 1px 4px rgba(168, 90, 100, 0.05);
          transition:
            background-color 180ms var(--ease-default),
            border-color 180ms var(--ease-default),
            color 180ms var(--ease-default),
            transform 180ms var(--ease-default),
            box-shadow 180ms var(--ease-default);
        }
        @media (hover: hover) {
          .studio-home-pill:hover {
            background: #FFF5F0;
            border-color: rgba(183, 110, 121, 0.38);
            color: var(--color-accent-strong);
            transform: translateY(-1px);
            box-shadow: 0 3px 8px rgba(168, 90, 100, 0.1);
          }
        }
        .studio-home-pill:focus-visible {
          outline: 2px solid var(--color-accent);
          outline-offset: 2px;
        }

        /* Step label pill — non-interactive */
        .studio-step-label-pill {
          display: inline-flex;
          align-items: center;
          height: 40px;
          max-width: 220px;
          padding: 0 14px;
          border-radius: 999px;
          border: 1px solid rgba(183, 110, 121, 0.2);
          background: rgba(255, 253, 251, 0.9);
          font-family: var(--font-ui);
          font-size: 0.72rem;
          font-weight: 600;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--color-accent-strong);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          box-shadow: 0 1px 3px rgba(168, 90, 100, 0.04);
          user-select: none;
        }
        @media (max-width: 639px) {
          .studio-step-label-pill {
            display: none;
          }
        }

        .studio-reel {
          min-width: 0;
          width: 100%;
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
            calc(176px + env(safe-area-inset-bottom, 0px))
            max(20px, env(safe-area-inset-left, 0px));
        }

        /* ── Step kicker ──────────────────────────────────── */
        .step-kicker {
          flex-shrink: 0;
          font-family: var(--font-ui);
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.18em;
          color: var(--color-accent-strong);
          margin: 0 0 20px 0;
          padding: 0;
          display: inline-flex;
          align-items: center;
          gap: 10px;
        }
        .step-kicker::before {
          content: "";
          display: inline-block;
          width: 24px;
          height: 2px;
          background: var(--color-accent-strong);
          border-radius: 999px;
          flex-shrink: 0;
        }

        /* Preview panel: hidden on mobile, shown on desktop */
        .studio-preview-panel {
          display: none;
        }
        .studio-preview-fab-wrap {
          display: block;
        }

        @media (min-width: 1024px) {
          .studio-root {
            height: 100dvh;
            max-height: 100dvh;
            overflow: hidden;
          }
          .studio-header {
            flex-shrink: 0;
          }
          .studio-header-inner {
            max-width: 1120px;
            padding-left: 32px;
            padding-right: 32px;
          }
          .studio-body {
            flex: 1 1 0;
            min-height: 0;
            height: calc(100dvh - 65px);
            max-height: calc(100dvh - 65px);
            overflow: hidden;
            max-width: 1120px;
            padding: 0 32px;
            margin: 0 auto;
            width: 100%;
            box-sizing: border-box;
            display: flex;
            justify-content: space-between;
            align-items: stretch;
            gap: 40px;
          }
          .studio-main {
            flex: 1 1 0;
            min-height: 0;
            max-width: 580px;
            height: 100%;
            max-height: 100%;
            overflow: hidden;
            box-sizing: border-box;
            position: relative;
            display: flex;
            flex-direction: column;
            padding: 24px 0 0;
          }
          .studio-main .step-section {
            flex: 1 1 0;
            min-height: 0;
            height: 100%;
            max-height: 100%;
            display: flex;
            flex-direction: column;
            overflow: hidden;
            padding-bottom: 0;
          }
          .studio-main .step-body {
            flex: 1 1 0;
            min-height: 0;
            height: 100%;
            overflow-y: auto;
            overflow-x: hidden;
            box-sizing: border-box;
            padding-top: 2px;
            padding-right: 10px;
            padding-bottom: 24px;
            scrollbar-width: thin;
            scrollbar-color: color-mix(in srgb, var(--color-accent) 28%, transparent) transparent;
          }
          .studio-main .step-body::-webkit-scrollbar {
            width: 6px;
          }
          .studio-main .step-body::-webkit-scrollbar-track {
            background: transparent;
          }
          .studio-main .step-body::-webkit-scrollbar-thumb {
            background: color-mix(in srgb, var(--color-accent) 28%, transparent);
            border-radius: 999px;
          }
          .studio-main .step-actions {
            position: relative;
            bottom: auto;
            left: auto;
            right: auto;
            flex-shrink: 0;
            width: 100%;
            max-width: 520px;
            box-sizing: border-box;
            margin: 12px 0 24px 0;
            z-index: 20;
          }
          .studio-preview-panel {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: flex-start;
            width: 360px;
            flex-shrink: 0;
            box-sizing: border-box;
            padding: 16px 0 24px;
            height: 100%;
            max-height: 100%;
            overflow: hidden !important;
            position: relative;
            background: radial-gradient(60% 50% at 50% 50%, var(--color-fill-strong), transparent);
          }
          .studio-preview-panel,
          .studio-preview-panel * {
            scrollbar-width: none !important;
            -ms-overflow-style: none !important;
          }
          .studio-preview-panel::-webkit-scrollbar,
          .studio-preview-panel *::-webkit-scrollbar {
            display: none !important;
            width: 0 !important;
            height: 0 !important;
          }
          .studio-preview-toolbar {
            width: clamp(270px, calc((100dvh - 215px) * 0.48), 310px);
            margin-bottom: 12px;
            flex-shrink: 0;
          }
          .studio-preview-caption {
            display: none;
          }
          .studio-preview-fab-wrap {
            display: none;
          }
        }

        /* Mobile header: home pill + plan on row 1, reel on row 2 */
        @media (max-width: 1023px) {
          .studio-header-inner {
            grid-template-columns: auto minmax(0, 1fr) auto;
            grid-template-areas:
              "home . plan"
              "reel reel reel";
            padding-top: 10px;
            padding-bottom: 10px;
            min-height: 0;
          }
          .studio-home-pill { grid-area: home; }
          .studio-step-label-pill { display: none; }
          .studio-reel {
            grid-area: reel;
            max-width: none;
          }
          .studio-plan { grid-area: plan; }
        }

        /* ── Preview toolbar ──────────────────────────────── */
        .studio-preview-toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: clamp(255px, calc((100dvh - 180px) * 0.50), 290px);
          max-width: 100%;
          margin-bottom: 12px;
        }
        .studio-preview-live-label {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          font-family: var(--font-ui);
          font-size: 0.72rem;
          font-weight: 600;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--color-accent-strong);
        }
        .studio-preview-live-label::before {
          content: "";
          display: inline-block;
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: var(--color-accent);
          box-shadow: 0 0 8px rgba(183, 110, 121, 0.8);
          animation: pulseDot 2s infinite ease-in-out;
        }
        @keyframes pulseDot {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.45; transform: scale(0.85); }
        }
        .studio-replay-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          border: 1px solid rgba(183, 110, 121, 0.24);
          background: #FFFDFB;
          color: var(--color-accent-strong);
          cursor: pointer;
          box-shadow: 0 1px 4px rgba(168, 90, 100, 0.08);
          transition:
            background-color 200ms var(--ease-default),
            border-color 200ms var(--ease-default),
            transform 200ms var(--ease-default),
            box-shadow 200ms var(--ease-default);
        }
        @media (hover: hover) {
          .studio-replay-btn:hover {
            background: #FFF3EC;
            border-color: rgba(183, 110, 121, 0.4);
            transform: rotate(-45deg);
            box-shadow: 0 3px 8px rgba(168, 90, 100, 0.12);
          }
        }
        .studio-replay-btn:focus-visible {
          outline: 2px solid var(--color-accent);
          outline-offset: 2px;
        }

        /* ── Preview caption ──────────────────────────────── */
        .studio-preview-caption {
          font-family: var(--font-ui);
          font-size: 0.7rem;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: var(--color-muted, var(--color-text-dark));
          opacity: 0.5;
          margin: 0;
        }

        /* ── Floating "Preview gift" button ───────────────── */
        .studio-fab {
          position: fixed;
          right: max(16px, env(safe-area-inset-right, 0px));
          bottom: calc(90px + env(safe-area-inset-bottom, 0px));
          z-index: 60;
          display: flex;
          align-items: center;
          gap: 9px;
          height: 48px;
          min-width: 44px;
          padding: 0 18px 0 14px;
          border: 1px solid rgba(183, 110, 121, 0.38);
          border-radius: 999px;
          background: linear-gradient(135deg, #413833 0%, #261E1A 100%);
          color: #FFF9F3;
          font-family: var(--font-ui);
          font-size: 0.84375rem;
          font-weight: 600;
          letter-spacing: 0.02em;
          white-space: nowrap;
          cursor: pointer;
          box-shadow: 0 8px 24px -4px rgba(43, 36, 32, 0.4), 0 0 16px rgba(183, 110, 121, 0.2), inset 0 1px 1px rgba(255, 255, 255, 0.15);
          transition: transform 180ms var(--ease-default), box-shadow 180ms var(--ease-default);
        }
        .studio-fab-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: var(--color-accent);
          box-shadow: 0 0 8px rgba(183, 110, 121, 0.85);
          animation: pulseDot 2s infinite ease-in-out;
        }
        @media (hover: hover) {
          .studio-fab:hover {
            transform: translateY(-2px);
            box-shadow: 0 12px 30px -4px rgba(43, 36, 32, 0.5), 0 0 20px rgba(183, 110, 121, 0.3);
          }
        }
        .studio-fab:active {
          transform: scale(0.97);
        }
        .studio-fab:focus-visible,
        .studio-sheet-close:focus-visible {
          outline: 2px solid var(--color-accent);
          outline-offset: 3px;
        }

        /* ── Bottom sheet ─────────────────────────────────── */
        .studio-backdrop {
          position: fixed;
          inset: 0;
          z-index: 70;
          background: rgba(31, 22, 18, 0.48);
          -webkit-backdrop-filter: blur(8px);
          backdrop-filter: blur(8px);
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
          max-height: 92dvh;
          background: linear-gradient(180deg, #FFFDFB 0%, #FEF9F3 100%);
          border-radius: 28px 28px 0 0;
          border-top: 1.5px solid rgba(183, 110, 121, 0.28);
          box-shadow: 0 -20px 60px rgba(65, 56, 51, 0.25), 0 -4px 16px rgba(183, 110, 121, 0.12);
          overscroll-behavior: contain;
          animation: studioSlide 360ms var(--ease-cinematic);
        }
        .studio-sheet-head {
          flex-shrink: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          padding: 12px 20px 10px;
          border-bottom: 1px solid rgba(183, 110, 121, 0.14);
        }
        .studio-sheet-handle {
          width: 44px;
          height: 5px;
          border-radius: 999px;
          background: rgba(183, 110, 121, 0.32);
        }
        .studio-sheet-bar {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .studio-sheet-title {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-family: var(--font-ui);
          font-size: 0.8125rem;
          font-weight: 600;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: var(--color-accent-strong);
        }
        .studio-sheet-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: var(--color-accent);
          box-shadow: 0 0 8px rgba(183, 110, 121, 0.85);
          animation: pulseDot 2s infinite ease-in-out;
        }
        .studio-sheet-close {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          border: 1px solid rgba(183, 110, 121, 0.22);
          border-radius: 50%;
          background: #FAF3EE;
          color: var(--color-ink-strong);
          cursor: pointer;
          transition:
            background-color 180ms var(--ease-default),
            border-color 180ms var(--ease-default),
            color 180ms var(--ease-default),
            transform 180ms var(--ease-default);
        }
        @media (hover: hover) {
          .studio-sheet-close:hover {
            background: #FFF3EC;
            border-color: rgba(183, 110, 121, 0.4);
            color: var(--color-accent-strong);
            transform: scale(1.05);
          }
        }
        .studio-sheet-close:active {
          transform: scale(0.95);
        }
        .studio-sheet-body {
          flex: 1;
          min-height: 0;
          overflow-y: auto;
          overflow-x: hidden;
          -webkit-overflow-scrolling: touch;
          display: flex;
          justify-content: center;
          padding: 16px 16px calc(24px + env(safe-area-inset-bottom, 0px));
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
          flex: 1 0 auto;
          width: 100%;
          min-width: 0;
          max-width: 520px;
          box-sizing: border-box;
          padding-bottom: 24px;
        }
        .step-body {
          width: 100%;
          box-sizing: border-box;
        }
        .step-heading {
          font-family: var(--font-heading);
          font-weight: 500;
          font-size: clamp(2rem, 4.4vw, 3.25rem);
          line-height: 1.1;
          color: var(--color-ink-strong);
          text-wrap: balance;
          margin-bottom: 12px;
        }
        .field-group {
          display: flex;
          flex-direction: column;
          gap: var(--space-2);
          margin-bottom: var(--space-6);
        }
        .field-label {
          font-family: var(--font-ui);
          font-size: 0.75rem;
          color: var(--color-ink-strong);
          opacity: 0.82;
          font-weight: 600;
          letter-spacing: 0.12em;
          text-transform: uppercase;
        }

        .studio-input {
          display: block;
          box-sizing: border-box;
          width: 100%;
          min-width: 0;
          max-width: 100%;
          min-height: 54px;
          padding: 14px 18px;
          border-radius: 16px;
          border: 1.5px solid rgba(183, 110, 121, 0.28);
          background: #FFFDFB;
          color: var(--color-ink-strong);
          font-family: var(--font-ui);
          font-size: var(--type-ui-md);
          line-height: 1.5;
          outline: none;
          -webkit-appearance: none;
          appearance: none;
          box-shadow: 0 1px 3px rgba(168, 90, 100, 0.04);
          transition: border-color 200ms var(--ease-default), box-shadow 200ms var(--ease-default), background-color 200ms var(--ease-default);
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
          color: var(--color-muted);
          opacity: 0.75;
        }
        .studio-input:focus {
          border-color: var(--color-accent);
          box-shadow: 0 0 0 4px rgba(183, 110, 121, 0.15), 0 2px 8px rgba(168, 90, 100, 0.08);
          outline: none;
        }

        .studio-primary-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          box-sizing: border-box;
          height: 52px;
          min-height: 48px;
          padding: 0 32px;
          border-radius: 999px;
          border: none;
          background: var(--color-cta-bg);
          color: var(--color-cta-text);
          font-family: var(--font-ui);
          font-size: 0.9375rem;
          font-weight: 600;
          letter-spacing: 0.02em;
          cursor: pointer;
          box-shadow: 0 4px 14px rgba(65, 56, 51, 0.16);
          transition: background-color 200ms var(--ease-default), transform 200ms var(--ease-default), box-shadow 200ms var(--ease-default);
        }
        @media (hover: hover) {
          .studio-primary-btn:hover:not(:disabled) {
            transform: translateY(-1px);
            background: var(--color-cta-bg-hover);
            box-shadow: 0 8px 22px rgba(65, 56, 51, 0.24);
          }
        }
        .studio-primary-btn:active:not(:disabled) {
          transform: translateY(0);
        }
        .studio-primary-btn:disabled,
        .studio-primary-btn[aria-disabled="true"] {
          opacity: 0.45;
          cursor: not-allowed;
          pointer-events: none;
          transform: none;
        }

        .studio-ghost-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          box-sizing: border-box;
          height: 52px;
          min-height: 48px;
          padding: 0 22px;
          border-radius: 999px;
          border: 1px solid rgba(183, 110, 121, 0.24);
          background: #FFFDFB;
          color: var(--color-ink-strong);
          font-family: var(--font-ui);
          font-size: 0.9375rem;
          font-weight: 500;
          cursor: pointer;
          transition:
            background-color 180ms var(--ease-default),
            border-color 180ms var(--ease-default),
            color 180ms var(--ease-default),
            transform 180ms var(--ease-default);
        }
        @media (hover: hover) {
          .studio-ghost-btn:hover {
            background: #FFF3EC;
            border-color: rgba(183, 110, 121, 0.4);
            color: var(--color-accent-strong);
            transform: translateY(-1px);
          }
        }

        .studio-primary-btn:focus-visible,
        .studio-ghost-btn:focus-visible {
          outline: 2px solid var(--color-accent);
          outline-offset: 2px;
        }

        /* ── Step action row ──────────────────────────────── */
        .step-actions {
          position: fixed;
          left: max(16px, env(safe-area-inset-left, 0px));
          right: max(16px, env(safe-area-inset-right, 0px));
          bottom: calc(16px + env(safe-area-inset-bottom, 0px));
          z-index: 50;
          display: flex;
          align-items: center;
          gap: 12px;
          margin: 0 auto;
          max-width: 520px;
          width: auto;
          box-sizing: border-box;
          padding: 8px 10px;
          background: rgba(255, 253, 251, 0.94);
          -webkit-backdrop-filter: blur(16px);
          backdrop-filter: blur(16px);
          border: 1px solid rgba(183, 110, 121, 0.22);
          border-radius: 999px;
          box-shadow: 0 10px 32px -4px rgba(168, 90, 100, 0.16), 0 2px 8px -2px rgba(168, 90, 100, 0.08);
        }
        .step-actions .studio-ghost-btn {
          border-color: rgba(183, 110, 121, 0.2);
          flex-shrink: 0;
        }
        .step-actions .studio-primary-btn {
          flex: 1;
        }

        /* ── Reduced motion ───────────────────────────────── */
        @media (prefers-reduced-motion: reduce) {
          .studio-backdrop,
          .studio-sheet {
            animation: none;
          }
          .studio-fab,
          .studio-fab-dot,
          .studio-sheet-dot,
          .studio-sheet-close,
          .studio-input,
          .studio-primary-btn,
          .studio-ghost-btn,
          .studio-replay-btn {
            transition: none;
            animation: none;
          }
          .studio-fab:hover,
          .studio-primary-btn:hover:not(:disabled),
          .studio-ghost-btn:hover,
          .studio-replay-btn:hover {
            transform: none;
          }
        }

        /* ── S3 shared classes ────────────────────────────── */
        .step-sub {
          font-family: var(--font-ui);
          font-size: 1.0625rem;
          line-height: 1.6;
          color: var(--color-text-dark);
          opacity: 0.82;
          max-width: 46ch;
          margin: 0 0 32px;
        }
        .choice-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          gap: 12px;
        }
        .choice-card {
          -webkit-appearance: none;
          appearance: none;
          text-align: left;
          display: flex;
          flex-direction: column;
          gap: 4px;
          min-height: 76px;
          padding: 16px 20px;
          border: 1.5px solid rgba(183, 110, 121, 0.22);
          border-radius: 20px;
          background: #FFFDFB;
          color: var(--color-text-dark);
          font-family: var(--font-ui);
          cursor: pointer;
          box-shadow: 0 2px 6px rgba(168, 90, 100, 0.04);
          transition: border-color 200ms var(--ease-default), background-color 200ms var(--ease-default), box-shadow 200ms var(--ease-default), transform 200ms var(--ease-default);
        }
        .choice-card[aria-checked="true"],
        .choice-card[aria-pressed="true"],
        .choice-card.is-selected {
          border-color: var(--color-accent);
          background: linear-gradient(135deg, #FFF9F6 0%, #FDF1EB 100%);
          box-shadow: 0 0 0 3.5px rgba(183, 110, 121, 0.18), 0 4px 14px rgba(168, 90, 100, 0.1);
          transform: translateY(-2px);
        }
        @media (hover: hover) {
          .choice-card:hover {
            border-color: rgba(183, 110, 121, 0.45);
            transform: translateY(-2px);
            box-shadow: 0 4px 14px rgba(168, 90, 100, 0.08);
          }
        }
        .choice-card:focus-visible {
          outline: 2px solid var(--color-accent);
          outline-offset: 2px;
        }
        .choice-card-title {
          font-weight: 600;
          font-size: 1rem;
          color: var(--color-ink-strong);
        }
        .choice-card-hint {
          font-size: 0.8125rem;
          color: var(--color-muted);
        }
        .paper-card {
          background: #FFFDFB;
          border: 1.5px solid rgba(183, 110, 121, 0.22);
          border-radius: 24px;
          padding: 22px 26px 16px;
          box-shadow: 0 2px 10px rgba(168, 90, 100, 0.05), 0 1px 3px rgba(168, 90, 100, 0.03);
          background-image: repeating-linear-gradient(to bottom, transparent 0px, transparent 31px, rgba(183, 110, 121, 0.07) 31px, rgba(183, 110, 121, 0.07) 32px);
          background-attachment: local;
          transition: border-color 200ms var(--ease-default), box-shadow 200ms var(--ease-default);
        }
        .paper-card:focus-within {
          border-color: var(--color-accent);
          box-shadow: 0 0 0 4px rgba(183, 110, 121, 0.15), 0 4px 16px rgba(168, 90, 100, 0.08);
        }
        textarea.paper-text {
          display: block;
          width: 100%;
          min-height: 96px;
          resize: vertical;
          border: 0;
          outline: 0;
          background: transparent;
          font-family: var(--font-heading);
          font-style: italic;
          font-size: 1.1875rem;
          line-height: 32px;
          color: var(--color-ink-strong);
          padding: 0;
        }
        textarea.paper-text::placeholder {
          color: var(--color-muted);
          opacity: 0.75;
        }
        .paper-count {
          text-align: right;
          font-family: var(--font-ui);
          font-size: 0.75rem;
          color: var(--color-muted);
          margin-top: 8px;
        }
        .paper-count.is-near-limit {
          color: var(--color-accent);
          opacity: 1;
        }
        .step-error {
          font-family: var(--font-ui);
          font-size: 0.8125rem;
          font-weight: 500;
          color: var(--color-accent-strong);
          margin-top: 8px;
        }
        .required-mark {
          color: var(--color-accent-strong);
        }
        .memory-question {
          display: block;
          font-family: var(--font-heading);
          font-weight: 600;
          font-size: 1.1875rem;
          line-height: 1.35;
          color: var(--color-ink-strong);
          margin-bottom: 10px;
          text-wrap: balance;
        }
        /* ── Invalid required field styling & vibration ──── */
        .studio-input[aria-invalid="true"] {
          border-color: var(--color-accent-strong);
        }
        .studio-input[aria-invalid="true"]:focus {
          border-color: var(--color-accent-strong);
          box-shadow: 0 0 0 4px color-mix(in srgb, var(--color-accent-strong) 20%, transparent);
        }
        .paper-card[data-invalid="true"] {
          border-color: var(--color-accent-strong);
        }
        .paper-card[data-invalid="true"]:focus-within {
          border-color: var(--color-accent-strong);
          box-shadow: 0 0 0 4px color-mix(in srgb, var(--color-accent-strong) 20%, transparent);
        }

        @keyframes fieldShake1 {
          0%, 100% {
            transform: translateX(0);
          }
          15%, 45%, 75% {
            transform: translateX(-7px);
          }
          30%, 60%, 90% {
            transform: translateX(7px);
          }
        }
        @keyframes fieldShake2 {
          0%, 100% {
            transform: translateX(0);
          }
          15%, 45%, 75% {
            transform: translateX(-7px);
          }
          30%, 60%, 90% {
            transform: translateX(7px);
          }
        }
        .shake-1 {
          animation: fieldShake1 400ms cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
        }
        .shake-2 {
          animation: fieldShake2 400ms cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
        }

        @media (prefers-reduced-motion: reduce) {
          .choice-card,
          .paper-card {
            transition: none;
          }
          .shake-1,
          .shake-2 {
            animation: none;
          }
        }
      `}</style>
    </>
  );
}