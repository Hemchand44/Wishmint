"use client";

// ============================================================
// Birthday Film — Gift Studio Step 5: Seal your gift (stub)
// Full implementation in Part 3.
// ============================================================

import en from "@/lib/messages/en.json";

interface Step5Props {
  onBack: () => void;
}

export function Step5Seal({ onBack }: Step5Props) {
  const s = (en.studio.steps as Record<string, Record<string, string>>)["5"];

  return (
    <section aria-labelledby="step5-heading" className="step-section">
      <h2 id="step5-heading" className="step-heading">
        {s.title}
      </h2>

      {/* Placeholder — implemented in Part 3 */}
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
          Letter editor & seal — coming in Part 3
        </p>
      </div>

      <div style={{ marginTop: "var(--space-8)" }}>
        <button
          id="step5-back"
          onClick={onBack}
          className="studio-ghost-btn"
          aria-label="Back to step 4"
        >
          Back
        </button>
      </div>
    </section>
  );
}
