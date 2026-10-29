"use client";

import { useState } from "react";
import en from "@/lib/messages/en.json";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";
import { getFaqItems } from "@/lib/faq";

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0); // first item open by default
  const prefersReduced = useReducedMotion();
  const faq = en.landing.faq;
  const items = getFaqItems();

  const toggleItem = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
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
              color: "var(--color-accent)",
              opacity: 0.7,
              margin: 0,
              marginBottom: "var(--space-4)",
            }}
          >
            {faq.overline}
          </p>
          <h2
            id="faq-heading"
            style={{
              fontFamily: "var(--font-display), serif",
              fontSize: "var(--type-display-lg)",
              fontWeight: 300,
              color: "var(--color-text-dark)",
              lineHeight: 1.15,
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
                style={{
                  borderRadius: "var(--radius-md)",
                  border: `1px solid ${
                    isOpen ? "rgba(183, 110, 121, 0.3)" : "rgba(255, 255, 255, 0.07)"
                  }`,
                  background: isOpen
                    ? "rgba(255, 255, 255, 0.03)"
                    : "rgba(255, 255, 255, 0.015)",
                  transition: prefersReduced
                    ? "none"
                    : "border-color 200ms var(--ease-default), background-color 200ms var(--ease-default)",
                  overflow: "hidden",
                }}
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
                  onMouseEnter={(e) => {
                    if (prefersReduced || isOpen) return;
                    (e.currentTarget.parentElement as HTMLElement).style.borderColor =
                      "rgba(255, 255, 255, 0.15)";
                  }}
                  onMouseLeave={(e) => {
                    if (prefersReduced || isOpen) return;
                    (e.currentTarget.parentElement as HTMLElement).style.borderColor =
                      "rgba(255, 255, 255, 0.07)";
                  }}
                >
                  <span
                    style={{
                      fontFamily: "var(--font-ui)",
                      fontSize: "1.0625rem",
                      fontWeight: 500,
                      lineHeight: 1.4,
                      color: isOpen ? "var(--color-text-dark)" : "rgba(245, 241, 232, 0.9)",
                    }}
                  >
                    {item.q}
                  </span>
                  <span
                    aria-hidden="true"
                    style={{
                      flexShrink: 0,
                      width: "28px",
                      height: "28px",
                      borderRadius: "50%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: isOpen
                        ? "rgba(183, 110, 121, 0.15)"
                        : "rgba(255, 255, 255, 0.05)",
                      color: isOpen ? "var(--color-accent)" : "rgba(245, 241, 232, 0.6)",
                      transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                      transition: prefersReduced ? "none" : "transform 250ms var(--ease-default)",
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
                    lineHeight: 1.6,
                    color: "rgba(245, 241, 232, 0.72)",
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
  );
}
