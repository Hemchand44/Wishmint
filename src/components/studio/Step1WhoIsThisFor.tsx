"use client";

// ============================================================
// Birthday Film — Gift Studio Step 1: Who is this for?
// ============================================================

import { useDraft } from "@/lib/studio/DraftContext";
import { TONES, ToneId } from "@/lib/config/themes";
import en from "@/lib/messages/en.json";

const TONE_ORDER: ToneId[] = ["romantic", "best-friend", "family", "funny"];

interface Step1Props {
  onNext: () => void;
}

export function Step1WhoIsThisFor({ onNext }: Step1Props) {
  const { draft, dispatch } = useDraft();
  const s = (en.studio.steps as Record<string, Record<string, string>>)["1"];

  const canProceed = draft.recipientName.trim().length > 0;

  return (
    <section aria-labelledby="step1-heading" className="step-section">
      <h2 id="step1-heading" className="step-heading">
        {s.title}
      </h2>

      {/* Recipient name */}
      <div className="field-group">
        <label htmlFor="recipient-name" className="field-label">
          Their name
        </label>
        <input
          id="recipient-name"
          type="text"
          placeholder={s.namePlaceholder}
          value={draft.recipientName}
          onChange={(e) =>
            dispatch({ type: "SET_RECIPIENT_NAME", name: e.target.value })
          }
          maxLength={60}
          autoComplete="off"
          className="studio-input"
          aria-required="true"
        />
      </div>

      {/* Relationship */}
      <div className="field-group">
        <label htmlFor="relationship" className="field-label">
          How do you know them?
        </label>
        <input
          id="relationship"
          type="text"
          placeholder={s.relationshipPlaceholder}
          value={draft.relationship}
          onChange={(e) =>
            dispatch({ type: "SET_RELATIONSHIP", relationship: e.target.value })
          }
          maxLength={80}
          autoComplete="off"
          className="studio-input"
        />
      </div>

      {/* Birthday date */}
      <div className="field-group">
        <label htmlFor="birthday-date" className="field-label">
          When is their birthday?
        </label>
        <input
          id="birthday-date"
          type="date"
          value={draft.birthdayDate}
          onChange={(e) =>
            dispatch({ type: "SET_BIRTHDAY_DATE", date: e.target.value })
          }
          className="studio-input"
          style={{ colorScheme: "dark" }}
        />
      </div>

      {/* Tone picker */}
      <div
        className="field-group"
        role="group"
        aria-labelledby="tone-group-label"
      >
        <p id="tone-group-label" className="field-label">
          {s.toneSectionLabel}
        </p>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "var(--space-3)",
          }}
        >
          {TONE_ORDER.map((toneId) => {
            const tone = TONES[toneId];
            const isSelected = draft.tone === toneId;
            const hint = tone.suggestedTheme
              .replace("-", " ")
              .replace(/\b\w/g, (c) => c.toUpperCase());

            return (
              <button
                key={toneId}
                id={`tone-${toneId}`}
                role="radio"
                aria-checked={isSelected}
                onClick={() =>
                  dispatch({
                    type: "SET_TONE",
                    tone: isSelected ? null : toneId,
                  })
                }
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-start",
                  gap: "4px",
                  padding: "var(--space-3) var(--space-4)",
                  borderRadius: "var(--radius-md)",
                  border: isSelected
                    ? "1.5px solid var(--theme-accent, var(--color-accent))"
                    : "1.5px solid rgba(255,255,255,0.12)",
                  background: isSelected
                    ? "rgba(var(--theme-accent, 184,137,79), 0.08)"
                    : "rgba(255,255,255,0.03)",
                  cursor: "pointer",
                  textAlign: "left",
                  minHeight: "72px",
                  transitionProperty: "border-color, background",
                  transitionDuration: "200ms",
                  transitionTimingFunction: "var(--ease-default)",
                }}
              >
                <span
                  style={{
                    fontFamily: "var(--font-ui)",
                    fontSize: "var(--type-ui-sm)",
                    fontWeight: isSelected ? 500 : 400,
                    color: isSelected
                      ? "var(--theme-accent, var(--color-accent))"
                      : "var(--color-text-dark)",
                    transitionProperty: "color",
                    transitionDuration: "200ms",
                    transitionTimingFunction: "var(--ease-default)",
                  }}
                >
                  {tone.label}
                </span>
                {/* Soft theme hint — NEVER auto-switches */}
                <span
                  style={{
                    fontFamily: "var(--font-ui)",
                    fontSize: "var(--type-ui-xs)",
                    color: "var(--color-text-dark)",
                    opacity: 0.38,
                  }}
                >
                  Feels like {hint}
                </span>
              </button>
            );
          })}
        </div>
        {/* Screen-reader-only note */}
        <p className="sr-only">
          Choosing a tone is optional. It only shows a theme suggestion — it
          never automatically switches your theme.
        </p>
      </div>

      {/* Next button */}
      <div style={{ marginTop: "var(--space-8)" }}>
        <button
          id="step1-next"
          onClick={onNext}
          disabled={!canProceed}
          className="studio-primary-btn"
          aria-disabled={!canProceed}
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

      <style>{`
        .sr-only {
          position: absolute;
          width: 1px;
          height: 1px;
          padding: 0;
          margin: -1px;
          overflow: hidden;
          clip: rect(0,0,0,0);
          white-space: nowrap;
          border: 0;
        }
      `}</style>
    </section>
  );
}
