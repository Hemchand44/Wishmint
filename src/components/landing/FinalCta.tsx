"use client";

import Link from "next/link";
import en from "@/lib/messages/en.json";

const CSS = `
.final-cta-section {
  background: linear-gradient(180deg, var(--color-bg) 0%, var(--color-bg-blush) 100%);
  padding: 72px max(24px, env(safe-area-inset-right, 0px));
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  position: relative;
  overflow: hidden;
}

@media (min-width: 1024px) {
  .final-cta-section {
    padding: 96px max(32px, env(safe-area-inset-right, 0px));
  }
}

.final-cta-container {
  max-width: 720px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 36px;
  position: relative;
  z-index: 1;
}

.final-cta-heading {
  font-family: var(--font-heading);
  font-size: clamp(2rem, 4.6vw, 3.75rem);
  font-weight: 500;
  line-height: 1.12;
  color: var(--color-ink-strong);
  letter-spacing: -0.01em;
  text-align: center;
  text-wrap: balance;
  max-width: 18ch;
  margin: 0;
}

.final-cta-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-height: 52px;
  padding: 0 28px;
  border-radius: 9999px;
  background: var(--color-cta-bg);
  color: var(--color-cta-text);
  font-family: var(--font-ui);
  font-size: var(--type-ui-sm);
  font-weight: 500;
  letter-spacing: 0.02em;
  text-decoration: none;
  transition: background-color 200ms var(--ease-default), transform 200ms var(--ease-default);
}

@media (hover: hover) {
  .final-cta-button:hover {
    background: var(--color-cta-bg-hover);
    transform: translateY(-1px);
  }
}

.final-cta-button:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 3px;
}

@media (prefers-reduced-motion: reduce) {
  .final-cta-button {
    transition: none !important;
  }
  .final-cta-button:hover {
    transform: none !important;
  }
}
`;

export function FinalCta() {
  return (
    <>
      <style>{CSS}</style>
      <section aria-labelledby="final-cta-heading" className="final-cta-section">
        <div className="final-cta-container">
          <h2 id="final-cta-heading" className="final-cta-heading">
            {en.landing.finalCta}
          </h2>

          <Link href="/studio" className="final-cta-button">
            <span>{en.landing.finalCtaButton}</span>
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              style={{ flexShrink: 0 }}
            >
              <path
                d="M3.33334 8H12.6667M12.6667 8L8.00001 3.33333M12.6667 8L8.00001 12.6667"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>
        </div>
      </section>
    </>
  );
}
