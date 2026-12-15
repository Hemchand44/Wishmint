"use client";

import { useState } from "react";
import en from "@/lib/messages/en.json";
import { getFaqItems } from "@/lib/faq";
import { FaqIllustration } from "./FaqIllustration";

const FAQ_CSS = `
.faq-section {
  background: var(--color-bg);
  padding-top: var(--space-24);
  padding-bottom: var(--space-24);
  position: relative;
  scroll-margin-top: 72px;
}

.faq-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 48px;
}

@media (min-width: 1024px) {
  .faq-container {
    flex-direction: row;
    justify-content: space-between;
    align-items: flex-start;
    gap: 72px;
  }
}

/* ── LEFT COLUMN: Heading & Birthday Visual (Non-sticky) ── */
.faq-left-col {
  width: 100%;
  position: relative;
}

@media (min-width: 1024px) {
  .faq-left-col {
    flex: 0 0 420px;
    max-width: 440px;
  }
}

.faq-overline-row {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.faq-dash {
  display: inline-block;
  width: 28px;
  height: 2px;
  background: var(--color-accent-strong);
  border-radius: 1px;
  flex-shrink: 0;
}

.faq-overline {
  font-family: var(--font-ui);
  font-size: 0.8125rem;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--color-accent-strong);
  margin: 0;
}

.faq-heading {
  font-family: var(--font-heading);
  font-size: clamp(2.25rem, 3.8vw, 3.25rem);
  font-weight: 500;
  color: var(--color-ink-strong);
  line-height: 1.18;
  margin: 0 0 32px 0;
  text-wrap: balance;
}

.faq-visual-wrap {
  display: block;
  width: 100%;
  max-width: 320px;
  position: relative;
}

.faq-illustration-img {
  display: block;
  width: 100%;
  height: auto;
  animation: faqFloatGentle 6s ease-in-out infinite;
}

@keyframes faqFloatGentle {
  0%, 100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-6px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .faq-illustration-img {
    animation: none;
  }
}

/* ── RIGHT COLUMN: FAQ Questions & Answers ── */
.faq-right-col {
  width: 100%;
  flex: 1 1 0;
  min-width: 0;
}

.faq-list {
  border-top: 1px solid var(--color-line);
}

.faq-row {
  border-bottom: 1px solid var(--color-line);
  transition: border-color 200ms var(--ease-default);
}

@media (hover: hover) {
  .faq-row:hover {
    border-bottom-color: color-mix(in srgb, var(--color-accent) 45%, var(--color-line));
  }
  .faq-row:hover .faq-question-text {
    color: var(--color-accent-strong);
  }
}

.faq-question-btn {
  width: 100%;
  min-height: 56px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 22px 0;
  background: transparent;
  border: none;
  cursor: pointer;
  text-align: left;
  color: var(--color-ink-strong);
  transition: color 200ms var(--ease-default);
}

.faq-question-btn:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 4px;
  border-radius: 4px;
}

.faq-question-text {
  font-family: var(--font-ui);
  font-size: 1.0625rem;
  font-weight: 500;
  line-height: 1.45;
  color: var(--color-ink-strong);
  transition: color 200ms var(--ease-default);
}

@media (min-width: 768px) {
  .faq-question-text {
    font-size: 1.125rem;
  }
}

.faq-toggle-icon {
  flex-shrink: 0;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-accent-strong);
  transition: transform 260ms cubic-bezier(0.16, 1, 0.3, 1);
}

.faq-row[data-open="true"] .faq-toggle-icon {
  transform: rotate(45deg);
}

.faq-answer-panel {
  display: grid;
  grid-template-rows: 0fr;
  visibility: hidden;
  transition: grid-template-rows 250ms cubic-bezier(0.16, 1, 0.3, 1), visibility 250ms var(--ease-default);
}

.faq-row[data-open="true"] .faq-answer-panel {
  grid-template-rows: 1fr;
  visibility: visible;
}

.faq-answer-inner {
  overflow: hidden;
}

.faq-answer-text {
  padding-bottom: 24px;
  margin: 0;
  font-family: var(--font-ui);
  font-size: 0.96875rem;
  line-height: 1.7;
  color: var(--color-text-dark);
  opacity: 0.88;
}

@media (prefers-reduced-motion: reduce) {
  .faq-toggle-icon,
  .faq-answer-panel,
  .faq-row {
    transition: none !important;
  }
}
`;

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const faq = en.landing.faq;
  const items = getFaqItems();

  const toggleItem = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <>
      <style>{FAQ_CSS}</style>
      <section
        id="faq"
        aria-labelledby="faq-heading"
        className="faq-section"
      >
        <div className="faq-container">
          {/* ── LEFT COLUMN: Heading & Original Birthday Illustration ── */}
          <div className="faq-left-col">
            <div className="faq-overline-row">
              <span className="faq-dash" aria-hidden="true" />
              <p className="faq-overline">{faq.overline}</p>
            </div>

            <h2 id="faq-heading" className="faq-heading">
              {faq.title}
            </h2>

            <div className="faq-visual-wrap">
              <FaqIllustration className="faq-illustration-img" />
            </div>
          </div>

          {/* ── RIGHT COLUMN: Line-Separated Questions List ── */}
          <div className="faq-right-col">
            <div className="faq-list">
              {items.map((item, idx) => {
                const isOpen = openIndex === idx;
                return (
                  <div
                    key={idx}
                    className="faq-row"
                    data-open={isOpen}
                  >
                    <h3 style={{ margin: 0, font: "inherit" }}>
                      <button
                        type="button"
                        id={`faq-btn-${idx}`}
                        aria-expanded={isOpen}
                        aria-controls={`faq-answer-${idx}`}
                        onClick={() => toggleItem(idx)}
                        className="faq-question-btn"
                      >
                        <span className="faq-question-text">{item.q}</span>
                        <span className="faq-toggle-icon" aria-hidden="true">
                          <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <line x1="12" y1="5" x2="12" y2="19" />
                            <line x1="5" y1="12" x2="19" y2="12" />
                          </svg>
                        </span>
                      </button>
                    </h3>

                    <div
                      id={`faq-answer-${idx}`}
                      role="region"
                      aria-labelledby={`faq-btn-${idx}`}
                      className="faq-answer-panel"
                    >
                      <div className="faq-answer-inner">
                        <p className="faq-answer-text">{item.a}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
