"use client";

// ============================================================
// Birthday Film — Gift Studio Step 2: A few memories
// Styled like writing a letter on paper — conversational prompts.
// ============================================================

import { useDraft } from "@/lib/studio/DraftContext";
import { MEMORY_MAX_CHARS } from "@/lib/config/pricing";
import en from "@/lib/messages/en.json";

interface Step2Props {
  onNext: () => void;
  onBack: () => void;
}

interface LetterPromptProps {
  id: string;
  prompt: string;
  value: string;
  onChange: (v: string) => void;
  index: number;
}

function LetterPrompt({ id, prompt, value, onChange, index }: LetterPromptProps) {
  const remaining = MEMORY_MAX_CHARS - value.length;
  const isNearLimit = remaining <= 20;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "var(--space-2)",
        position: "relative",
      }}
    >
      {/* Prompt as a letter question */}
      <label
        htmlFor={id}
        style={{
          fontFamily: "var(--font-display), var(--font-display-deva), serif",
          fontSize: "var(--type-body-lg)",
          fontStyle: "italic",
          fontWeight: 300,
          color: "var(--color-text-dark)",
          lineHeight: 1.4,
          display: "block",
          opacity: 0.85,
        }}
      >
        {index + 1}. {prompt}
      </label>

      {/* Paper-like textarea */}
      <div
        className="grain-overlay"
        style={{
          borderRadius: "var(--radius-md)",
          background: "var(--theme-surface, var(--color-surface))",
          boxShadow: "0 2px 16px rgba(0,0,0,0.25)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Ruled lines background */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: `repeating-linear-gradient(
              to bottom,
              transparent,
              transparent calc(1.65em - 1px),
              rgba(0,0,0,0.04) calc(1.65em - 1px),
              rgba(0,0,0,0.04) calc(1.65em)
            )`,
            backgroundPosition: "0 var(--space-6)",
            pointerEvents: "none",
          }}
        />
        <textarea
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value.slice(0, MEMORY_MAX_CHARS))}
          rows={4}
          placeholder="Write freely…"
          aria-label={prompt}
          aria-describedby={`${id}-counter`}
          style={{
            display: "block",
            width: "100%",
            resize: "none",
            background: "transparent",
            border: "none",
            outline: "none",
            padding: "var(--space-4) var(--space-4)",
            fontFamily: "var(--font-display), var(--font-display-deva), serif",
            fontSize: "var(--type-body-lg)",
            fontStyle: "italic",
            fontWeight: 400,
            lineHeight: 1.65,
            color: "var(--color-text-light)",
            position: "relative",
            zIndex: 1,
          }}
        />
      </div>

      {/* Character counter */}
      <p
        id={`${id}-counter`}
        style={{
          fontFamily: "var(--font-ui)",
          fontSize: "var(--type-ui-xs)",
          color: isNearLimit
            ? "var(--theme-accent, var(--color-accent))"
            : "var(--color-text-dark)",
          opacity: isNearLimit ? 0.8 : 0.4,
          textAlign: "right",
          transitionProperty: "color, opacity",
          transitionDuration: "200ms",
          transitionTimingFunction: "var(--ease-default)",
        }}
        aria-live="polite"
        aria-atomic="true"
      >
        {remaining} left
      </p>
    </div>
  );
}

export function Step2Memories({ onNext, onBack }: Step2Props) {
  const { draft, dispatch } = useDraft();
  const s = (en.studio.steps as Record<string, Record<string, string>>)["2"];

  const atLeastOne =
    draft.memory1.trim().length > 0 ||
    draft.memory2.trim().length > 0 ||
    draft.memory3.trim().length > 0;

  return (
    <section aria-labelledby="step2-heading" className="step-section">
      <h2 id="step2-heading" className="step-heading">
        {s.title}
      </h2>
      <p
        style={{
          fontFamily: "var(--font-ui)",
          fontSize: "var(--type-ui-sm)",
          color: "var(--color-text-dark)",
          opacity: 0.5,
          lineHeight: 1.5,
          marginBottom: "var(--space-8)",
        }}
      >
        {s.subtitle}
      </p>

      <div
        style={{ display: "flex", flexDirection: "column", gap: "var(--space-8)" }}
      >
        <LetterPrompt
          id="memory-1"
          prompt={s.prompt1}
          value={draft.memory1}
          onChange={(v) => dispatch({ type: "SET_MEMORY_1", text: v })}
          index={0}
        />
        <LetterPrompt
          id="memory-2"
          prompt={s.prompt2}
          value={draft.memory2}
          onChange={(v) => dispatch({ type: "SET_MEMORY_2", text: v })}
          index={1}
        />
        <LetterPrompt
          id="memory-3"
          prompt={s.prompt3}
          value={draft.memory3}
          onChange={(v) => dispatch({ type: "SET_MEMORY_3", text: v })}
          index={2}
        />
      </div>

      {/* Navigation */}
      <div
        style={{
          marginTop: "var(--space-8)",
          display: "flex",
          gap: "var(--space-3)",
          alignItems: "center",
        }}
      >
        <button
          id="step2-back"
          onClick={onBack}
          className="studio-ghost-btn"
          aria-label="Back to step 1"
        >
          Back
        </button>
        <button
          id="step2-next"
          onClick={onNext}
          disabled={!atLeastOne}
          className="studio-primary-btn"
          style={{ flex: 1 }}
          aria-disabled={!atLeastOne}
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
