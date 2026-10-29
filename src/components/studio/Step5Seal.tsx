"use client";

// Birthday Film — Gift Studio Step 5: Seal your gift

import { useState, useRef } from "react";
import en from "@/lib/messages/en.json";
import { useDraft } from "@/lib/studio/DraftContext";
import { uploadGiftMedia } from "@/lib/studio/uploadMedia";
import { payForGift } from "@/lib/studio/payment";
import { TIERS, AI_MAX_REGENERATIONS, LETTER_MAX_CHARS } from "@/lib/config/pricing";
import { OFFER_LABEL, OFFER_PRICE, LIST_PRICE } from "@/lib/config/offer";
import { THEMES } from "@/lib/config/themes";
import { FieldLabel, FormRequiredNotice } from "./FieldLabel";
import { validateStep5 } from "@/lib/studio/giftValidation";

interface Step5Props {
  onBack: () => void;
}

const CSS = `
.s5-label{font-family:var(--font-ui);font-size:var(--type-ui-xs);letter-spacing:.1em;text-transform:uppercase;
  color:var(--color-text-dark);opacity:.5;margin:0 0 var(--space-2)}
.s5-paper{border-radius:var(--radius-md,8px);padding:var(--space-4) var(--space-5,20px) var(--space-3)}
.s5-text{display:block;width:100%;min-height:288px;resize:vertical;border:0;outline:none;background-color:transparent;
  color:var(--color-text-light);font-family:var(--font-display),var(--font-display-deva),serif;font-style:italic;
  font-size:1.2rem;line-height:32px;padding:0;
  background-image:repeating-linear-gradient(to bottom,transparent 0,transparent 31px,rgba(26,26,26,.14) 31px,rgba(26,26,26,.14) 32px);
  background-attachment:local}
.s5-text::placeholder{color:var(--color-text-light);opacity:.4}
.s5-count{text-align:right;font-family:var(--font-ui);font-size:var(--type-ui-xs);color:var(--color-text-light);opacity:.55;margin:var(--space-2) 0 0}
.s5-note{font-family:var(--font-ui);font-size:var(--type-ui-sm);color:var(--color-text-dark);opacity:.65;margin:var(--space-3) 0 0}
.s5-row{display:flex;gap:var(--space-3);align-items:center;flex-wrap:wrap}
.s5-block{margin-top:var(--space-8)}
.s5-switch{display:flex;gap:var(--space-4);align-items:flex-start;justify-content:space-between;width:100%;min-height:44px;
  text-align:left;background:transparent;border:0;padding:0;cursor:pointer;color:var(--color-text-dark);font-family:var(--font-ui)}
.s5-switch[aria-disabled="true"]{cursor:default;opacity:.6}
.s5-track{flex-shrink:0;width:44px;height:26px;border-radius:13px;background:rgba(255,255,255,.18);position:relative;margin-top:2px;
  transition:background 200ms var(--ease-default)}
.s5-track[data-on="true"]{background:var(--theme-accent,var(--color-accent))}
.s5-knob{position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;
  transition:transform 200ms var(--ease-default)}
.s5-track[data-on="true"] .s5-knob{transform:translateX(18px)}
.s5-summary{margin:0;padding:var(--space-5,20px);border:1px solid var(--color-border);border-radius:var(--radius-lg);
  display:grid;grid-template-columns:auto 1fr;gap:var(--space-2) var(--space-6);font-family:var(--font-ui);font-size:var(--type-ui-sm)}
.s5-summary dt{opacity:.5;color:var(--color-text-dark)}
.s5-summary dd{margin:0;color:var(--color-text-dark);text-align:right}
.s5-link{padding:var(--space-4);border-radius:var(--radius-md,8px);border:1px dashed rgba(255,255,255,.25);
  font-family:var(--font-ui);font-size:var(--type-ui-sm);color:var(--color-text-dark);word-break:break-all}
@media (prefers-reduced-motion:reduce){.s5-track,.s5-knob{transition:none}}
`;

interface SealedState {
  url: string;
  live: boolean;
  warn: boolean;
  slug: string;
  editToken: string;
}

export function Step5Seal({ onBack }: Step5Props) {
  const s = (en.studio.steps as Record<string, Record<string, string>>)["5"];
  const t = en.studio.seal;
  const { draft, dispatch } = useDraft();
  const tier = TIERS[draft.tierId];
  const theme = THEMES[draft.themeId];

  const [sealing, setSealing] = useState(false);
  const [progress, setProgress] = useState<string | null>(null);
  const [sealError, setSealError] = useState(false);
  const [sealErrorMessage, setSealErrorMessage] = useState<string | null>(null);
  const [sealed, setSealed] = useState<SealedState | null>(null);
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState(false);
  const [copied, setCopied] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [helpError, setHelpError] = useState<"memory" | "failed" | null>(null);

  const letterRef = useRef<HTMLTextAreaElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);
  const [touched, setTouched] = useState(false);

  const draftsLeft = AI_MAX_REGENERATIONS - draft.aiRegenerationsUsed;
  const hasName = draft.recipientName.trim().length > 0;
  const hasMemory = [draft.memory1, draft.memory2, draft.memory3].some((m) => m.trim().length > 0);
  const scheduleOn = draft.scheduledDate !== null;
  const charsLeft = LETTER_MAX_CHARS - draft.letter.length;

  const errors = validateStep5({
    letter: draft.letter,
    scheduledDate: draft.scheduledDate,
    isScheduled: tier.scheduled && scheduleOn,
  });

  async function generate() {
    if (!tier.ai || draftsLeft <= 0 || generating) return;
    if (!hasMemory) {
      setHelpError("memory");
      return;
    }
    setGenerating(true);
    setHelpError(null);
    try {
      const res = await fetch("/api/letter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientName: draft.recipientName,
          relationship: draft.relationship,
          tone: draft.tone,
          memory1: draft.memory1,
          memory2: draft.memory2,
          memory3: draft.memory3,
          variant: draft.aiRegenerationsUsed,
        }),
      });
      if (!res.ok) throw new Error("letter failed");
      const data = (await res.json()) as { letter?: string };
      if (!data.letter) throw new Error("empty letter");
      dispatch({ type: "SET_LETTER", text: data.letter.slice(0, LETTER_MAX_CHARS) });
      dispatch({ type: "INCREMENT_AI_REGEN" }); // only a real draft uses up one of the three
    } catch {
      setHelpError("failed");
    } finally {
      setGenerating(false);
    }
  }

  function toggleSchedule() {
    if (!tier.scheduled) return;
    if (scheduleOn) {
      dispatch({ type: "SET_SCHEDULED_DATE", date: null });
    } else {
      const fallback = new Date().toISOString().slice(0, 10);
      dispatch({ type: "SET_SCHEDULED_DATE", date: draft.birthdayDate || fallback });
    }
  }

  async function seal() {
    setTouched(true);
    if (!hasName) {
      setSealError(true);
      return;
    }
    if (errors.letter) {
      letterRef.current?.focus();
      return;
    }
    if (errors.scheduledDate) {
      dateRef.current?.focus();
      return;
    }
    if (sealing) return;
    setSealing(true);
    setSealError(false);
    setSealErrorMessage(null);
    setPayError(false);
    setProgress(null);

    // If the plan was switched after choosing, never send what the plan does not include
    const themeId =
      tier.themes === 1 && theme.minTier === "premium" ? "warm-letters" : draft.themeId;

    try {
      const res = await fetch("/api/gifts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tier: draft.tierId,
          recipientName: draft.recipientName,
          relationship: draft.relationship,
          birthdayDate: draft.birthdayDate || null,
          tone: draft.tone,
          memory1: draft.memory1,
          memory2: draft.memory2,
          memory3: draft.memory3,
          theme: themeId,
          letter: draft.letter,
          aiRegenerationsUsed: draft.aiRegenerationsUsed,
          scheduledDate: tier.scheduled ? draft.scheduledDate : null,
          showNameInPreview: draft.showNameInPreview,
          songUrl: draft.songUrl ? draft.songUrl : null,
        }),
      });
      if (!res.ok) {
        const errData = (await res.json().catch(() => null)) as { error?: string } | null;
        setSealErrorMessage(errData?.error || t.sealError);
        setSealError(true);
        return;
      }
      const data = (await res.json()) as { slug: string; live: boolean; editToken: string };

      // The gift exists now. Add its photos and voice note.
      let warn = false;
      try {
        const result = await uploadGiftMedia({
          slug: data.slug,
          editToken: data.editToken,
          photos: draft.photos.slice(0, tier.photos),
          voice: tier.voice ? draft.voiceNote : null,
          onProgress: (done, total) =>
            setProgress(
              t.uploadingMedia
                .replace("{current}", String(Math.min(done + 1, total)))
                .replace("{total}", String(total))
            ),
        });
        warn = result.failedPhotos > 0 || result.voiceFailed;
      } catch {
        warn = true;
      }

      // Not live yet means payment is still due (the dev flag skips this step)
      let live = data.live;
      if (!live) {
        setProgress(t.openingPayment);
        const outcome = await payForGift(data.slug, data.editToken);
        live = outcome === "paid";
        setPayError(outcome === "error");
      }

      setSealed({
        url: `${window.location.origin}/p/${data.slug}`,
        live,
        warn,
        slug: data.slug,
        editToken: data.editToken,
      });
    } catch {
      setSealError(true);
    } finally {
      setSealing(false);
      setProgress(null);
    }
  }

  async function payNow() {
    if (!sealed || paying) return;
    setPaying(true);
    setPayError(false);
    const outcome = await payForGift(sealed.slug, sealed.editToken);
    if (outcome === "paid") setSealed({ ...sealed, live: true });
    setPayError(outcome === "error");
    setPaying(false);
  }

  async function copyLink() {
    if (!sealed) return;
    try {
      await navigator.clipboard.writeText(sealed.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard can be blocked; the link is visible to copy by hand */
    }
  }

  // ── Confirmation screen ───────────────────────────────────
  if (sealed) {
    return (
      <section aria-labelledby="step5-sealed" className="step-section">
        <style>{CSS}</style>
        <h2 id="step5-sealed" className="step-heading">
          {sealed.live ? t.sealedLiveTitle : t.sealedTitle}
        </h2>
        <p className="s5-note" style={{ marginTop: 0, opacity: 0.75 }}>
          {sealed.live ? t.liveNote : t.pendingNote}
        </p>
        {sealed.warn && (
          <p role="alert" className="s5-note" style={{ opacity: 0.9 }}>
            {t.mediaWarning}
          </p>
        )}
        {payError && (
          <p role="alert" className="s5-note" style={{ opacity: 0.9 }}>
            {t.payError}
          </p>
        )}

        {!sealed.live && (
          <div className="s5-block">
            <button
              type="button"
              className="studio-primary-btn"
              onClick={payNow}
              disabled={paying}
              style={{ width: "100%" }}
            >
              {paying ? t.payConfirming : t.payNow.replace("{amount}", String(tier.price))}
            </button>
          </div>
        )}

        <div className="s5-block">
          <p className="s5-label">{t.linkLabel}</p>
          <div className="s5-link">{sealed.url}</div>
          <div className="s5-row" style={{ marginTop: "var(--space-3)" }}>
            <button type="button" className="studio-ghost-btn" onClick={copyLink}>
              {copied ? t.copied : t.copyLink}
            </button>
            {sealed.live && (
              <a
                className="studio-primary-btn"
                href={sealed.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{ textDecoration: "none" }}
              >
                {t.openFilm}
              </a>
            )}
          </div>
        </div>
        {sealed.live && (
          <div className="s5-block">
            <button type="button" className="studio-ghost-btn" onClick={() => setSealed(null)}>
              {t.editGift}
            </button>
          </div>
        )}
      </section>
    );
  }

  const voiceText = draft.voiceNote ? t.voiceAdded : tier.voice ? t.voiceNone : t.voiceNotInPlan;

  return (
    <section aria-labelledby="step5-heading" className="step-section">
      <style>{CSS}</style>
      <h2 id="step5-heading" className="step-heading">
        {s.title}
      </h2>
      <FormRequiredNotice text={(en.studio as Record<string, unknown>).requiredNotice as string || "Fields marked * are required."} />

      {/* Letter */}
      <FieldLabel htmlFor="s5-letter" label={t.letterLabel} required={true} className="s5-label" />
      <div className="s5-paper" style={{ background: theme.surface, boxShadow: theme.shadow }}>
        <textarea
          ref={letterRef}
          id="s5-letter"
          className="s5-text"
          value={draft.letter}
          maxLength={LETTER_MAX_CHARS}
          placeholder={t.letterPlaceholder}
          onChange={(e) => dispatch({ type: "SET_LETTER", text: e.target.value })}
          aria-required="true"
          aria-invalid={touched && !!errors.letter ? "true" : undefined}
          aria-describedby={touched && errors.letter ? "s5-letter-error" : undefined}
        />
        <p className="s5-count">{t.charsLeft.replace("{count}", String(charsLeft))}</p>
      </div>
      {touched && errors.letter && (
        <p
          id="s5-letter-error"
          role="alert"
          style={{
            color: "var(--color-error, #E55353)",
            fontSize: "var(--type-ui-xs)",
            marginTop: "var(--space-2)",
            marginBottom: 0,
          }}
        >
          {errors.letter}
        </p>
      )}

      {/* Help me find the words */}
      <div className="s5-block">
        {tier.ai ? (
          <>
            <div className="s5-row">
              <button
                type="button"
                className="studio-ghost-btn"
                onClick={generate}
                disabled={draftsLeft <= 0 || generating}
                style={
                  draftsLeft <= 0 || generating ? { opacity: 0.45, cursor: "not-allowed" } : undefined
                }
              >
                {generating
                  ? t.helpWriting
                  : draft.aiRegenerationsUsed === 0
                    ? t.helpButton
                    : t.helpAgain}
              </button>
              <span className="s5-note" style={{ margin: 0 }}>
                {t.helpLeft.replace("{count}", String(Math.max(0, draftsLeft)))}
              </span>
            </div>
            <p className="s5-note">{draftsLeft <= 0 ? t.helpUsedUp : t.helpNote}</p>
            {helpError === "memory" && (
              <p role="alert" className="s5-note" style={{ opacity: 0.9 }}>
                {t.helpNeedMemory}
              </p>
            )}
            {helpError === "failed" && (
              <p role="alert" className="s5-note" style={{ opacity: 0.9 }}>
                {t.helpError}
              </p>
            )}
          </>
        ) : (
          <>
            <p className="s5-note" style={{ marginTop: 0, opacity: 0.85 }}>
              <strong>{t.helpLocked}.</strong> {t.helpLockedHint}
            </p>
            <div style={{ marginTop: "var(--space-3)" }}>
              <button
                type="button"
                className="studio-ghost-btn"
                onClick={() => dispatch({ type: "SET_TIER", tierId: "premium" })}
              >
                {t.switchToPremium}
              </button>
            </div>
          </>
        )}
      </div>

      {/* Scheduled delivery */}
      <div className="s5-block">
        <button
          type="button"
          role="switch"
          aria-checked={scheduleOn}
          aria-disabled={!tier.scheduled}
          className="s5-switch"
          onClick={toggleSchedule}
        >
          <span>
            <span style={{ display: "block", fontSize: "var(--type-ui-md)" }}>{t.scheduleLabel}</span>
            <span style={{ display: "block", fontSize: "var(--type-ui-sm)", opacity: 0.6 }}>
              {tier.scheduled ? t.scheduleHint : t.scheduleLocked}
            </span>
          </span>
          <span className="s5-track" data-on={scheduleOn} aria-hidden="true">
            <span className="s5-knob" />
          </span>
        </button>

        {tier.scheduled && scheduleOn && (
          <div style={{ marginTop: "var(--space-3)" }}>
            <FieldLabel htmlFor="s5-date" label={t.scheduleDate} required={true} className="s5-label" />
            <input
              ref={dateRef}
              id="s5-date"
              type="date"
              className="studio-input"
              value={draft.scheduledDate ?? ""}
              onChange={(e) =>
                dispatch({ type: "SET_SCHEDULED_DATE", date: e.target.value || null })
              }
              aria-required="true"
              aria-invalid={touched && !!errors.scheduledDate ? "true" : undefined}
              aria-describedby={touched && errors.scheduledDate ? "s5-date-error" : undefined}
            />
            {touched && errors.scheduledDate && (
              <p
                id="s5-date-error"
                role={!errors.letter ? "alert" : undefined}
                style={{
                  color: "var(--color-error, #E55353)",
                  fontSize: "var(--type-ui-xs)",
                  marginTop: "var(--space-2)",
                  marginBottom: 0,
                }}
              >
                {errors.scheduledDate}
              </p>
            )}
          </div>
        )}

        {!tier.scheduled && (
          <div style={{ marginTop: "var(--space-3)" }}>
            <button
              type="button"
              className="studio-ghost-btn"
              onClick={() => dispatch({ type: "SET_TIER", tierId: "deluxe" })}
            >
              {t.switchToDeluxe}
            </button>
          </div>
        )}
      </div>

      {/* Name in link preview */}
      <div className="s5-block">
        <button
          type="button"
          role="switch"
          aria-checked={draft.showNameInPreview}
          className="s5-switch"
          onClick={() =>
            dispatch({ type: "SET_SHOW_NAME_IN_PREVIEW", show: !draft.showNameInPreview })
          }
        >
          <span>
            <span style={{ display: "block", fontSize: "var(--type-ui-md)" }}>{t.previewNameLabel}</span>
            <span style={{ display: "block", fontSize: "var(--type-ui-sm)", opacity: 0.6 }}>
              {t.previewNameHint}
            </span>
          </span>
          <span className="s5-track" data-on={draft.showNameInPreview} aria-hidden="true">
            <span className="s5-knob" />
          </span>
        </button>
      </div>

      {/* Summary */}
      <div className="s5-block">
        <p className="s5-label">{t.summaryTitle}</p>
        <dl className="s5-summary">
          <dt>{t.summaryFor}</dt>
          <dd>{draft.recipientName.trim() || "—"}</dd>
          <dt>{t.summaryPlan}</dt>
          <dd>
            <span>{t.summaryPlanOffer || OFFER_LABEL} · ₹{OFFER_PRICE}</span>{" "}
            <span
              style={{
                textDecoration: "line-through",
                opacity: 0.45,
                fontSize: "11px",
                marginLeft: "var(--space-1, 4px)",
              }}
              aria-hidden="true"
            >
              ₹{LIST_PRICE}
            </span>
            <span className="sr-only">
              {t.summaryPlanAria
                .replace("{offerLabel}", t.summaryPlanOffer || OFFER_LABEL)
                .replace("{offerPrice}", String(OFFER_PRICE))
                .replace("{listPrice}", String(LIST_PRICE))}
            </span>
          </dd>
          <dt>{t.summaryPhotos}</dt>
          <dd>{`${draft.photos.length} / ${tier.photos}`}</dd>
          <dt>{t.summaryVoice}</dt>
          <dd>{voiceText}</dd>
          <dt>{t.summaryMood}</dt>
          <dd>{theme.label}</dd>
        </dl>
      </div>

      {!hasName && (
        <p role="status" className="s5-note" style={{ marginTop: "var(--space-6)", opacity: 0.85 }}>
          {t.needName}
        </p>
      )}
      {sealError && (
        <p role="alert" className="s5-note" style={{ marginTop: "var(--space-6)", opacity: 0.9 }}>
          {sealErrorMessage || t.sealError}
        </p>
      )}

      <div className="s5-block s5-row" style={{ alignItems: "center" }}>
        <button id="step5-back" onClick={onBack} className="studio-ghost-btn" aria-label="Back to step 4">
          Back
        </button>
        <button
          id="step5-seal"
          onClick={seal}
          disabled={sealing}
          className="studio-primary-btn"
          style={{ flex: 1, minHeight: "44px" }}
        >
          {sealing ? progress ?? t.sealing : t.sealButton}
        </button>
      </div>
    </section>
  );
}