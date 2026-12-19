"use client";

import { useEffect, useState, useId, useRef } from "react";
import type { ReviewsSummary } from "@/lib/reviews";

const REVIEWS_CSS = `
.rev-section {
  background: var(--color-bg);
  padding-top: var(--space-20);
  padding-bottom: var(--space-24);
  position: relative;
  scroll-margin-top: 72px;
}

.rev-container {
  max-width: 1120px;
  margin: 0 auto;
  padding: 0 24px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

/* ── Overline kicker with dash ── */
.rev-overline-row {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.rev-dash {
  display: inline-block;
  width: 28px;
  height: 2px;
  background: var(--color-accent-strong);
  border-radius: 1px;
  flex-shrink: 0;
}

.rev-overline {
  font-family: var(--font-ui);
  font-size: 0.8125rem;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--color-accent-strong);
  margin: 0;
}

/* ── Main heading ── */
.rev-heading {
  font-family: var(--font-heading);
  font-size: clamp(2.25rem, 4vw, 3.25rem);
  font-weight: 500;
  color: var(--color-ink-strong);
  line-height: 1.15;
  margin: 0 0 24px 0;
  letter-spacing: -0.02em;
  text-wrap: balance;
}

/* ── Metric Score row ── */
.rev-metrics-row {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 12px;
}

.rev-stars-wrap {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.rev-score-text {
  font-family: var(--font-heading);
  font-size: clamp(1.75rem, 2.5vw, 2.25rem);
  font-weight: 700;
  color: var(--color-ink-strong);
  line-height: 1;
}

.rev-count-text {
  font-family: var(--font-ui);
  font-size: 1rem;
  color: var(--color-muted);
  font-weight: 400;
  margin-left: 2px;
}

.rev-caption {
  font-family: var(--font-ui);
  font-size: 0.9375rem;
  color: var(--color-muted);
  margin: 0 0 32px 0;
}

/* ── CTA Button ── */
.rev-cta-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 22px;
  border-radius: 999px;
  font-family: var(--font-ui);
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--color-ink-strong);
  background: rgba(255, 253, 251, 0.9);
  border: 1px solid rgba(183, 110, 121, 0.3);
  box-shadow: 0 4px 16px -2px rgba(168, 90, 100, 0.08);
  cursor: pointer;
  transition:
    background-color 180ms var(--ease-default),
    border-color 180ms var(--ease-default),
    color 180ms var(--ease-default),
    transform 180ms var(--ease-default),
    box-shadow 180ms var(--ease-default);
  margin-bottom: 48px;
}

@media (hover: hover) {
  .rev-cta-btn:hover {
    background: #FFF3EC;
    border-color: var(--color-accent);
    color: var(--color-accent-strong);
    transform: translateY(-1px);
    box-shadow: 0 6px 20px -2px rgba(168, 90, 100, 0.14);
  }
}

/* ── Testimonial Grid ── */
.rev-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 20px;
  width: 100%;
  text-align: left;
}

@media (min-width: 640px) {
  .rev-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1024px) {
  .rev-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

.rev-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 16px;
  padding: 24px;
  box-shadow: var(--shadow-card);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 16px;
  transition: transform 200ms var(--ease-default), box-shadow 200ms var(--ease-default), border-color 200ms var(--ease-default);
}

@media (hover: hover) {
  .rev-card:hover {
    transform: translateY(-2px);
    box-shadow: var(--shadow-soft);
    border-color: color-mix(in srgb, var(--color-accent) 42%, var(--color-border));
  }
}

.rev-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.rev-card-stars {
  display: inline-flex;
  gap: 2px;
}

.rev-badge-verified {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 8px;
  background: rgba(80, 150, 90, 0.1);
  color: #2F6F3A;
  border-radius: 999px;
  font-family: var(--font-ui);
  font-size: 0.725rem;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.rev-card-comment {
  font-family: var(--font-ui);
  font-size: 0.9375rem;
  line-height: 1.55;
  color: var(--color-ink-strong);
  margin: 0;
  white-space: pre-line;
}

.rev-card-author {
  font-family: var(--font-ui);
  font-size: 0.8125rem;
  color: var(--color-muted);
  display: flex;
  align-items: center;
  gap: 6px;
  border-top: 1px dashed rgba(183, 110, 121, 0.2);
  padding-top: 12px;
  margin-top: auto;
}

.rev-card-author strong {
  color: var(--color-ink-strong);
  font-weight: 600;
}

/* ── Modal overlay ── */
.rev-modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(43, 36, 32, 0.45);
  backdrop-filter: blur(6px);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  box-sizing: border-box;
  animation: revFadeIn 180ms ease-out;
}

.rev-modal {
  background: #FFFDFB;
  border: 1px solid rgba(183, 110, 121, 0.25);
  border-radius: 20px;
  width: 100%;
  max-width: 480px;
  padding: 32px;
  box-shadow: 0 24px 64px -12px rgba(43, 36, 32, 0.25);
  position: relative;
  box-sizing: border-box;
  overscroll-behavior: contain;
  animation: revSlideUp 220ms ease-out;
}

@keyframes revFadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes revSlideUp {
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: translateY(0); }
}

.rev-modal-backdrop.closing {
  animation: revFadeOut 180ms ease-in forwards;
}

.rev-modal.closing {
  animation: revSlideDown 180ms ease-in forwards;
}

@keyframes revFadeOut {
  from { opacity: 1; }
  to { opacity: 0; }
}

@keyframes revSlideDown {
  from { opacity: 1; transform: translateY(0); }
  to { opacity: 0; transform: translateY(16px); }
}

.rev-success-view {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 24px 8px 16px 8px;
  animation: revFadeIn 200ms ease-out;
}

.rev-success-icon-wrap {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: rgba(80, 150, 90, 0.12);
  border: 1px solid rgba(80, 150, 90, 0.3);
  color: #265930;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 16px;
}

.rev-success-title {
  font-family: var(--font-heading);
  font-size: 1.5rem;
  color: var(--color-ink-strong);
  margin: 0 0 8px 0;
  font-weight: 600;
}

.rev-success-sub {
  font-family: var(--font-ui);
  font-size: 0.9375rem;
  color: var(--color-muted);
  margin: 0;
  line-height: 1.5;
}

.rev-modal-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
}

.rev-modal-title {
  font-family: var(--font-heading);
  font-size: 1.5rem;
  color: var(--color-ink-strong);
  margin: 0 0 6px 0;
}

.rev-modal-sub {
  font-family: var(--font-ui);
  font-size: 0.875rem;
  color: var(--color-muted);
  margin: 0;
}

.rev-modal-close {
  background: transparent;
  border: none;
  font-size: 1.5rem;
  line-height: 1;
  color: var(--color-muted);
  cursor: pointer;
  padding: 4px;
  border-radius: 6px;
}

.rev-modal-close:hover {
  color: var(--color-ink-strong);
}

.rev-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
  text-align: left;
}

.rev-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.rev-label {
  font-family: var(--font-ui);
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--color-ink-strong);
}

.rev-input,
.rev-textarea,
.rev-select {
  width: 100%;
  padding: 10px 14px;
  border: 1px solid rgba(183, 110, 121, 0.28);
  border-radius: 10px;
  font-family: var(--font-ui);
  font-size: 0.9375rem;
  color: var(--color-ink-strong);
  background: #FFFFFF;
  box-sizing: border-box;
  transition: border-color 150ms ease, box-shadow 150ms ease;
}

.rev-input:focus-visible,
.rev-textarea:focus-visible,
.rev-select:focus-visible {
  outline: 2px solid transparent;
  border-color: var(--color-accent);
  box-shadow: 0 0 0 3px rgba(183, 110, 121, 0.2);
}

.rev-star-picker {
  display: inline-flex;
  gap: 8px;
  margin: 4px 0 8px 0;
}

.rev-star-btn {
  background: transparent;
  border: none;
  padding: 4px;
  cursor: pointer;
  border-radius: 4px;
  transition: transform 120ms ease;
}

.rev-star-btn:hover {
  transform: scale(1.18);
}

.rev-submit-btn {
  padding: 12px 20px;
  background: var(--color-accent-strong);
  color: #FFFFFF;
  border: none;
  border-radius: 999px;
  font-family: var(--font-ui);
  font-size: 0.9375rem;
  font-weight: 600;
  cursor: pointer;
  transition:
    opacity 180ms var(--ease-default),
    transform 180ms var(--ease-default),
    box-shadow 180ms var(--ease-default);
  margin-top: 8px;
}

.rev-submit-btn:hover:not(:disabled) {
  opacity: 0.94;
  transform: translateY(-1px);
  box-shadow: 0 6px 18px -2px rgba(168, 90, 100, 0.25);
}

.rev-submit-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.rev-success-msg {
  background: rgba(80, 150, 90, 0.12);
  border: 1px solid rgba(80, 150, 90, 0.25);
  color: #265930;
  padding: 14px;
  border-radius: 10px;
  font-family: var(--font-ui);
  font-size: 0.875rem;
  line-height: 1.45;
}

.rev-error-msg {
  background: rgba(220, 60, 60, 0.08);
  border: 1px solid rgba(220, 60, 60, 0.25);
  color: #9C2020;
  padding: 10px 14px;
  border-radius: 10px;
  font-family: var(--font-ui);
  font-size: 0.8125rem;
}
`;

/** Render a single SVG star with fractional gold fill */
function StarGlyph({ fillRatio = 1, size = 26 }: { fillRatio?: number; size?: number }) {
  const gradientId = useId();
  const clamped = Math.max(0, Math.min(1, fillRatio));
  const percent = Math.round(clamped * 100);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset={`${percent}%`} stopColor="#E5A83B" />
          <stop offset={`${percent}%`} stopColor="rgba(229, 168, 59, 0.25)" />
        </linearGradient>
      </defs>
      <path
        d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
        fill={`url(#${gradientId})`}
        stroke="#E5A83B"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ReviewsSection() {
  const [data, setData] = useState<ReviewsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const autoCloseTimerRef = useRef<NodeJS.Timeout | null>(null);
  const closeAnimTimerRef = useRef<NodeJS.Timeout | null>(null);
  // Stable ref to always call the latest closeModal without stale closure issues
  const closeModalRef = useRef<(immediate?: boolean) => void>(() => {});

  // Form states
  const [formRating, setFormRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [authorName, setAuthorName] = useState("");
  const [role, setRole] = useState("Recipient");
  const [comment, setComment] = useState("");
  const [giftSlug, setGiftSlug] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const closeModal = (immediate = false) => {
    if (autoCloseTimerRef.current) {
      clearTimeout(autoCloseTimerRef.current);
      autoCloseTimerRef.current = null;
    }
    if (immediate) {
      if (closeAnimTimerRef.current) {
        clearTimeout(closeAnimTimerRef.current);
        closeAnimTimerRef.current = null;
      }
      setIsClosing(false);
      setModalOpen(false);
      setStatusMessage(null);
      return;
    }

    setIsClosing(true);
    closeAnimTimerRef.current = setTimeout(() => {
      setIsClosing(false);
      setModalOpen(false);
      setStatusMessage(null);
    }, 180);
  };
  // Keep ref up to date so the auto-close timer always calls the latest version
  useEffect(() => {
    closeModalRef.current = closeModal;
  });

  const openModal = () => {
    if (autoCloseTimerRef.current) {
      clearTimeout(autoCloseTimerRef.current);
      autoCloseTimerRef.current = null;
    }
    if (closeAnimTimerRef.current) {
      clearTimeout(closeAnimTimerRef.current);
      closeAnimTimerRef.current = null;
    }
    setIsClosing(false);
    setStatusMessage(null);
    setModalOpen(true);
  };

  useEffect(() => {
    return () => {
      if (autoCloseTimerRef.current) clearTimeout(autoCloseTimerRef.current);
      if (closeAnimTimerRef.current) clearTimeout(closeAnimTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeModal();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalOpen]);

  useEffect(() => {
    let active = true;
    fetch("/api/reviews?limit=6")
      .then((res) => (res.ok ? res.json() : null))
      .then((json: ReviewsSummary | null) => {
        if (active && json) {
          setData(json);
        }
      })
      .catch((err) => console.error("Error loading reviews:", err))
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [refreshTrigger]);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating: formRating,
          authorName,
          role,
          comment,
          giftSlug: giftSlug || undefined,
        }),
      });

      const result = await res.json();
      if (!res.ok) {
        setStatusMessage({ type: "error", text: result.error || "Submission failed. Please check inputs." });
      } else {
        setStatusMessage({
          type: "success",
          text: "Thank you! Your rating has been published and is now live.",
        });
        setComment("");
        setAuthorName("");
        setGiftSlug("");
        setRefreshTrigger((prev) => prev + 1);

        // Automatically close the modal after a brief success confirmation
        if (autoCloseTimerRef.current) clearTimeout(autoCloseTimerRef.current);
        autoCloseTimerRef.current = setTimeout(() => {
          closeModalRef.current();
        }, 1000);
      }
    } catch {
      setStatusMessage({ type: "error", text: "Network error. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  const avg = data?.averageRating ?? null;
  const count = data?.totalRatings ?? 0;
  const reviews = data?.reviews ?? [];

  return (
    <section aria-labelledby="reviews-heading" className="rev-section">
      <style>{REVIEWS_CSS}</style>

      <div className="rev-container">
        {/* Kicker with accent dash matching design */}
        <div className="rev-overline-row">
          <span className="rev-dash" aria-hidden="true" />
          <p className="rev-overline">FROM PEOPLE WHO OPENED ONE</p>
        </div>

        {/* Heading */}
        <h2 id="reviews-heading" className="rev-heading">
          Ratings left inside the letters.
        </h2>

        {/* Score & Stars metric row */}
        <div className="rev-metrics-row" role="region" aria-label="Review rating summary">
          {/* 5 Stars */}
          <div className="rev-stars-wrap">
            {[1, 2, 3, 4, 5].map((starIdx) => {
              let fillRatio = 0;
              if (avg !== null) {
                if (avg >= starIdx) fillRatio = 1;
                else if (avg > starIdx - 1) fillRatio = avg - (starIdx - 1);
              }
              return <StarGlyph key={starIdx} fillRatio={fillRatio} size={28} />;
            })}
          </div>

          {/* Average rating text */}
          <div style={{ display: "inline-flex", alignItems: "baseline", gap: "8px" }}>
            <span className="rev-score-text">
              {avg !== null ? `${avg.toFixed(1)} out of 5` : loading ? "Verified ratings" : "No ratings yet"}
            </span>

            {/* Ratings count */}
            <span className="rev-count-text">
              {count > 0
                ? `${count.toLocaleString()} ${count === 1 ? "rating" : "ratings"}`
                : count === 0 && !loading
                  ? "Be the first to rate"
                  : ""}
            </span>
          </div>
        </div>

        {/* Subtitle caption */}
        <p className="rev-caption">Average of the ratings left inside the gifts.</p>

        {/* CTA to submit review */}
        <button
          type="button"
          onClick={openModal}
          className="rev-cta-btn"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
          </svg>
          Leave a Rating
        </button>

        {/* Empty state when no approved reviews yet */}
        {reviews.length === 0 && !loading && (
          <div
            className="rev-empty-card"
            style={{
              background: "rgba(255, 253, 251, 0.7)",
              border: "1px dashed rgba(183, 110, 121, 0.25)",
              borderRadius: "16px",
              padding: "24px 32px",
              maxWidth: "520px",
              color: "var(--color-muted)",
              fontFamily: "var(--font-ui)",
              fontSize: "0.9375rem",
              lineHeight: 1.5,
              marginTop: "8px",
            }}
          >
            Have you opened or sent a WishMint surprise? Be among the first to leave a rating and share how the moment felt.
          </div>
        )}

        {/* Testimonials Grid (if approved reviews exist) */}
        {reviews.length > 0 && (
          <div className="rev-grid">
            {reviews.map((rev) => (
              <article key={rev.id} className="rev-card">
                <div className="rev-card-top">
                  <div className="rev-card-stars">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <StarGlyph key={i} fillRatio={i <= rev.rating ? 1 : 0} size={18} />
                    ))}
                  </div>

                  {rev.isVerified && (
                    <span className="rev-badge-verified">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      Verified
                    </span>
                  )}
                </div>

                {rev.comment && <p className="rev-card-comment">“{rev.comment}”</p>}

                <div className="rev-card-author">
                  <strong>{rev.authorName}</strong>
                  {rev.role && <span>• {rev.role}</span>}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* ── Submission Modal ── */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="rev-modal-heading"
          className={`rev-modal-backdrop ${isClosing ? "closing" : ""}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div className={`rev-modal ${isClosing ? "closing" : ""}`}>
            <div className="rev-modal-header">
              <div>
                <h3 id="rev-modal-heading" className="rev-modal-title">
                  {statusMessage?.type === "success" ? "Rating Received" : "Rate your experience"}
                </h3>
                <p className="rev-modal-sub">
                  {statusMessage?.type === "success"
                    ? "Thank you for sharing your experience."
                    : "Tell us how the surprise made you feel."}
                </p>
              </div>
              <button
                type="button"
                className="rev-modal-close"
                onClick={() => closeModal()}
                aria-label="Close dialog"
              >
                ✕
              </button>
            </div>

            {statusMessage?.type === "error" && (
              <div
                role="alert"
                className="rev-error-msg"
                style={{ marginBottom: "16px" }}
              >
                {statusMessage.text}
              </div>
            )}

            {statusMessage?.type === "success" ? (
              <div className="rev-success-view">
                <div className="rev-success-icon-wrap" aria-hidden="true">
                  <svg
                    width="28"
                    height="28"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                </div>
                <h4 className="rev-success-title">Thank you!</h4>
                <p className="rev-success-sub">{statusMessage.text}</p>
              </div>
            ) : (
              <form onSubmit={handleFormSubmit} className="rev-form">
                {/* Star Rating Picker */}
                <div className="rev-field">
                  <label className="rev-label">Your Rating *</label>
                  <div
                    className="rev-star-picker"
                    role="radiogroup"
                    aria-label="Rating out of 5 stars"
                  >
                    {[1, 2, 3, 4, 5].map((starVal) => {
                      const activeVal = hoverRating ?? formRating;
                      const filled = starVal <= activeVal;
                      return (
                        <button
                          key={starVal}
                          type="button"
                          className="rev-star-btn"
                          onMouseEnter={() => setHoverRating(starVal)}
                          onMouseLeave={() => setHoverRating(null)}
                          onClick={() => setFormRating(starVal)}
                          aria-label={`${starVal} star${starVal > 1 ? "s" : ""}`}
                          aria-checked={formRating === starVal}
                          role="radio"
                        >
                          <StarGlyph fillRatio={filled ? 1 : 0} size={30} />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Author Name */}
                <div className="rev-field">
                  <label htmlFor="rev-author-name" className="rev-label">
                    Your Name *
                  </label>
                  <input
                    id="rev-author-name"
                    type="text"
                    required
                    maxLength={60}
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="e.g. Priya M."
                    className="rev-input"
                  />
                </div>

                {/* Role */}
                <div className="rev-field">
                  <label htmlFor="rev-role" className="rev-label">
                    Who were you?
                  </label>
                  <select
                    id="rev-role"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="rev-select"
                  >
                    <option value="Recipient">I received & opened a gift (Recipient)</option>
                    <option value="Sender">I created & sent a gift (Sender)</option>
                    <option value="Customer">Customer</option>
                  </select>
                </div>

                {/* Optional Gift Link/Slug */}
                <div className="rev-field">
                  <label htmlFor="rev-gift-slug" className="rev-label">
                    Gift Link or Code <span style={{ fontWeight: 400, opacity: 0.7 }}>(optional)</span>
                  </label>
                  <input
                    id="rev-gift-slug"
                    type="text"
                    value={giftSlug}
                    onChange={(e) => setGiftSlug(e.target.value)}
                    placeholder="e.g. 7k3m9p or wishmint.in/p/7k3m9p"
                    className="rev-input"
                  />
                </div>

                {/* Review Comment */}
                <div className="rev-field">
                  <label htmlFor="rev-comment" className="rev-label">
                    Thoughts or Memory <span style={{ fontWeight: 400, opacity: 0.7 }}>(optional)</span>
                  </label>
                  <textarea
                    id="rev-comment"
                    rows={3}
                    maxLength={600}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="How was the moment? What did you love the most?"
                    className="rev-textarea"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="rev-submit-btn"
                >
                  {submitting ? "Submitting…" : "Submit Rating"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
