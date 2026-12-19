"use client";

import { useEffect, useRef, useState } from "react";
import en from "@/lib/messages/en.json";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";
import { HowItWorksDecorations } from "./HowItWorksDecorations";
import {
  Card01Illustration,
  Card02Illustration,
  Card03Illustration,
  Card04Illustration,
} from "./CardIllustrations";

interface HowItWorksStep {
  number: string;
  title: string;
  body: string;
}

const STEPS: HowItWorksStep[] = [
  en.landing.howItWorks.step1,
  en.landing.howItWorks.step2,
  en.landing.howItWorks.step3,
  en.landing.howItWorks.step4,
];

const CSS = `
.how-section {
  position: relative;
  background: linear-gradient(
    180deg,
    #FDF6F2 0%,
    var(--color-bg-blush) 28%,
    #FDE5DC 68%,
    #FDDCD0 90%,
    #FCCDBC 100%
  );
  padding-top: var(--space-24);
  padding-bottom: calc(var(--space-24) + 36px);
  overflow: hidden;
  scroll-margin-top: 72px;
  isolation: isolate;
}

.how-ambient-floor {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 160px;
  background: radial-gradient(
    ellipse 85% 120px at 50% 100%,
    rgba(255, 248, 242, 0.95) 0%,
    rgba(254, 222, 208, 0.5) 45%,
    transparent 100%
  );
  pointer-events: none;
  z-index: 1;
}

.how-header-container {
  position: relative;
  z-index: 1;
  width: 100%;
  box-sizing: border-box;
}

.how-overline {
  font-family: var(--font-ui);
  font-size: var(--type-ui-xs);
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--color-accent-strong);
  margin: 0 0 var(--space-4) 0;
}

.how-heading {
  font-family: var(--font-heading);
  font-size: var(--type-display-lg);
  font-weight: 500;
  color: var(--color-ink-strong);
  line-height: 1.15;
  text-wrap: balance;
  margin: 0 0 var(--space-16) 0;
  max-width: 520px;
}

.how-heading-line2 {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.how-heading-flourish {
  display: inline-block;
  vertical-align: middle;
  flex-shrink: 0;
}

.how-grid {
  position: relative;
  z-index: 1;
  width: 100%;
  box-sizing: border-box;
}

.how-card {
  box-sizing: border-box;
  background: rgba(255, 253, 251, 0.92);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid var(--color-border);
  border-radius: 24px;
  padding: 34px 28px 36px 28px;
  box-shadow:
    0 18px 42px -12px rgba(143, 70, 80, 0.10),
    0 2px 6px rgba(143, 70, 80, 0.04),
    inset 0 1px 0 rgba(255, 255, 255, 0.95);
  display: flex;
  flex-direction: column;
  gap: 16px;
  transition: transform 240ms var(--ease-default), box-shadow 240ms var(--ease-default), border-color 240ms var(--ease-default);
  position: relative;
  overflow: visible;
}

@media (hover: hover) {
  .how-card:hover {
    border-color: color-mix(in srgb, var(--color-accent) 42%, var(--color-border));
    box-shadow:
      0 22px 48px -12px rgba(143, 70, 80, 0.14),
      0 4px 10px rgba(143, 70, 80, 0.06),
      inset 0 1px 0 rgba(255, 255, 255, 0.98);
  }
}

.how-card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-top: -12px;
  margin-bottom: 2px;
  min-height: 84px;
}

.how-step-number {
  font-family: var(--font-heading);
  font-style: italic;
  font-size: 2.75rem;
  font-weight: 400;
  color: var(--color-accent);
  line-height: 1;
  letter-spacing: -0.02em;
  display: block;
  padding-top: 14px;
}

.how-card-illustration {
  position: absolute;
  top: -46px;
  right: 8px;
  pointer-events: none;
  flex-shrink: 0;
  z-index: 2;
  transition: transform 240ms ease;
}

.how-card-illustration svg {
  width: 125px;
  height: auto;
  max-height: 105px;
  filter: drop-shadow(0 12px 24px rgba(168, 90, 100, 0.16));
}

.how-step-title {
  font-family: var(--font-heading);
  font-size: var(--type-display-md);
  font-weight: 500;
  color: var(--color-ink-strong);
  line-height: 1.25;
  margin: 0;
}

.how-step-divider {
  width: 36px;
  height: 1px;
  background: var(--color-accent);
  opacity: 0.35;
}

.how-step-body {
  font-family: var(--font-ui);
  font-size: var(--type-ui-md);
  line-height: 1.6;
  color: var(--color-text-dark);
  opacity: 0.85;
  margin: 0;
}

@media (hover: hover) {
  .how-card:hover {
    transform: translateY(-4px);
    box-shadow: 0 24px 52px rgba(168, 90, 100, 0.12), 0 4px 12px rgba(168, 90, 100, 0.06);
  }
  .how-card:hover .how-card-illustration {
    transform: translateY(-4px) scale(1.02);
  }
}

@media (min-width: 1024px) {
  .how-section {
    padding-left: max(32px, env(safe-area-inset-left, 0px));
    padding-right: max(32px, env(safe-area-inset-right, 0px));
  }
  .how-header-container {
    max-width: 1200px;
    margin: 0 auto;
    padding-left: 0;
    padding-right: 0;
  }
  .how-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 24px;
    align-items: start;
    max-width: 1200px;
    margin: 0 auto;
    padding-left: 0;
    padding-right: 0;
  }
  .how-card:nth-child(even) {
    margin-top: 48px;
  }
}

@media (min-width: 768px) and (max-width: 1023px) {
  .how-section {
    padding-left: max(24px, env(safe-area-inset-left, 0px));
    padding-right: max(24px, env(safe-area-inset-right, 0px));
  }
  .how-header-container {
    max-width: 1200px;
    margin: 0 auto;
    padding-left: 0;
    padding-right: 0;
  }
  .how-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 24px;
    align-items: start;
    max-width: 1200px;
    margin: 0 auto;
    padding-left: 0;
    padding-right: 0;
  }
  .how-card:nth-child(even) {
    margin-top: 48px;
  }
}

@media (max-width: 767px) {
  .how-section {
    padding-top: calc(var(--space-16) + 24px);
    padding-bottom: calc(var(--space-16) + 32px);
  }
  .how-header-container {
    padding-inline: max(24px, env(safe-area-inset-left, 0px));
  }
  .how-grid {
    display: flex;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    -webkit-overflow-scrolling: touch;
    gap: 16px;
    padding-top: 42px;
    padding-bottom: 24px;
    padding-inline: max(24px, env(safe-area-inset-left, 0px));
    scroll-padding-inline: max(24px, env(safe-area-inset-left, 0px));
    scrollbar-width: none;
    -ms-overflow-style: none;
  }
  .how-grid::-webkit-scrollbar {
    display: none;
  }
  .how-card {
    flex: 0 0 82vw;
    width: 82vw;
    max-width: 340px;
    scroll-snap-align: start;
    margin-top: 0 !important;
    padding: 30px 24px;
  }
  .how-card-illustration {
    top: -38px;
    right: 6px;
  }
  .how-card-illustration svg {
    width: 105px;
    max-height: 88px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .how-card {
    transition: none !important;
  }
  .how-card:hover {
    transform: none !important;
  }
  .how-card-illustration {
    transition: none !important;
  }
  .how-card:hover .how-card-illustration {
    transform: none !important;
  }
}
`;

export function HowItWorksSection() {
  return (
    <>
      <style>{CSS}</style>
      <section
        aria-labelledby="how-it-works-heading"
        className="how-section"
      >
        <HowItWorksDecorations />
        <div className="how-ambient-floor" aria-hidden="true" />
        <div className="how-header-container">
          <p className="how-overline">
            {en.landing.howItWorks.overline}
          </p>
          <h2 id="how-it-works-heading" className="how-heading">
            Four moments.<br />
            <span className="how-heading-line2">
              One feeling.
              <svg
                className="how-heading-flourish"
                width="42"
                height="26"
                viewBox="0 0 42 26"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M3 20 Q16 26 28 14 Q32 10 36 12"
                  stroke="var(--color-accent)"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                <path
                  d="M30 9 C28 6, 24 7, 25 10.5 C25.5 13, 30 16.5, 30 16.5 C30 16.5, 34.5 13, 35 10.5 C36 7, 32 6, 30 9 Z"
                  stroke="var(--color-accent)"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                  fill="none"
                />
              </svg>
            </span>
          </h2>
        </div>

        <div
          id="how-it-works-grid"
          className="how-grid"
          role="list"
          aria-label="How it works steps"
        >
          {STEPS.map((step, i) => (
            <StepCard key={step.number} step={step} index={i} />
          ))}
        </div>
      </section>
    </>
  );
}

function StepCard({
  step,
  index,
}: {
  step: HowItWorksStep;
  index: number;
}) {
  const prefersReduced = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);
  const [animState, setAnimState] = useState<"visible" | "hidden" | "idle">(
    "idle"
  );

  useEffect(() => {
    if (prefersReduced || typeof IntersectionObserver === "undefined") {
      const t = setTimeout(() => setAnimState("visible"), 0);
      return () => clearTimeout(t);
    }

    const el = cardRef.current;
    if (!el) {
      const t = setTimeout(() => setAnimState("visible"), 0);
      return () => clearTimeout(t);
    }

    const rect = el.getBoundingClientRect();
    const alreadyVisible = rect.top < window.innerHeight && rect.bottom > 0;
    if (alreadyVisible) {
      const t = setTimeout(() => setAnimState("visible"), 0);
      return () => clearTimeout(t);
    }

    setAnimState("hidden");

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setAnimState("visible");
          obs.disconnect();
        }
      },
      { rootMargin: "0px 0px -40px 0px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [prefersReduced]);

  const isHidden = animState === "hidden";
  const delay = index * 100;

  const renderIllustration = () => {
    switch (index) {
      case 0:
        return <Card01Illustration />;
      case 1:
        return <Card02Illustration />;
      case 2:
        return <Card03Illustration />;
      case 3:
        return <Card04Illustration />;
      default:
        return null;
    }
  };

  return (
    <div
      ref={cardRef}
      role="listitem"
      className="how-card"
      style={{
        opacity: isHidden ? 0 : 1,
        transform: isHidden ? "translateY(24px)" : undefined,
        transition:
          animState === "idle" || prefersReduced
            ? undefined
            : `opacity 600ms var(--ease-cinematic) ${delay}ms, transform 600ms var(--ease-cinematic) ${delay}ms, box-shadow 220ms ease`,
      }}
    >
      <div className="how-card-header">
        <span aria-hidden="true" className="how-step-number">
          {step.number}
        </span>
        <div className="how-card-illustration" aria-hidden="true">
          {renderIllustration()}
        </div>
      </div>

      <h3 className="how-step-title">{step.title}</h3>

      <div aria-hidden="true" className="how-step-divider" />

      <p className="how-step-body">{step.body}</p>

      {index === 2 && (
        <svg
          width="32"
          height="16"
          viewBox="0 0 32 16"
          fill="none"
          aria-hidden="true"
          style={{ marginTop: "2px", opacity: 0.7 }}
        >
          <path
            d="M2 12 Q12 2 20 10 Q24 14 30 6"
            stroke="var(--color-accent)"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      )}
    </div>
  );
}
