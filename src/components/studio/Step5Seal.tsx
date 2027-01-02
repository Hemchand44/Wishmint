"use client";

// Birthday Film — Gift Studio Step 5: Seal your gift

import { useState, useRef, useEffect, useCallback } from "react";
import en from "@/lib/messages/en.json";
import { useDraft } from "@/lib/studio/DraftContext";
import {
  uploadGiftMedia,
  type UploadedPhotoAsset,
  type UploadedVoiceAsset,
} from "@/lib/studio/uploadMedia";
import {
  payForGift,
  checkPaymentStatus,
  recoverPaymentStatus,
  type PayPhase,
} from "@/lib/studio/payment";
import {
  savePendingGift,
  loadPendingGift,
  clearPendingGift,
} from "@/lib/studio/pendingGift";
import { TIERS, AI_MAX_REGENERATIONS, LETTER_MAX_CHARS } from "@/lib/config/pricing";
import { OFFER_LABEL, OFFER_PRICE, LIST_PRICE } from "@/lib/config/offer";
import { THEMES } from "@/lib/config/themes";
import { OCCASIONS } from "@/lib/config/occasions";
import { FieldLabel } from "./FieldLabel";
import {
  validateStep1,
  validateStep2,
  validatePhotos,
  validateStep5,
  normalizeCreatorPhone,
} from "@/lib/studio/giftValidation";

interface Step5Props {
  onBack: () => void;
}

const CSS = `
.s5-label {
  font-family: var(--font-ui);
  font-size: 0.75rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  font-weight: 500;
  color: var(--color-text-dark);
  opacity: 0.72;
  margin: 0 0 8px;
}
.s5-paper {
  background: #FFFDFB;
  border: 1.5px solid rgba(183, 110, 121, 0.22);
  border-radius: 24px;
  box-shadow: 0 2px 10px rgba(168, 90, 100, 0.05), 0 1px 3px rgba(168, 90, 100, 0.03);
  padding: 22px 26px 16px;
  transition: border-color 200ms ease, box-shadow 200ms ease;
}
.s5-paper:focus-within {
  border-color: var(--color-accent);
  box-shadow: 0 0 0 4px rgba(183, 110, 121, 0.15), 0 4px 16px rgba(168, 90, 100, 0.08);
}
.s5-paper:has(.s5-text[aria-invalid="true"]) {
  border-color: var(--color-accent-strong);
}
.s5-text {
  display: block;
  width: 100%;
  min-height: 288px;
  resize: vertical;
  border: 0;
  outline: none;
  background-color: transparent;
  color: var(--color-ink-strong);
  font-family: var(--font-heading);
  font-style: italic;
  font-size: 1.1875rem;
  line-height: 32px;
  padding: 0;
  background-image: repeating-linear-gradient(to bottom, transparent 0, transparent 31px, rgba(168,90,100,0.08) 31px, rgba(168,90,100,0.08) 32px);
  background-attachment: local;
}
.s5-text::placeholder {
  color: var(--color-muted);
  opacity: 0.75;
}
.s5-count {
  text-align: right;
  font-family: var(--font-ui);
  font-size: 0.75rem;
  color: var(--color-muted);
  margin: 12px 0 0;
}
.s5-note {
  font-family: var(--font-ui);
  font-size: 0.875rem;
  line-height: 1.5;
  color: var(--color-text-dark);
  opacity: 0.82;
  margin: 8px 0 0;
}
.s5-row {
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
}
.s5-block {
  margin-top: 32px;
}
.s5-activities {
  margin-top: 44px;
  display: flex;
  flex-direction: column;
  gap: 40px;
}
.s5-field .s5-label {
  margin: 0 0 12px;
}
.s5-activity-input {
  display: block;
  width: 100%;
  box-sizing: border-box;
  resize: vertical;
  padding: 16px 18px;
  line-height: 1.55;
}
.s5-field .s5-note {
  margin-top: 12px;
}
.s5-draft-block {
  margin-top: 44px;
}
.s5-switch {
  display: flex;
  gap: 16px;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  min-height: 44px;
  text-align: left;
  background: transparent;
  border: 0;
  padding: 8px 0;
  cursor: pointer;
  color: var(--color-ink-strong);
  font-family: var(--font-ui);
}
.s5-switch[aria-disabled="true"] {
  cursor: default;
  opacity: 0.6;
}
.s5-switch:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 4px;
  border-radius: 8px;
}
.s5-switch-label {
  display: block;
  font-size: 1rem;
  font-weight: 500;
  color: var(--color-ink-strong);
}
.s5-switch-hint {
  display: block;
  font-size: 0.8125rem;
  color: var(--color-muted);
  margin-top: 2px;
}
.s5-track {
  flex-shrink: 0;
  width: 48px;
  height: 28px;
  border-radius: 999px;
  background: rgba(183, 110, 121, 0.2);
  border: 1px solid rgba(183, 110, 121, 0.25);
  box-sizing: border-box;
  position: relative;
  transition: background 200ms ease, border-color 200ms ease;
}
.s5-track[data-on="true"] {
  background: linear-gradient(135deg, #A85A64 0%, #8F4650 100%);
  border-color: transparent;
}
.s5-knob {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: #FFFFFF;
  box-shadow: 0 2px 6px rgba(143, 70, 80, 0.28);
  transition: transform 200ms ease;
}
.s5-track[data-on="true"] .s5-knob {
  transform: translateX(20px);
}
.s5-summary {
  margin: 0;
  padding: 24px;
  background: #FFFDFB;
  border: 1.5px solid rgba(183, 110, 121, 0.2);
  border-radius: 24px;
  box-shadow: 0 2px 10px rgba(168, 90, 100, 0.04);
  display: grid;
  grid-template-columns: auto 1fr;
  row-gap: 12px;
  column-gap: 24px;
  font-family: var(--font-ui);
  font-size: 0.875rem;
  line-height: 1.5;
}
@media (max-width: 480px) {
  .s5-summary {
    padding: 18px 16px;
    column-gap: 16px;
  }
}
.s5-summary dt {
  color: var(--color-muted);
  padding-bottom: 10px;
  border-bottom: 1px solid rgba(183, 110, 121, 0.12);
}
.s5-summary dd {
  margin: 0;
  color: var(--color-ink-strong);
  font-weight: 500;
  text-align: right;
  padding-bottom: 10px;
  border-bottom: 1px solid rgba(183, 110, 121, 0.12);
}
.s5-summary dt:last-of-type,
.s5-summary dd:last-of-type {
  border-bottom: 0;
  padding-bottom: 0;
}
.s5-link {
  padding: 16px 20px;
  border-radius: 16px;
  background: #FFFDFB;
  border: 1.5px dashed rgba(183, 110, 121, 0.35);
  font-family: var(--font-ui);
  font-size: 0.875rem;
  color: var(--color-ink-strong);
  word-break: break-all;
  user-select: all;
}
.s5-row .studio-ghost-btn,
.s5-block .studio-ghost-btn {
  height: 40px;
  padding: 0 16px;
  border-radius: 999px;
  background: var(--color-surface);
  border: 1px solid color-mix(in srgb, var(--color-accent) 28%, transparent);
  color: var(--color-ink-strong);
  font-family: var(--font-ui);
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: background 150ms ease, border-color 150ms ease;
}
@media (hover: hover) {
  .s5-row .studio-ghost-btn:hover:not(:disabled),
  .s5-block .studio-ghost-btn:hover:not(:disabled) {
    background: var(--color-fill);
    border-color: var(--color-accent);
  }
}
.s5-row .studio-ghost-btn:focus-visible,
.s5-block .studio-ghost-btn:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}
.s5-row .studio-ghost-btn:disabled,
.s5-block .studio-ghost-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
@media (prefers-reduced-motion: reduce) {
  .s5-paper,
  .s5-track,
  .s5-knob {
    transition: none;
  }
}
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
  const noticeText =
    ((en.studio as Record<string, unknown>).requiredNotice as string) ||
    "Fields marked * are required.";
  const { draft, dispatch, clearDraft } = useDraft();
  const tier = TIERS[draft.tierId];
  const isFreeFilm = OCCASIONS[draft.occasion].free;
  const theme = THEMES[draft.themeId];

  const [sealing, setSealing] = useState(false);
  const [progress, setProgress] = useState<string | null>(null);
  const [sealError, setSealError] = useState(false);
  const [sealErrorMessage, setSealErrorMessage] = useState<string | null>(null);
  const [uploadFailed, setUploadFailed] = useState(false);
  const [sealed, setSealed] = useState<SealedState | null>(null);
  const [paying, setPaying] = useState(false);
  const [payPhase, setPayPhase] = useState<PayPhase | null>(null);
  const [checkingStatus, setCheckingStatus] = useState(false);
  const [payError, setPayError] = useState(false);
  const [payUnconfirmed, setPayUnconfirmed] = useState(false);
  const [payMessage, setPayMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [helpError, setHelpError] = useState<"memory" | "failed" | null>(null);
  const [helpErrorMessage, setHelpErrorMessage] = useState<string | null>(null);

  const activeDraftRef = useRef<{ slug: string; editToken: string } | null>(null);
  const uploadedPhotosRef = useRef<Record<string, UploadedPhotoAsset>>({});
  const uploadedVoiceRef = useRef<UploadedVoiceAsset | null>(null);
  const generatingRef = useRef(false);
  const letterAbortRef = useRef<AbortController | null>(null);

  // Clear saved Studio form + pending draft state once a gift is paid and live
  // so revisiting /studio in the same browser always starts fresh.
  const finalizePaidGift = useCallback(() => {
    clearPendingGift();
    clearDraft();
    activeDraftRef.current = null;
    uploadedPhotosRef.current = {};
    uploadedVoiceRef.current = null;
  }, [clearDraft]);

  useEffect(() => {
    return () => {
      letterAbortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    const pending = loadPendingGift();
    if (!pending) return;

    activeDraftRef.current = { slug: pending.slug, editToken: pending.editToken };
    if (pending.editing) {
      // User returned to edit an unpaid draft; keep form visible while retaining draft credentials.
      return;
    }

    let cancelled = false;
    void Promise.resolve()
      .then(() => {
        if (cancelled) return null;
        setSealed({
          url: `${window.location.origin}/p/${pending.slug}`,
          live: false,
          warn: pending.warn,
          slug: pending.slug,
          editToken: pending.editToken,
        });
        setCheckingStatus(true);
        return checkPaymentStatus(pending.slug, pending.editToken);
      })
      .then((status) => {
        if (cancelled || !status) return;
        if (status.live) {
          finalizePaidGift();
          setSealed((prev) => (prev ? { ...prev, live: true } : prev));
          setPayError(false);
          setPayUnconfirmed(false);
          setPayMessage(null);
        } else if (status.status === "invalid") {
          clearPendingGift();
          activeDraftRef.current = null;
          setSealed(null);
          setPayUnconfirmed(false);
        } else if (status.status === "unconfirmed" || status.status === "error") {
          setPayUnconfirmed(true);
        } else {
          setPayUnconfirmed(false);
        }
        setCheckingStatus(false);
      });

    return () => {
      cancelled = true;
    };
  }, [finalizePaidGift]);

  const letterRef = useRef<HTMLTextAreaElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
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
    creatorPhone: draft.creatorPhone,
    creatorEmail: draft.creatorEmail,
  });

  async function generate() {
    if (!tier.ai || draftsLeft <= 0 || generating || generatingRef.current) return;
    if (!hasMemory) {
      setHelpError("memory");
      setHelpErrorMessage(null);
      return;
    }
    generatingRef.current = true;
    setGenerating(true);
    setHelpError(null);
    setHelpErrorMessage(null);
    const controller = new AbortController();
    letterAbortRef.current = controller;
    try {
      const res = await fetch("/api/letter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          recipientName: draft.recipientName,
          relationship: draft.relationship,
          tone: draft.tone,
          occasion: draft.occasion,
          memory1: draft.memory1,
          memory2: draft.memory2,
          memory3: draft.memory3,
          variant: draft.aiRegenerationsUsed,
        }),
      });
      if (!res.ok) {
        const errData = (await res.json().catch(() => null)) as {
          error?: string;
          code?: string;
        } | null;
        if (errData?.code === "AI_SAFETY_BLOCKED" && errData.error) {
          setHelpErrorMessage(errData.error);
        }
        throw new Error("letter failed");
      }
      const data = (await res.json()) as { letter?: string };
      if (!data.letter) throw new Error("empty letter");
      dispatch({ type: "SET_LETTER", text: data.letter.slice(0, LETTER_MAX_CHARS) });
      dispatch({ type: "INCREMENT_AI_REGEN" }); // only a real draft uses up one of the three
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        return;
      }
      setHelpError("failed");
    } finally {
      letterAbortRef.current = null;
      generatingRef.current = false;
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
    const step1Errors = validateStep1({
      recipientName: draft.recipientName,
      relationship: draft.relationship,
      birthdayDate: draft.birthdayDate,
      anniversaryDate: draft.anniversaryDate,
      occasion: draft.occasion,
      tone: draft.tone,
    });
    const firstStep1Error =
      step1Errors.recipientName ||
      step1Errors.relationship ||
      step1Errors.birthdayDate ||
      step1Errors.anniversaryDate ||
      step1Errors.tone;
    if (firstStep1Error) {
      setSealError(true);
      setSealErrorMessage(firstStep1Error);
      return;
    }

    const step2Errors = validateStep2({
      memory1: draft.memory1,
      memory2: draft.memory2,
    });
    const firstStep2Error = step2Errors.memory1 || step2Errors.memory2;
    if (firstStep2Error) {
      setSealError(true);
      setSealErrorMessage(firstStep2Error);
      return;
    }

    const photosErr = validatePhotos(draft.photos);
    if (photosErr) {
      setSealError(true);
      setSealErrorMessage(photosErr);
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
    if (errors.creatorPhone) {
      phoneRef.current?.focus();
      return;
    }
    if (errors.creatorEmail) {
      emailRef.current?.focus();
      return;
    }
    if (sealing) return;
    setSealing(true);
    setSealError(false);
    setSealErrorMessage(null);
    setUploadFailed(false);
    setPayError(false);
    setPayUnconfirmed(false);
    setPayMessage(null);
    setProgress(null);

    // If the plan was switched after choosing, never send what the plan does not include
    const themeId =
      tier.themes === 1 && theme.minTier === "premium" ? "warm-letters" : draft.themeId;

    const payload = {
      tier: draft.tierId,
      recipientName: draft.recipientName,
      relationship: draft.relationship,
      birthdayDate: OCCASIONS[draft.occasion].hasBirthdayDate
        ? draft.birthdayDate || null
        : null,
      anniversaryDate:
        OCCASIONS[draft.occasion].dateField === "anniversary"
          ? draft.anniversaryDate || null
          : null,
      occasion: draft.occasion,
      tone: draft.tone,
      memory1: draft.memory1,
      memory2: draft.memory2,
      memory3: draft.memory3,
      theme: themeId,
      letter: draft.letter,
      aiRegenerationsUsed: draft.aiRegenerationsUsed,
      scheduledDate:
        tier.scheduled && OCCASIONS[draft.occasion].hasBirthdayDate
          ? draft.scheduledDate
          : null,
      showNameInPreview: draft.showNameInPreview,
      creatorPhone: draft.creatorPhone.trim(),
      creatorEmail: draft.creatorEmail.trim(),
      secretMessage: draft.secretMessage.trim(),
      promiseOptions: draft.promiseOptions,
    };

    try {
      let existingDraft = activeDraftRef.current ?? loadPendingGift();
      let slug: string;
      let editToken: string;
      let live = false;
      let usedExistingDraft = false;

      if (existingDraft) {
        const patchRes = await fetch(`/api/gifts/${encodeURIComponent(existingDraft.slug)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ editToken: existingDraft.editToken, ...payload }),
        });

        if (patchRes.status === 409) {
          // Existing draft was already sealed/paid — never charge or duplicate it.
          const status = await checkPaymentStatus(existingDraft.slug, existingDraft.editToken);
          if (status.live) {
            finalizePaidGift();
            setSealed({
              url: `${window.location.origin}/p/${existingDraft.slug}`,
              live: true,
              warn: false,
              slug: existingDraft.slug,
              editToken: existingDraft.editToken,
            });
            return;
          }
          const errData = (await patchRes.json().catch(() => null)) as { error?: string } | null;
          setSealErrorMessage(errData?.error || t.sealError);
          setSealError(true);
          return;
        }

        if (patchRes.status === 403 || patchRes.status === 404) {
          // Stored draft is gone or unauthorized; clear stale local credentials and create fresh.
          clearPendingGift();
          activeDraftRef.current = null;
          uploadedPhotosRef.current = {};
          uploadedVoiceRef.current = null;
          existingDraft = null;
        } else if (!patchRes.ok) {
          const errData = (await patchRes.json().catch(() => null)) as { error?: string } | null;
          setSealErrorMessage(errData?.error || t.sealError);
          setSealError(true);
          return;
        } else {
          slug = existingDraft.slug;
          editToken = existingDraft.editToken;
          usedExistingDraft = true;
        }
      }

      if (!usedExistingDraft) {
        const res = await fetch("/api/gifts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const errData = (await res.json().catch(() => null)) as { error?: string } | null;
          setSealErrorMessage(errData?.error || t.sealError);
          setSealError(true);
          return;
        }
        const data = (await res.json()) as { slug: string; live: boolean; editToken: string };
        slug = data.slug;
        editToken = data.editToken;
        live = data.live;
        activeDraftRef.current = { slug, editToken };
        if (!live) {
          savePendingGift({ slug, editToken, warn: false, editing: true });
        }
      }

      // Upload and verify all required media BEFORE opening Razorpay Checkout.
      const uploadResult = await uploadGiftMedia({
        slug: slug!,
        editToken: editToken!,
        photos: draft.photos.slice(0, tier.photos),
        voice: tier.voice ? draft.voiceNote : null,
        existingPhotosById: uploadedPhotosRef.current,
        existingVoice: uploadedVoiceRef.current,
        sync: usedExistingDraft,
        onProgress: (done, total) =>
          setProgress(
            t.uploadingMedia
              .replace("{current}", String(Math.min(done + 1, total)))
              .replace("{total}", String(total))
          ),
      });
      uploadedPhotosRef.current = uploadResult.uploadedPhotosById;
      uploadedVoiceRef.current = uploadResult.uploadedVoice;

      const mediaIncomplete =
        uploadResult.failedPhotos > 0 ||
        uploadResult.voiceFailed ||
        uploadResult.serverSaveFailed ||
        uploadResult.totalPhotos < 1;

      if (mediaIncomplete) {
        setUploadFailed(true);
        setSealError(true);
        setSealErrorMessage(t.uploadFailed);
        return;
      }

      // Free occasion (Valentine): seal directly, no payment step at all.
      if (!live && isFreeFilm) {
        setProgress("Sealing your free film…");
        const sealRes = await fetch(
          `/api/gifts/${encodeURIComponent(slug!)}/seal`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ editToken: editToken! }),
          }
        );
        if (sealRes.ok) {
          live = true;
          finalizePaidGift();
        } else {
          const errData = (await sealRes.json().catch(() => null)) as { error?: string } | null;
          setSealErrorMessage(errData?.error || t.sealError);
          setSealError(true);
          return;
        }
      } else if (!live) {
        // Not live yet means payment is still due (the dev flag skips this step)
        savePendingGift({ slug: slug!, editToken: editToken!, warn: false, editing: false });
        setProgress(t.openingPayment);
        const clientPrefill = {
          contact: normalizeCreatorPhone(draft.creatorPhone) ?? draft.creatorPhone.trim(),
          email: draft.creatorEmail.trim() || undefined,
        };
        const outcome = await payForGift(slug!, editToken!, {
          prefill: clientPrefill,
          onPhase: (phase) => {
            setProgress(
              phase === "checking"
                ? t.payChecking
                : phase === "confirming"
                  ? t.payConfirming
                  : t.openingPayment
            );
          },
        });
        if (outcome.status === "paid") {
          live = true;
          finalizePaidGift();
        } else if (outcome.status === "unconfirmed") {
          setPayUnconfirmed(true);
          setPayMessage(outcome.message ?? null);
        } else if (outcome.status === "error") {
          setPayError(true);
          setPayMessage(outcome.message ?? null);
        }
      } else {
        finalizePaidGift();
      }

      setSealed({
        url: `${window.location.origin}/p/${slug!}`,
        live,
        warn: false,
        slug: slug!,
        editToken: editToken!,
      });
    } catch {
      setSealError(true);
    } finally {
      setSealing(false);
      setProgress(null);
    }
  }

  async function payNow() {
    if (!sealed || paying || checkingStatus) return;
    if (isFreeFilm) {
      // Free film left unsealed by an earlier failure: seal, never pay.
      setPaying(true);
      try {
        const sealRes = await fetch(
          `/api/gifts/${encodeURIComponent(sealed.slug)}/seal`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ editToken: sealed.editToken }),
          }
        );
        if (sealRes.ok) {
          finalizePaidGift();
          setSealed({ ...sealed, live: true });
        } else {
          setPayError(true);
        }
      } catch {
        setPayError(true);
      }
      setPaying(false);
      return;
    }
    setPaying(true);
    setPayPhase("opening");
    setPayError(false);
    setPayUnconfirmed(false);
    setPayMessage(null);
    const clientPrefill = {
      contact: normalizeCreatorPhone(draft.creatorPhone) ?? draft.creatorPhone.trim(),
      email: draft.creatorEmail.trim() || undefined,
    };
    const outcome = await payForGift(sealed.slug, sealed.editToken, {
      prefill: clientPrefill,
      onPhase: setPayPhase,
    });
    if (outcome.status === "paid") {
      finalizePaidGift();
      setSealed({ ...sealed, live: true });
    } else if (outcome.status === "unconfirmed") {
      setPayUnconfirmed(true);
      setPayMessage(outcome.message ?? null);
    } else if (outcome.status === "error") {
      setPayError(true);
      setPayMessage(outcome.message ?? null);
    }
    setPayPhase(null);
    setPaying(false);
  }

  async function checkStatusNow() {
    if (!sealed || checkingStatus || paying) return;
    setCheckingStatus(true);
    setPayError(false);
    setPayMessage(null);
    const status = await recoverPaymentStatus(sealed.slug, sealed.editToken);
    if (status.live) {
      finalizePaidGift();
      setSealed({ ...sealed, live: true });
      setPayUnconfirmed(false);
    } else if (status.status === "invalid") {
      clearPendingGift();
      activeDraftRef.current = null;
      setSealed(null);
      setPayUnconfirmed(false);
    } else if (status.status === "failed" || status.status === "unpaid") {
      setPayUnconfirmed(false);
    } else {
      setPayUnconfirmed(true);
    }
    setCheckingStatus(false);
  }

  const [replies, setReplies] = useState<Array<{
    id: string;
    emoji: string | null;
    message: string | null;
    voiceUrl: string | null;
  }> | null>(null);
  const [repliesLoading, setRepliesLoading] = useState(false);

  async function loadReplies() {
    if (!sealed) return;
    setRepliesLoading(true);
    try {
      const res = await fetch(`/api/gifts/${encodeURIComponent(sealed.slug)}/reply`, {
        headers: { "x-edit-token": sealed.editToken },
      });
      const data = (await res.json().catch(() => null)) as {
        replies?: Array<{ id: string; emoji: string | null; message: string | null; voiceUrl: string | null }>;
      } | null;
      setReplies(data?.replies ?? []);
    } catch {
      setReplies([]);
    } finally {
      setRepliesLoading(false);
    }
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
        <div className="step-body">
          <h2 id="step5-sealed" className="step-heading">
            {sealed.live ? t.sealedLiveTitle : t.sealedTitle}
          </h2>
          <p className="s5-note" style={{ marginTop: 0, opacity: 0.82 }}>
            {sealed.live ? t.liveNote : isFreeFilm ? "Your free film is almost ready — seal it to open the link." : t.pendingNote}
          </p>
          {sealed.warn && (
            <p role="alert" className="s5-note" style={{ opacity: 0.82 }}>
              {t.mediaWarning}
            </p>
          )}
          {payUnconfirmed && !sealed.live && (
            <p role="alert" className="step-error">
              {payMessage || t.payUnconfirmed}
            </p>
          )}
          {payError && !payUnconfirmed && !sealed.live && (
            <p role="alert" className="step-error">
              {payMessage || t.payError}
            </p>
          )}

          {!sealed.live && (
            <div className="s5-block">
              {checkingStatus ? (
                <button
                  type="button"
                  className="studio-primary-btn"
                  disabled
                  style={{ width: "100%" }}
                >
                  {t.payChecking}
                </button>
              ) : payUnconfirmed ? (
                <button
                  type="button"
                  className="studio-primary-btn"
                  onClick={checkStatusNow}
                  disabled={paying}
                  style={{ width: "100%" }}
                >
                  {t.checkPaymentStatus}
                </button>
              ) : (
                <button
                  type="button"
                  className="studio-primary-btn"
                  onClick={payNow}
                  disabled={paying}
                  style={{ width: "100%" }}
                >
                  {paying
                    ? payPhase === "checking"
                      ? t.payChecking
                      : payPhase === "confirming"
                        ? t.payConfirming
                        : t.openingPayment
                    : isFreeFilm
                      ? "Seal my free film"
                      : t.payNow.replace("{amount}", String(tier.price))}
                </button>
              )}
            </div>
          )}

          <div className="s5-block">
            <p className="s5-label">{t.linkLabel}</p>
            <div className="s5-link">{sealed.url}</div>
            <div className="s5-row" style={{ marginTop: "16px" }}>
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
              <p className="s5-label">Replies from the recipient</p>
              <button
                type="button"
                className="studio-ghost-btn"
                onClick={loadReplies}
                disabled={repliesLoading}
              >
                {repliesLoading ? "Loading…" : "View replies"}
              </button>
              {replies !== null && replies.length === 0 && (
                <p className="s5-note">No replies yet.</p>
              )}
              {replies?.map((r) => (
                <div key={r.id} className="s5-note" style={{ marginTop: "10px" }}>
                  {r.emoji ? <span style={{ fontSize: "1.2rem" }}>{r.emoji} </span> : null}
                  {r.message}
                  {r.voiceUrl ? (
                    // eslint-disable-next-line jsx-a11y/media-has-caption
                    <audio src={r.voiceUrl} controls style={{ display: "block", marginTop: "6px", height: "36px" }} />
                  ) : null}
                </div>
              ))}
            </div>
          )}
          {!sealed.live && !checkingStatus && !payUnconfirmed && (
            <div className="s5-block">
              <button
                type="button"
                className="studio-ghost-btn"
                onClick={() => {
                  activeDraftRef.current = { slug: sealed.slug, editToken: sealed.editToken };
                  savePendingGift({
                    slug: sealed.slug,
                    editToken: sealed.editToken,
                    warn: false,
                    editing: true,
                  });
                  setSealed(null);
                }}
              >
                {t.editGift}
              </button>
            </div>
          )}
        </div>
      </section>
    );
  }

  const voiceText = draft.voiceNote ? t.voiceAdded : tier.voice ? t.voiceNone : t.voiceNotInPlan;

  return (
    <section aria-labelledby="step5-heading" className="step-section">
      <style>{CSS}</style>
      <div className="step-body">
        <h2 id="step5-heading" className="step-heading">
          {s.title}
        </h2>
        <p className="step-sub">{noticeText}</p>

        {/* Letter */}
        <FieldLabel htmlFor="s5-letter" label={t.letterLabel} required={true} className="s5-label" />
        <div className="s5-paper">
          <textarea
            ref={letterRef}
            id="s5-letter"
            className="s5-text"
            value={draft.letter}
            maxLength={LETTER_MAX_CHARS}
            placeholder={
              (en.studio as unknown as { occasionPrompts: Record<string, Record<string, string>> })
                .occasionPrompts[draft.occasion]?.letterPlaceholder || t.letterPlaceholder
            }
            onChange={(e) => dispatch({ type: "SET_LETTER", text: e.target.value })}
            aria-required="true"
            aria-invalid={touched && !!errors.letter ? "true" : undefined}
            aria-describedby={touched && errors.letter ? "s5-letter-error" : undefined}
          />
          <p className="s5-count">{t.charsLeft.replace("{count}", String(charsLeft))}</p>
        </div>
        {touched && errors.letter && (
          <p id="s5-letter-error" role="alert" className="step-error">
            {errors.letter}
          </p>
        )}

        {/* Film activities (optional) */}
        <div className="s5-activities">
          <div className="s5-field">
            <FieldLabel htmlFor="s5-secret" label="Scratch secret message" className="s5-label" />
            <textarea
              id="s5-secret"
              className="studio-input s5-activity-input"
              rows={3}
              maxLength={240}
              value={draft.secretMessage}
              placeholder="This opens with a scratch card before your letter. Leave it blank and a sweet default message will be used."
              onChange={(e) => dispatch({ type: "SET_SECRET_MESSAGE", text: e.target.value })}
            />
          </div>
          <div className="s5-field">
            <FieldLabel htmlFor="s5-promises" label="Promise wheel options" className="s5-label" />
            <textarea
              id="s5-promises"
              className="studio-input s5-activity-input"
              rows={4}
              value={draft.promiseOptions}
              placeholder={"A long hug\nTea, on me\nA movie night together"}
              onChange={(e) => dispatch({ type: "SET_PROMISE_OPTIONS", text: e.target.value })}
            />
            <p className="s5-note">One promise per line, up to 6. Leave it blank to use ready-made promises.</p>
          </div>
        </div>

        {/* Help me find the words */}
        <div className="s5-block s5-draft-block">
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
                <p role="alert" className="step-error">
                  {t.helpNeedMemory}
                </p>
              )}
              {helpError === "failed" && (
                <div role="alert" className="s5-row" style={{ marginTop: "8px" }}>
                  <p className="step-error" style={{ margin: 0 }}>
                    {helpErrorMessage ?? t.helpError}
                  </p>
                  <button
                    type="button"
                    className="studio-ghost-btn"
                    onClick={generate}
                    disabled={draftsLeft <= 0 || generating}
                  >
                    {t.helpRetry}
                  </button>
                </div>
              )}
            </>
          ) : (
            <>
              <p className="s5-note" style={{ marginTop: 0, opacity: 0.82 }}>
                <strong>{t.helpLocked}.</strong> {t.helpLockedHint}
              </p>
              <div style={{ marginTop: "12px" }}>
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

        {/* Scheduled delivery — birthday occasion only */}
        {OCCASIONS[draft.occasion].hasBirthdayDate && (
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
              <span className="s5-switch-label">{t.scheduleLabel}</span>
              <span className="s5-switch-hint">
                {tier.scheduled ? t.scheduleHint : t.scheduleLocked}
              </span>
            </span>
            <span className="s5-track" data-on={scheduleOn} aria-hidden="true">
              <span className="s5-knob" />
            </span>
          </button>

          {tier.scheduled && scheduleOn && (
            <div style={{ marginTop: "12px" }}>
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
                  className="step-error"
                >
                  {errors.scheduledDate}
                </p>
              )}
            </div>
          )}

          {!tier.scheduled && (
            <div style={{ marginTop: "12px" }}>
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

        )}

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
              <span className="s5-switch-label">{t.previewNameLabel}</span>
              <span className="s5-switch-hint">
                {t.previewNameHint}
              </span>
            </span>
            <span className="s5-track" data-on={draft.showNameInPreview} aria-hidden="true">
              <span className="s5-knob" />
            </span>
          </button>
        </div>

        {/* Creator Contact Details (prefills Razorpay + gift link recovery) */}
        <div className="s5-block">
          <p className="s5-label" style={{ marginBottom: "12px" }}>
            {t.contactSectionLabel}
          </p>

          <FieldLabel
            htmlFor="s5-phone"
            label={t.phoneLabel}
            required={true}
            className="s5-label"
          />
          <input
            ref={phoneRef}
            id="s5-phone"
            name="creatorPhone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            className="studio-input"
            value={draft.creatorPhone}
            placeholder={t.phonePlaceholder}
            onChange={(e) => dispatch({ type: "SET_CREATOR_PHONE", phone: e.target.value })}
            aria-required="true"
            aria-invalid={touched && !!errors.creatorPhone ? "true" : undefined}
            aria-describedby={touched && errors.creatorPhone ? "s5-phone-error" : undefined}
          />
          {touched && errors.creatorPhone && (
            <p id="s5-phone-error" role="alert" className="step-error">
              {errors.creatorPhone}
            </p>
          )}

          <div style={{ marginTop: "16px" }}>
            <FieldLabel
              htmlFor="s5-email"
              label={t.emailLabel}
              required={true}
              className="s5-label"
            />
            <input
              ref={emailRef}
              id="s5-email"
              name="creatorEmail"
              type="email"
              inputMode="email"
              autoComplete="email"
              spellCheck={false}
              className="studio-input"
              value={draft.creatorEmail}
              placeholder={t.emailPlaceholder}
              onChange={(e) => dispatch({ type: "SET_CREATOR_EMAIL", email: e.target.value })}
              aria-required="true"
              aria-invalid={touched && !!errors.creatorEmail ? "true" : undefined}
              aria-describedby={touched && errors.creatorEmail ? "s5-email-error" : undefined}
            />
            {touched && errors.creatorEmail ? (
              <p id="s5-email-error" role="alert" className="step-error">
                {errors.creatorEmail}
              </p>
            ) : (
              <p className="s5-note" style={{ marginTop: "6px" }}>
                {t.emailHint}
              </p>
            )}
          </div>
        </div>

        {/* Summary */}
        <div className="s5-block">
          <p className="s5-label">{t.summaryTitle}</p>
          <dl className="s5-summary">
            <dt>{t.summaryFor}</dt>
            <dd>{draft.recipientName.trim() || "—"}</dd>
            <dt>Occasion</dt>
            <dd>{OCCASIONS[draft.occasion].label}</dd>
            <dt>{t.summaryPlan}</dt>
            <dd>
              {isFreeFilm ? (
                <span>Valentine film · Free</span>
              ) : (
                <>
              <span>{t.summaryPlanOffer || OFFER_LABEL} · ₹{OFFER_PRICE}</span>{" "}
              <span
                style={{
                  textDecoration: "line-through",
                  opacity: 0.45,
                  fontSize: "11px",
                  marginLeft: "4px",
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
                </>
              )}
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
          <p role="status" className="s5-note" style={{ marginTop: "24px", opacity: 0.82 }}>
            {t.needName}
          </p>
        )}
        {sealError && (
          <p role="alert" className="step-error" style={{ marginTop: "24px" }}>
            {sealErrorMessage || t.sealError}
          </p>
        )}
      </div>

      <div className="step-actions">
        <button id="step5-back" type="button" onClick={onBack} className="studio-ghost-btn" aria-label="Back to step 4">
          Back
        </button>
        <button
          id="step5-seal"
          type="button"
          onClick={seal}
          disabled={sealing}
          className="studio-primary-btn"
        >
          {sealing ? (progress ?? t.sealing) : uploadFailed ? t.retryUpload : t.sealButton}
        </button>
      </div>
    </section>
  );
}
