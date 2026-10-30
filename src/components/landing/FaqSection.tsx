"use client";

import { useState } from "react";
import en from "@/lib/messages/en.json";
import { getFaqItems } from "@/lib/faq";

const FAQ_CSS = `
.faq-item {
  border-radius: 20px;
  border: 1px solid var(--color-line);
  background: var(--color-surface);
  overflow: hidden;
  transition: border-color 200ms var(--ease-default), background-color 200ms var(--ease-default);
}
.faq-item[data-open="true"] {
  border-color: color-mix(in srgb, var(--color-accent) 40%, transparent);
  background: var(--color-fill);
}
@media (hover: hover) {
  .faq-item:not([data-open="true"]):hover {
    border-color: var(--color-border);
  }
}
.faq-chevron {
  transition: transform 250ms var(--ease-default);
}
@media (prefers-reduced-motion: reduce) {
  .faq-item,
  .faq-chevron {
    transition: none !important;
  }
}
`;

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0); // first item open by default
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
        style={{
          background: "var(--color-bg)",
          paddingTop: "var(--space-24)",
          paddingBottom: "var(--space-24)",
          position: "relative",
        }}
      >
        <div
          className="px-6 mx-auto"
          style={{
            maxWidth: "800px",
          }}
        >
          {/* Section Header */}
          <div
            style={{
              textAlign: "center",
              marginBottom: "var(--space-16)",
            }}
          >
            <p
              aria-hidden="true"
              style={{
                fontFamily: "var(--font-ui)",
                fontSize: "var(--type-ui-xs)",
                letterSpacing: "0.2em",
                textTransform: "uppercase",
                color: "var(--color-accent-strong)",
                margin: 0,
                marginBottom: "var(--space-4)",
              }}
            >
              {faq.overline}
            </p>
            <h2
              id="faq-heading"
              style={{
                fontFamily: "var(--font-heading)",
                fontSize: "var(--type-display-lg)",
                fontWeight: 500,
                color: "var(--color-ink-strong)",
                lineHeight: 1.15,
                textWrap: "balance",
                margin: 0,
              }}
            >
              {faq.title}
            </h2>
          </div>

          {/* FAQ Accordion List */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "var(--space-3)",
            }}
          >
            {items.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={idx}
                  className="faq-item"
                  data-open={isOpen}
                >
                  <button
                    type="button"
                    id={`faq-btn-${idx}`}
                    aria-expanded={isOpen}
                    aria-controls={`faq-answer-${idx}`}
                    onClick={() => toggleItem(idx)}
                    style={{
                      width: "100%",
                      minHeight: "44px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "20px 24px",
                      background: "transparent",
                      border: "none",
                      cursor: "pointer",
                      textAlign: "left",
                      color: "var(--color-text-dark)",
                      gap: "16px",
                    }}
                  >
                    <span
                      style={{
                        fontFamily: "var(--font-ui)",
                        fontSize: "1.0625rem",
                        fontWeight: 500,
                        lineHeight: 1.4,
                        color: "var(--color-ink-strong)",
                      }}
                    >
                      {item.q}
                    </span>
                    <span
                      aria-hidden="true"
                      className="faq-chevron"
                      style={{
                        flexShrink: 0,
                        width: "28px",
                        height: "28px",
                        borderRadius: "50%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        background: isOpen
                          ? "var(--color-fill-strong)"
                          : "var(--color-fill)",
                        color: "var(--color-accent-strong)",
                        transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                      }}
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                    </span>
                  </button>

                  <div
                    id={`faq-answer-${idx}`}
                    role="region"
                    aria-labelledby={`faq-btn-${idx}`}
                    hidden={!isOpen}
                    style={{
                      display: isOpen ? "block" : "none",
                      padding: "0 24px 22px 24px",
                      fontFamily: "var(--font-ui)",
                      fontSize: "0.9375rem",
                      lineHeight: 1.65,
                      color: "var(--color-text-dark)",
                      opacity: 0.86,
                    }}
                  >
                    {item.a}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
