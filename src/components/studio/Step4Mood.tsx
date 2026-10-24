"use client";

// ============================================================
// Birthday Film — Gift Studio Step 4: Choose the mood (stub)
// Full implementation in Part 2.
// ============================================================

import en from "@/lib/messages/en.json";

interface Step4Props {
  onNext: () => void;
  onBack: () => void;
}

export function Step4Mood({ onNext, onBack }: Step4Props) {
  const s = (en.studio.steps as Record<string, Record<string, string>>)["4"];

  return (
    <section aria-labelledby="step4-heading" className="step-section">
      <h2 id="step4-heading" className="step-heading">
        {s.title}
      </h2>
      <p
        style={{
          fontFamily: "var(--font-ui)",
          fontSize: "var(--type-ui-sm)",
          color: "var(--color-text-dark)",
          opacity: 0.45,
          marginBottom: "var(--space-8)",
        }}
      >
        {s.subtitle}
      </p>

      {/* Placeholder — implemented in Part 2 */}
      <div
        style={{
          padding: "var(--space-12) var(--space-8)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: 0.4,
        }}
      >
        <p
          style={{
            fontFamily: "var(--font-ui)",
            fontSize: "var(--type-ui-sm)",
            color: "var(--color-text-dark)",
          }}
        >
          Theme cards — coming in Part 2
        </p>
      </div>

      <div
        style={{
          marginTop: "var(--space-8)",
          display: "flex",
          gap: "var(--space-3)",
          alignItems: "center",
        }}
      >
        <button
          id="step4-back"
          onClick={onBack}
          className="studio-ghost-btn"
          aria-label="Back to step 3"
        >
          Back
        </button>
        <button
          id="step4-next"
          onClick={onNext}
          className="studio-primary-btn"
          style={{ flex: 1 }}
        >
          Continue
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            style={{ marginLeft: "var(--space-2)" }}
          >
            <path
              d="M5 12h14M13 6l6 6-6 6"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </section>
  );
}
