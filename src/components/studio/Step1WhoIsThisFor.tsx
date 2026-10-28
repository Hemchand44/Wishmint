"use client";

// ============================================================
// Birthday Film — Gift Studio Step 1: Who is this for?
// ============================================================

import { useRef, useState } from "react";
import { useDraft } from "@/lib/studio/DraftContext";
import { TONES, ToneId } from "@/lib/config/themes";
import { FieldLabel, FormRequiredNotice } from "./FieldLabel";
import { validateStep1 } from "@/lib/studio/giftValidation";
import en from "@/lib/messages/en.json";

const TONE_ORDER: ToneId[] = ["romantic", "best-friend", "family", "funny"];

interface Step1Props {
  onNext: () => void;
}

export function Step1WhoIsThisFor({ onNext }: Step1Props) {
  const { draft, dispatch } = useDraft();
  const s = (en.studio.steps as Record<string, Record<string, string>>)["1"];
  const noticeText = (en.studio as Record<string, unknown>).requiredNotice as string || "Fields marked * are required.";

  const nameInputRef = useRef<HTMLInputElement>(null);
  const relInputRef = useRef<HTMLInputElement>(null);
  const birthdayInputRef = useRef<HTMLInputElement>(null);
  const toneGroupRef = useRef<HTMLDivElement>(null);

  const [touched, setTouched] = useState(false);

  const errors = validateStep1({
    recipientName: draft.recipientName,
    relationship: draft.relationship,
    birthdayDate: draft.birthdayDate,
    tone: draft.tone,
  });

  const handleContinue = () => {
    setTouched(true);
    if (errors.recipientName) {
      nameInputRef.current?.focus();
      return;
    }
    if (errors.relationship) {
      relInputRef.current?.focus();
      return;
    }
    if (errors.birthdayDate) {
      birthdayInputRef.current?.focus();
      return;
    }
    if (errors.tone) {
      toneGroupRef.current?.focus();
      return;
    }
    onNext();
  };

  return (
    <section aria-labelledby="step1-heading" className="step-section">
      <h2 id="step1-heading" className="step-heading">
        {s.title}
      </h2>

      <FormRequiredNotice text={noticeText} />

      {/* Recipient name */}
      <div className="field-group">
        <FieldLabel htmlFor="recipient-name" label="Their name" required />
        <input
          ref={nameInputRef}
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
          aria-invalid={touched && !!errors.recipientName ? "true" : undefined}
          aria-describedby={touched && errors.recipientName ? "recipient-name-error" : undefined}
        />
        {touched && errors.recipientName && (
          <p
            id="recipient-name-error"
            role="alert"
            style={{
              color: "var(--color-error, #E55353)",
              fontSize: "var(--type-ui-xs)",
              marginTop: "var(--space-1)",
              marginBottom: 0,
            }}
          >
            {errors.recipientName}
          </p>
        )}
      </div>

      {/* Relationship */}
      <div className="field-group">
        <FieldLabel htmlFor="relationship" label="How do you know them?" required />
        <input
          ref={relInputRef}
          id="relationship"
          type="text"
          placeholder={s.relationshipPlaceholder}
          value={draft.relationship}
          onChange={(e) =>
            dispatch({ type: "SET_RELATIONSHIP", relationship: e.target.value })
          }
          maxLength={40}
          autoComplete="off"
          className="studio-input"
          aria-required="true"
          aria-invalid={touched && !!errors.relationship ? "true" : undefined}
          aria-describedby={touched && errors.relationship ? "relationship-error" : undefined}
        />
        {touched && errors.relationship && (
          <p
            id="relationship-error"
            role={!errors.recipientName ? "alert" : undefined}
            style={{
              color: "var(--color-error, #E55353)",
              fontSize: "var(--type-ui-xs)",
              marginTop: "var(--space-1)",
              marginBottom: 0,
            }}
          >
            {errors.relationship}
          </p>
        )}
      </div>

      {/* Birthday date */}
      <div className="field-group">
        <FieldLabel htmlFor="birthday-date" label="When is their birthday?" required />
        <input
          ref={birthdayInputRef}
          id="birthday-date"
          type="date"
          value={draft.birthdayDate}
          onChange={(e) =>
            dispatch({ type: "SET_BIRTHDAY_DATE", date: e.target.value })
          }
          className="studio-input"
          style={{ colorScheme: "dark" }}
          aria-required="true"
          aria-invalid={touched && !!errors.birthdayDate ? "true" : undefined}
          aria-describedby={touched && errors.birthdayDate ? "birthday-date-error" : undefined}
        />
        {touched && errors.birthdayDate && (
          <p
            id="birthday-date-error"
            role={!errors.recipientName && !errors.relationship ? "alert" : undefined}
            style={{
              color: "var(--color-error, #E55353)",
              fontSize: "var(--type-ui-xs)",
              marginTop: "var(--space-1)",
              marginBottom: 0,
            }}
          >
            {errors.birthdayDate}
          </p>
        )}
      </div>

      {/* Tone picker */}
      <div
        ref={toneGroupRef}
        tabIndex={-1}
        className="field-group"
        role="radiogroup"
        aria-labelledby="tone-group-label"
        aria-required="true"
        aria-describedby={touched && errors.tone ? "tone-error" : undefined}
        style={{ outline: "none" }}
      >
        <FieldLabel id="tone-group-label" label={s.toneSectionLabel} required as="p" />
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
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => dispatch({ type: "SET_TONE", tone: toneId })}
                style={{
                  minHeight: "44px",
                  padding: "var(--space-3) var(--space-4)",
                  borderRadius: "var(--radius-md)",
                  border: isSelected
                    ? "2px solid var(--theme-accent, var(--color-accent))"
                    : "1px solid var(--color-border)",
                  background: isSelected
                    ? "rgba(183, 110, 121, 0.12)"
                    : "transparent",
                  color: "var(--color-text-dark)",
                  cursor: "pointer",
                  textAlign: "left",
                  display: "flex",
                  flexDirection: "column",
                  gap: "2px",
                  transitionProperty: "border-color, background, transform",
                  transitionDuration: "150ms",
                  transitionTimingFunction: "var(--ease-default)",
                  outline: "none",
                }}
              >
                <span
                  style={{
                    fontFamily: "var(--font-ui)",
                    fontSize: "var(--type-ui-sm)",
                    fontWeight: isSelected ? 600 : 400,
                  }}
                >
                  {tone.label}
                </span>
                <span
                  style={{
                    fontFamily: "var(--font-ui)",
                    fontSize: "var(--type-ui-xs)",
                    color: "var(--color-text-dark)",
                    opacity: 0.5,
                  }}
                >
                  {hint}
                </span>
              </button>
            );
          })}
        </div>
        {touched && errors.tone && (
          <p
            id="tone-error"
            role={!errors.recipientName && !errors.relationship && !errors.birthdayDate ? "alert" : undefined}
            style={{
              color: "var(--color-error, #E55353)",
              fontSize: "var(--type-ui-xs)",
              marginTop: "var(--space-2)",
              marginBottom: 0,
            }}
          >
            {errors.tone}
          </p>
        )}
      </div>

      {/* Next button */}
      <div style={{ marginTop: "var(--space-8)" }}>
        <button
          id="step1-next"
          type="button"
          onClick={handleContinue}
          className="studio-primary-btn"
          style={{ width: "100%", minHeight: "44px" }}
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
