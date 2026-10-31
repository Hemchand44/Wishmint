"use client";

import { useEffect, useRef, useState } from "react";
import en from "@/lib/messages/en.json";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";
import {
  Card01Illustration,
  Card02Illustration,
  Card03Illustration,
  Card04Illustration,
} from "./how-it-works/CardIllustrations";
import { HowItWorksDecorations } from "./how-it-works/HowItWorksDecorations";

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
    var(--color-bg) 0%,
    var(--color-bg-blush) 35%,
    #FDE5DC 75%,
    var(--color-bg-blush) 100%
  );
  padding-top: var(--space-24);
  padding-bottom: var(--space-24);
  overflow: hidden;
  scroll-margin-top: 72px;
  isolation: isolate;
}

.how-header-container {
  width: 100%;
  box-sizing: border-box;
  position: relative;
  z-index: 1;
  text-align: center;
  max-width: 1200px;
  margin: 0 auto;
  padding-inline: max(24px, env(safe-area-inset-left, 0px));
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
  margin: 0 auto var(--space-16) auto;
  max-width: 580px;
}

.how-grid {
  width: 100%;
  box-sizing: border-box;
  position: relative;
  z-index: 1;
}

.how-card {
  box-sizing: border-box;
  background: rgba(255, 253, 251, 0.88);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.95);
  border-radius: 24px;
  padding: 32px 26px 36px 26px;
  box-shadow: 0 16px 36px rgba(168, 90, 100, 0.08), 0 2px 8px rgba(168, 90, 100, 0.04);
  display: flex;
  flex-direction: column;
  gap: 16px;
  transition: transform 260ms var(--ease-cinematic), box-shadow 260ms var(--ease-cinematic);
  position: relative;
}

.how-card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-top: -24px;
  margin-right: -16px;
  margin-bottom: 4px;
  min-height: 88px;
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
  padding-top: 18px;
}

.how-card-illustration {
  display: flex;
  align-items: flex-start;
  justify-content: flex-end;
  pointer-events: none;
  flex-shrink: 0;
}

.how-step-title {
  font-family: var(--font-heading);
  font-size: 1.625rem;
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
  font-size: 0.9375rem;
  line-height: 1.6;
  color: var(--color-text-dark);
  opacity: 0.86;
  margin: 0;
}

@media (hover: hover) {
  .how-card:hover {
    transform: translateY(-5px);
    box-shadow: 0 24px 48px rgba(168, 90, 100, 0.14), 0 4px 12px rgba(168, 90, 100, 0.06);
  }
}

@media (min-width: 1024px) {
  .how-section {
    padding-left: max(32px, env(safe-area-inset-left, 0px));
    padding-right: max(32px, env(safe-area-inset-right, 0px));
  }
  .how-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 20px;
    align-items: stretch;
    max-width: 1200px;
    margin: 0 auto;
  }
}

@media (min-width: 768px) and (max-width: 1023px) {
  .how-section {
    padding-left: max(24px, env(safe-area-inset-left, 0px));
    padding-right: max(24px, env(safe-area-inset-right, 0px));
  }
  .how-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 24px;
    align-items: stretch;
    max-width: 800px;
    margin: 0 auto;
  }
}

@media (max-width: 767px) {
  .how-section {
    padding-top: var(--space-16);
    padding-bottom: var(--space-16);
    padding-left: max(20px, env(safe-area-inset-left, 0px));
    padding-right: max(20px, env(safe-area-inset-right, 0px));
  }
  .how-grid {
    display: flex;
    flex-direction: column;
    gap: 32px;
    width: 100%;
    max-width: 420px;
    margin: 0 auto;
  }
  .how-card {
    width: 100%;
    padding: 28px 22px 32px 22px;
  }
  .how-card-header {
    margin-top: -20px;
    margin-right: -10px;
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
            : `opacity 600ms var(--ease-cinematic) ${delay}ms, transform 600ms var(--ease-cinematic) ${delay}ms, box-shadow 260ms var(--ease-cinematic)`,
      }}
    >
      <div className="how-card-header">
        <span aria-hidden="true" className="how-step-number">
          {step.number}
        </span>
        <div className="how-card-illustration">
          {renderIllustration()}
        </div>
      </div>

      <h3 className="how-step-title">{step.title}</h3>

      <div aria-hidden="true" className="how-step-divider" />

      <p className="how-step-body">{step.body}</p>
    </div>
  );
}
