"use client";

import en from "@/lib/messages/en.json";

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

/**
 * HowItWorksSection
 *
 * Single unified grid — 4 columns on desktop, 1 column on mobile.
 * Uses a <style> tag for responsive rules (same pattern as PricingSection)
 * to avoid relying on Tailwind md: classes which caused duplicate rendering.
 */
export function HowItWorksSection() {
  return (
    <section
      aria-labelledby="how-it-works-heading"
      style={{
        background: "var(--color-bg)",
        paddingTop: "var(--space-24)",
        paddingBottom: "var(--space-24)",
        overflow: "hidden",
        /* Clears the 64px fixed nav when anchor-linked via #how-it-works */
        scrollMarginTop: "72px",
      }}
    >
      {/* Section header */}
      <div className="px-6 mx-auto" style={{ maxWidth: "1200px" }}>
        <p
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: "var(--type-ui-xs)",
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: "var(--color-accent)",
            opacity: 0.7,
            marginBottom: "var(--space-4)",
          }}
        >
          {en.landing.howItWorks.overline}
        </p>
        <h2
          id="how-it-works-heading"
          style={{
            fontFamily: "var(--font-display), serif",
            fontSize: "var(--type-display-lg)",
            fontWeight: 300,
            color: "var(--color-text-dark)",
            lineHeight: 1.15,
            margin: 0,
            marginBottom: "var(--space-16)",
            maxWidth: "520px",
          }}
        >
          Four moments.<br />One feeling.
        </h2>
      </div>

      {/* Unified step grid — desktop: 4 cols, mobile: 1 col */}
      <div
        id="how-it-works-grid"
        className="px-6 mx-auto"
        role="list"
        aria-label="How it works steps"
        style={{
          maxWidth: "1200px",
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: "var(--space-6)",
          alignItems: "start",
        }}
      >
        {STEPS.map((step, i) => (
          <StepCard key={step.number} step={step} index={i} />
        ))}
      </div>

      {/* Responsive overrides */}
      <style>{`
        /* Tablet: 2-column asymmetric grid */
        @media (max-width: 1023px) and (min-width: 640px) {
          #how-it-works-grid {
            grid-template-columns: 1fr 1fr !important;
            gap: var(--space-8) !important;
          }
          #how-it-works-grid > *:nth-child(even) {
            margin-top: var(--space-16);
          }
        }
        /* Mobile: single column stack */
        @media (max-width: 639px) {
          #how-it-works-grid {
            grid-template-columns: 1fr !important;
            gap: var(--space-6) !important;
          }
          #how-it-works-grid > * {
            margin-top: 0 !important;
          }
        }
      `}</style>
    </section>
  );
}

function StepCard({
  step,
  index,
}: {
  step: HowItWorksStep;
  index: number;
}) {
  /* On desktop 4-col layout, alternate cards are offset downward for
     an editorial staggered feel */
  const isOffset = index % 2 !== 0;

  return (
    <div
      role="listitem"
      style={{
        marginTop: isOffset ? "var(--space-16)" : undefined,
        padding: "var(--space-8)",
        borderRadius: "var(--radius-lg)",
        border: "1px solid var(--color-border)",
        background: "rgba(255,255,255,0.025)",
        display: "flex",
        flexDirection: "column",
        gap: "var(--space-4)",
        backdropFilter: "blur(4px)",
        transition: "border-color 300ms var(--ease-default)",
      }}
    >
      {/* Step number — large, muted */}
      <span
        aria-hidden="true"
        style={{
          fontFamily: "var(--font-display), serif",
          fontSize: "clamp(3rem, 8vw, 4rem)",
          fontWeight: 300,
          color: "var(--color-accent)",
          opacity: 0.18,
          lineHeight: 1,
          letterSpacing: "-0.02em",
          display: "block",
        }}
      >
        {step.number}
      </span>

      {/* Step title */}
      <h3
        style={{
          fontFamily: "var(--font-display), serif",
          fontSize: "var(--type-display-md)",
          fontWeight: 400,
          color: "var(--color-text-dark)",
          lineHeight: 1.2,
          margin: 0,
        }}
      >
        {step.title}
      </h3>

      {/* Divider */}
      <div
        aria-hidden="true"
        style={{
          width: "40px",
          height: "1px",
          background: "var(--color-accent)",
          opacity: 0.35,
        }}
      />

      {/* Body text */}
      <p
        style={{
          fontFamily: "var(--font-ui)",
          fontSize: "var(--type-ui-md)",
          lineHeight: 1.65,
          color: "var(--color-text-dark)",
          opacity: 0.55,
          margin: 0,
        }}
      >
        {step.body}
      </p>
    </div>
  );
}
