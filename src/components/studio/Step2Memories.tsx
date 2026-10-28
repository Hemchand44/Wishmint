"use client";

// ============================================================
// Birthday Film — Gift Studio Step 2: A few memories
// Styled like writing a letter on paper — conversational prompts.
// Optional — needed if the user wants AI help to write the letter.
// ============================================================

import { useRef, useState } from "react";
import { useDraft } from "@/lib/studio/DraftContext";
import { MEMORY_MAX_CHARS } from "@/lib/config/pricing";
import { FieldLabel, FormRequiredNotice } from "./FieldLabel";
import { validateStep2 } from "@/lib/studio/giftValidation";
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
  required?: boolean;
  error?: string;
  touched?: boolean;
  isFirstError?: boolean;
  inputRef?: React.Ref<HTMLTextAreaElement>;
}

function LetterPrompt({
  id,
  prompt,
  value,
  onChange,
  index,
  required = false,
  error,
  touched,
  isFirstError,
  inputRef,
}: LetterPromptProps) {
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
      {/* Prompt using FieldLabel with red asterisk for required or (optional) */}
      <FieldLabel
        htmlFor={id}
        label={`${index + 1}. ${prompt}`}
        required={required}
        style={{
          fontFamily: "var(--font-display), var(--font-display-deva), serif",
          fontSize: "var(--type-body-lg)",
          fontStyle: "italic",
          fontWeight: 300,
          color: "var(--color-text-dark)",
          lineHeight: 1.4,
          opacity: 0.9,
          marginBottom: 0,
        }}
      />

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
          ref={inputRef}
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value.slice(0, MEMORY_MAX_CHARS))}
          rows={4}
          placeholder="Write freely…"
          aria-label={prompt}
          aria-required={required ? "true" : undefined}
          aria-invalid={touched && !!error ? "true" : undefined}
          aria-describedby={
            touched && error ? `${id}-error ${id}-counter` : `${id}-counter`
          }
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

      {touched && error && (
        <p
          id={`${id}-error`}
          role={isFirstError ? "alert" : undefined}
          style={{
            color: "var(--color-error, #E55353)",
            fontSize: "var(--type-ui-xs)",
            marginTop: "var(--space-1)",
            marginBottom: 0,
          }}
        >
          {error}
        </p>
      )}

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
  const noticeText =
    ((en.studio as Record<string, unknown>).requiredNotice as string) || "Fields marked * are required.";

  const mem1Ref = useRef<HTMLTextAreaElement>(null);
  const mem2Ref = useRef<HTMLTextAreaElement>(null);
  const [touched, setTouched] = useState(false);

  const errors = validateStep2({
    memory1: draft.memory1,
    memory2: draft.memory2,
  });

  const handleContinue = () => {
    setTouched(true);
    if (errors.memory1) {
      mem1Ref.current?.focus();
      return;
    }
    if (errors.memory2) {
      mem2Ref.current?.focus();
      return;
    }
    onNext();
  };

  return (
    <section aria-labelledby="step2-heading" className="step-section">
      <h2 id="step2-heading" className="step-heading">
        {s.title}
      </h2>

      <FormRequiredNotice text={noticeText} />

      <p
        style={{
          fontFamily: "var(--font-ui)",
          fontSize: "var(--type-ui-sm)",
          color: "var(--color-text-dark)",
          opacity: 0.6,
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
          required={true}
          error={errors.memory1}
          touched={touched}
          isFirstError={true}
          inputRef={mem1Ref}
        />
        <LetterPrompt
          id="memory-2"
          prompt={s.prompt2}
          value={draft.memory2}
          onChange={(v) => dispatch({ type: "SET_MEMORY_2", text: v })}
          index={1}
          required={true}
          error={errors.memory2}
          touched={touched}
          isFirstError={!errors.memory1}
          inputRef={mem2Ref}
        />
        <LetterPrompt
          id="memory-3"
          prompt={s.prompt3}
          value={draft.memory3}
          onChange={(v) => dispatch({ type: "SET_MEMORY_3", text: v })}
          index={2}
          required={false}
        />
      </div>

      {/* Navigation — stays clickable, never disabled silently */}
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
          type="button"
          onClick={onBack}
          className="studio-ghost-btn"
          aria-label="Back to step 1"
          style={{ minHeight: "44px" }}
        >
          Back
        </button>
        <button
          id="step2-next"
          type="button"
          onClick={handleContinue}
          className="studio-primary-btn"
          style={{ flex: 1, minHeight: "44px" }}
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
