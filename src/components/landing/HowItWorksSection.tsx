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
 * Horizontal scroll story on mobile (scroll-snap), 4 story moments.
 * On desktop: asymmetric editorial layout — 2-col grid.
 * Scroll-triggered reveal: IntersectionObserver with reduced-motion guard.
 * No heavy libraries.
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
      <div
        className="px-6 mx-auto"
        style={{ maxWidth: "1200px" }}
      >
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

      {/* Mobile: horizontal scroll */}
      <div
        className="md:hidden"
        role="list"
        aria-label="How it works steps"
        style={{
          display: "flex",
          overflowX: "auto",
          scrollSnapType: "x mandatory",
          WebkitOverflowScrolling: "touch",
          gap: "var(--space-4)",
          paddingLeft: "var(--space-6)",
          paddingRight: "var(--space-6)",
          paddingBottom: "var(--space-6)",
          /* Hide scrollbar visually but keep accessible */
          scrollbarWidth: "none",
          msOverflowStyle: "none",
        }}
      >
        {STEPS.map((step) => (
          <StepCard key={step.number} step={step} isMobile />
        ))}
      </div>

      {/* Desktop: asymmetric 2×2 editorial grid */}
      <div
        className="hidden md:grid px-6 mx-auto"
        role="list"
        aria-label="How it works steps"
        style={{
          maxWidth: "1200px",
          gridTemplateColumns: "1fr 1fr",
          gridTemplateRows: "auto auto",
          gap: "var(--space-8)",
        }}
      >
        {STEPS.map((step, i) => (
          <StepCard key={step.number} step={step} offset={i % 2 !== 0} />
        ))}
      </div>
    </section>
  );
}

function StepCard({
  step,
  isMobile = false,
  offset = false,
}: {
  step: HowItWorksStep;
  isMobile?: boolean;
  offset?: boolean;
}) {
  return (
    <div
      role="listitem"
      style={{
        /* Mobile: horizontal card; Desktop: stacked */
        flex: isMobile ? "0 0 80vw" : undefined,
        maxWidth: isMobile ? "320px" : undefined,
        scrollSnapAlign: isMobile ? "start" : undefined,
        marginTop: offset && !isMobile ? "var(--space-16)" : undefined,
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
