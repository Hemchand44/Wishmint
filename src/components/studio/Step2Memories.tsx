"use client";

// ============================================================
// Birthday Film — Gift Studio Step 2: A few memories
// Styled like writing a letter on paper — conversational prompts.
// Optional — needed if the user wants AI help to write the letter.
// ============================================================

import { useRef, useState } from "react";
import { useDraft } from "@/lib/studio/DraftContext";
import { MEMORY_MAX_CHARS } from "@/lib/config/pricing";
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
  shakeClass?: string;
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
  shakeClass = "",
}: LetterPromptProps) {
  const remaining = MEMORY_MAX_CHARS - value.length;
  const isNearLimit = remaining <= 20;

  return (
    <div>
      <label htmlFor={id} className="memory-question">
        {index + 1}. {prompt}
        {required && (
          <>
            <span className="required-mark" aria-hidden="true">
              {" "}
              *
            </span>
            <span className="sr-only"> (required)</span>
          </>
        )}
      </label>

      <div
        className={`paper-card${touched && error && shakeClass ? shakeClass : ""}`}
        data-invalid={touched && !!error ? "true" : undefined}
      >
        <textarea
          ref={inputRef}
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value.slice(0, MEMORY_MAX_CHARS))}
          maxLength={MEMORY_MAX_CHARS}
          rows={4}
          placeholder="Write freely…"
          aria-label={prompt}
          aria-required={required ? "true" : undefined}
          aria-invalid={touched && !!error ? "true" : undefined}
          aria-describedby={
            touched && error ? `${id}-error ${id}-counter` : `${id}-counter`
          }
          className="paper-text"
        />
        <div
          id={`${id}-counter`}
          className={`paper-count${isNearLimit ? " is-near-limit" : ""}`}
          aria-live="polite"
          aria-atomic="true"
        >
          {remaining} left
        </div>
      </div>

      {touched && error && (
        <p
          id={`${id}-error`}
          role={isFirstError ? "alert" : undefined}
          className="step-error"
        >
          {error}
        </p>
      )}
    </div>
  );
}

export function Step2Memories({ onNext, onBack }: Step2Props) {
  const { draft, dispatch } = useDraft();
  const s = (en.studio.steps as Record<string, Record<string, string>>)["2"];
  const prompts =
    (en.studio as unknown as { occasionPrompts: Record<string, Record<string, string>> })
      .occasionPrompts[draft.occasion] || s;
  const noticeText =
    ((en.studio as Record<string, unknown>).requiredNotice as string) ||
    "Fields marked * are required.";

  const mem1Ref = useRef<HTMLTextAreaElement>(null);
  const mem2Ref = useRef<HTMLTextAreaElement>(null);
  const [touched, setTouched] = useState(false);
  const [shakeCount, setShakeCount] = useState(0);

  const errors = validateStep2({
    memory1: draft.memory1,
    memory2: draft.memory2,
  });

  const hasAnyError = Boolean(errors.memory1 || errors.memory2);
  const shakeClass =
    shakeCount > 0 ? (shakeCount % 2 === 1 ? " shake-1" : " shake-2") : "";

  const handleContinue = () => {
    setTouched(true);
    if (hasAnyError) {
      setShakeCount((c) => c + 1);
    }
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
      <div className="step-body">
        <h2 id="step2-heading" className="step-heading">
          {s.title}
        </h2>

      <p className="step-sub" style={{ marginBottom: "16px" }}>
        {noticeText}
      </p>

      <p className="step-sub">{s.subtitle}</p>
      <p className="step-sub">{en.studio.memoriesWishMintHint}</p>

      <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
        <LetterPrompt
          id="memory-1"
          prompt={prompts.prompt1 || s.prompt1}
          value={draft.memory1}
          onChange={(v) => dispatch({ type: "SET_MEMORY_1", text: v })}
          index={0}
          required={true}
          error={errors.memory1}
          touched={touched}
          isFirstError={true}
          inputRef={mem1Ref}
          shakeClass={shakeClass}
        />
        <LetterPrompt
          id="memory-2"
          prompt={prompts.prompt2 || s.prompt2}
          value={draft.memory2}
          onChange={(v) => dispatch({ type: "SET_MEMORY_2", text: v })}
          index={1}
          required={true}
          error={errors.memory2}
          touched={touched}
          isFirstError={!errors.memory1}
          inputRef={mem2Ref}
          shakeClass={shakeClass}
        />
        <LetterPrompt
          id="memory-3"
          prompt={prompts.prompt3 || s.prompt3}
          value={draft.memory3}
          onChange={(v) => dispatch({ type: "SET_MEMORY_3", text: v })}
          index={2}
          required={false}
        />
      </div>

      </div>

      {/* Navigation */}
      <div className="step-actions">
        <button
          id="step2-back"
          type="button"
          onClick={onBack}
          className="studio-ghost-btn"
          aria-label="Back to step 1"
        >
          Back
        </button>
        <button
          id="step2-next"
          type="button"
          onClick={handleContinue}
          className="studio-primary-btn"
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
