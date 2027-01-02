"use client";

// ============================================================
// Birthday Film — Gift Studio Step 1: Who is this for?
// ============================================================

import { useRef, useState } from "react";
import { useDraft } from "@/lib/studio/DraftContext";
import { TONES, ToneId } from "@/lib/config/themes";
import { OCCASIONS, OCCASION_ORDER } from "@/lib/config/occasions";
import { validateStep1 } from "@/lib/studio/giftValidation";
import en from "@/lib/messages/en.json";

const TONE_ORDER: ToneId[] = ["romantic", "best-friend", "family", "funny"];

interface Step1Props {
  onNext: () => void;
}

export function Step1WhoIsThisFor({ onNext }: Step1Props) {
  const { draft, dispatch } = useDraft();
  const s = (en.studio.steps as Record<string, Record<string, string>>)["1"];
  const noticeText =
    ((en.studio as Record<string, unknown>).requiredNotice as string) ||
    "Fields marked * are required.";

  const nameInputRef = useRef<HTMLInputElement>(null);
  const relInputRef = useRef<HTMLInputElement>(null);
  const birthdayInputRef = useRef<HTMLInputElement>(null);
  const anniversaryInputRef = useRef<HTMLInputElement>(null);
  const toneGroupRef = useRef<HTMLDivElement>(null);

  const [touched, setTouched] = useState(false);
  const [shakeCount, setShakeCount] = useState(0);

  const errors = validateStep1({
    recipientName: draft.recipientName,
    relationship: draft.relationship,
    birthdayDate: draft.birthdayDate,
    anniversaryDate: draft.anniversaryDate,
    occasion: draft.occasion,
    tone: draft.tone,
  });

  const hasAnyError = Boolean(
    errors.recipientName ||
      errors.relationship ||
      errors.birthdayDate ||
      errors.anniversaryDate ||
      errors.tone
  );

  const shakeClass =
    shakeCount > 0 ? (shakeCount % 2 === 1 ? " shake-1" : " shake-2") : "";

  const handleContinue = () => {
    setTouched(true);
    if (hasAnyError) {
      setShakeCount((c) => c + 1);
    }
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
    if (errors.anniversaryDate) {
      anniversaryInputRef.current?.focus();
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
      <div className="step-body">
        <h2 id="step1-heading" className="step-heading">
          {s.title}
        </h2>

      <p className="step-sub">{noticeText}</p>

      {/* Occasion picker */}
      <div
        className="field-group"
        role="radiogroup"
        aria-labelledby="occasion-group-label"
        aria-required="true"
      >
        <p id="occasion-group-label" className="field-label">
          {s.occasionSectionLabel || "What's the occasion?"}{" "}
          <span className="required-mark" aria-hidden="true">*</span>
          <span className="sr-only"> (required)</span>
        </p>
        <div className="choice-grid">
          {OCCASION_ORDER.map((occasionId) => {
            const occasion = OCCASIONS[occasionId];
            const isSelected = draft.occasion === occasionId;
            return (
              <button
                key={occasionId}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() =>
                  dispatch({ type: "SET_OCCASION", occasion: occasionId })
                }
                className={`choice-card${isSelected ? " is-selected" : ""}`}
              >
                <span className="choice-card-title">{occasion.label}</span>
                <span className="choice-card-hint">{occasion.hint}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Recipient name */}
      <div className="field-group">
        <label htmlFor="recipient-name" className="field-label">
          Their name <span className="required-mark" aria-hidden="true">*</span>
          <span className="sr-only"> (required)</span>
        </label>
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
          className={`studio-input${touched && errors.recipientName ? shakeClass : ""}`}
          aria-required="true"
          aria-invalid={touched && !!errors.recipientName ? "true" : undefined}
          aria-describedby={
            touched && errors.recipientName ? "recipient-name-error" : undefined
          }
        />
        {touched && errors.recipientName && (
          <p id="recipient-name-error" role="alert" className="step-error">
            {errors.recipientName}
          </p>
        )}
      </div>

      {/* Relationship */}
      <div className="field-group">
        <label htmlFor="relationship" className="field-label">
          How do you know them?{" "}
          <span className="required-mark" aria-hidden="true">*</span>
          <span className="sr-only"> (required)</span>
        </label>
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
          className={`studio-input${touched && errors.relationship ? shakeClass : ""}`}
          aria-required="true"
          aria-invalid={touched && !!errors.relationship ? "true" : undefined}
          aria-describedby={
            touched && errors.relationship ? "relationship-error" : undefined
          }
        />
        {touched && errors.relationship && (
          <p
            id="relationship-error"
            role={!errors.recipientName ? "alert" : undefined}
            className="step-error"
          >
            {errors.relationship}
          </p>
        )}
      </div>

      {/* Birthday date — birthday occasion only */}
      {OCCASIONS[draft.occasion].hasBirthdayDate && (
      <div className="field-group">
        <label htmlFor="birthday-date" className="field-label">
          When is their birthday?{" "}
          <span className="required-mark" aria-hidden="true">*</span>
          <span className="sr-only"> (required)</span>
        </label>
        <input
          ref={birthdayInputRef}
          id="birthday-date"
          type="date"
          value={draft.birthdayDate}
          onChange={(e) =>
            dispatch({ type: "SET_BIRTHDAY_DATE", date: e.target.value })
          }
          className={`studio-input${touched && errors.birthdayDate ? shakeClass : ""}`}
          aria-required="true"
          aria-invalid={touched && !!errors.birthdayDate ? "true" : undefined}
          aria-describedby={
            touched && errors.birthdayDate ? "birthday-date-error" : undefined
          }
        />
        {touched && errors.birthdayDate && (
          <p
            id="birthday-date-error"
            role={
              !errors.recipientName && !errors.relationship
                ? "alert"
                : undefined
            }
            className="step-error"
          >
            {errors.birthdayDate}
          </p>
        )}
      </div>

      )}

      {/* Anniversary date — anniversary occasion only, optional.
          Sorry and Valentine ask for no date at all. */}
      {OCCASIONS[draft.occasion].dateField === "anniversary" && (
      <div className="field-group">
        <label htmlFor="anniversary-date" className="field-label">
          When is your anniversary?{" "}
          <span className="field-optional">(optional)</span>
        </label>
        <input
          ref={anniversaryInputRef}
          id="anniversary-date"
          type="date"
          value={draft.anniversaryDate}
          onChange={(e) =>
            dispatch({ type: "SET_ANNIVERSARY_DATE", date: e.target.value })
          }
          className={`studio-input${touched && errors.anniversaryDate ? shakeClass : ""}`}
          aria-invalid={touched && !!errors.anniversaryDate ? "true" : undefined}
          aria-describedby={
            touched && errors.anniversaryDate ? "anniversary-date-error" : undefined
          }
        />
        {touched && errors.anniversaryDate && (
          <p id="anniversary-date-error" role="alert" className="step-error">
            {errors.anniversaryDate}
          </p>
        )}
      </div>
      )}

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
        <p id="tone-group-label" className="field-label">
          {s.toneSectionLabel}{" "}
          <span className="required-mark" aria-hidden="true">*</span>
          <span className="sr-only"> (required)</span>
        </p>
        <div className={`choice-grid${touched && errors.tone ? shakeClass : ""}`}>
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
                className={`choice-card${isSelected ? " is-selected" : ""}`}
              >
                <span className="choice-card-title">{tone.label}</span>
                <span className="choice-card-hint">{hint}</span>
              </button>
            );
          })}
        </div>
        {touched && errors.tone && (
          <p
            id="tone-error"
            role={
              !errors.recipientName &&
              !errors.relationship &&
              !errors.birthdayDate &&
              !errors.anniversaryDate
                ? "alert"
                : undefined
            }
            className="step-error"
          >
            {errors.tone}
          </p>
        )}
      </div>

      </div>

      {/* Next button row */}
      <div className="step-actions">
        <button
          id="step1-next"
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
