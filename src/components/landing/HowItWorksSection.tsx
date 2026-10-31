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
  background: var(--color-bg);
  padding-top: var(--space-24);
  padding-bottom: var(--space-24);
  overflow: hidden;
  scroll-margin-top: 72px;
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

.how-grid {
  position: relative;
  z-index: 1;
  width: 100%;
  box-sizing: border-box;
}

.how-card {
  box-sizing: border-box;
  background: var(--color-surface);
  border: 1px solid var(--color-line);
  border-radius: 24px;
  padding: 32px;
  box-shadow: var(--shadow-card);
  display: flex;
  flex-direction: column;
  gap: 16px;
  transition: transform 220ms ease, box-shadow 220ms ease;
  position: relative;
}

.how-card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-top: -16px;
  margin-right: -16px;
  margin-bottom: 2px;
  min-height: 84px;
}

.how-step-number {
  font-family: var(--font-heading);
  font-style: italic;
  font-size: 2.5rem;
  font-weight: 400;
  color: var(--color-accent);
  line-height: 1;
  letter-spacing: -0.02em;
  display: block;
  padding-top: 14px;
}

.how-card-illustration {
  display: flex;
  align-items: flex-start;
  justify-content: flex-end;
  pointer-events: none;
  flex-shrink: 0;
}

.how-card-illustration svg {
  width: 110px;
  height: auto;
  max-height: 94px;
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
  width: 40px;
  height: 1px;
  background: var(--color-accent);
  opacity: 0.4;
}

.how-step-body {
  font-family: var(--font-ui);
  font-size: var(--type-ui-md);
  line-height: 1.6;
  color: var(--color-text-dark);
  opacity: 0.82;
  margin: 0;
}

@media (hover: hover) {
  .how-card:hover {
    transform: translateY(-4px);
    box-shadow: var(--shadow-soft);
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
  .how-header-container {
    padding-inline: max(24px, env(safe-area-inset-left, 0px));
  }
  .how-grid {
    display: flex;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    -webkit-overflow-scrolling: touch;
    gap: 16px;
    padding-top: 8px;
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
  }
  .how-card-header {
    margin-top: -12px;
    margin-right: -12px;
    min-height: 74px;
  }
  .how-card-illustration svg {
    width: 95px;
    max-height: 82px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .how-card {
    transition: none !important;
  }
  .how-card:hover {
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
        <div className="how-header-container">
          <p className="how-overline">
            {en.landing.howItWorks.overline}
          </p>
          <h2 id="how-it-works-heading" className="how-heading">
            Four moments.<br />One feeling.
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
    </div>
  );
}
