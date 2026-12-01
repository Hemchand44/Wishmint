"use client";

import Link from "next/link";
import en from "@/lib/messages/en.json";

const CSS = `
.slim-cta-section {
  background: var(--color-bg-blush);
  padding: 0 max(24px, env(safe-area-inset-right, 0px)) 56px max(24px, env(safe-area-inset-left, 0px));
  position: relative;
  z-index: 2;
}

@media (min-width: 1024px) {
  .slim-cta-section {
    padding: 0 max(32px, env(safe-area-inset-right, 0px)) 64px max(32px, env(safe-area-inset-left, 0px));
  }
}

.slim-cta-container {
  max-width: 1100px;
  margin: 0 auto;
  width: 100%;
  box-sizing: border-box;
}

.slim-cta-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 32px;
  min-height: 114px;
  padding: 24px 36px;
  box-sizing: border-box;
  background: linear-gradient(135deg, #FFFDFB 0%, #FFF3EC 52%, #FDE7DE 100%);
  border: 1px solid rgba(183, 110, 121, 0.28);
  border-radius: 24px;
  box-shadow:
    0 12px 32px -8px rgba(168, 90, 100, 0.12),
    0 2px 8px -2px rgba(168, 90, 100, 0.05),
    inset 0 1px 0 rgba(255, 255, 255, 0.9);
  position: relative;
  overflow: hidden;
  transition: transform 250ms var(--ease-default), box-shadow 250ms var(--ease-default), border-color 250ms var(--ease-default);
}

@media (min-width: 1024px) {
  .slim-cta-card {
    padding: 26px 44px;
    min-height: 120px;
    border-radius: 28px;
  }
}

.slim-cta-card::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 1px;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(255, 255, 255, 0.9) 25%,
    rgba(183, 110, 121, 0.45) 50%,
    rgba(255, 255, 255, 0.9) 75%,
    transparent 100%
  );
  pointer-events: none;
}

@media (hover: hover) {
  .slim-cta-card:hover {
    box-shadow:
      0 16px 40px -8px rgba(168, 90, 100, 0.16),
      0 4px 12px -2px rgba(168, 90, 100, 0.08),
      inset 0 1px 0 rgba(255, 255, 255, 0.95);
    border-color: rgba(183, 110, 121, 0.38);
  }
}

.slim-cta-content {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
  text-align: left;
}

.slim-cta-heading {
  font-family: var(--font-heading);
  font-size: clamp(1.2rem, 1.8vw, 1.45rem);
  font-weight: 600;
  line-height: 1.25;
  color: var(--color-ink-strong);
  letter-spacing: -0.01em;
  margin: 0;
}

.slim-cta-subtext {
  font-family: var(--font-ui);
  font-size: clamp(0.875rem, 1.1vw, 0.9375rem);
  font-weight: 400;
  line-height: 1.45;
  color: var(--color-muted);
  margin: 0;
}

.slim-cta-action {
  flex-shrink: 0;
}

.slim-cta-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: transparent;
  color: var(--color-accent-strong, #8F4650);
  font-family: var(--font-ui);
  font-size: clamp(0.9375rem, 1.2vw, 1rem);
  font-weight: 600;
  letter-spacing: 0.01em;
  text-decoration: none;
  white-space: nowrap;
  box-shadow: none;
  padding: 8px 0;
  transition: color 200ms var(--ease-default), transform 200ms var(--ease-default);
}

@media (hover: hover) {
  .slim-cta-button:hover {
    color: var(--color-accent-hover, #72343E);
  }
  .slim-cta-button:hover .slim-cta-arrow {
    transform: translateX(4px);
  }
}

.slim-cta-arrow {
  display: inline-flex;
  align-items: center;
  transition: transform 200ms var(--ease-default);
}

.slim-cta-button:focus-visible {
  outline: 2px solid var(--color-accent-strong, #8F4650);
  outline-offset: 4px;
  border-radius: 4px;
}

@media (max-width: 767px) {
  .slim-cta-card {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
    padding: 22px 20px;
    border-radius: 20px;
    min-height: auto;
  }
  .slim-cta-action {
    width: auto;
  }
  .slim-cta-button {
    width: auto;
    padding: 4px 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .slim-cta-card,
  .slim-cta-button,
  .slim-cta-arrow {
    transition: none !important;
    transform: none !important;
  }
}
`;

export function SlimCtaCard() {
  const heading =
    en.landing.slimCta?.heading ?? "Someone special's birthday coming up? ❤️";
  const subtext =
    en.landing.slimCta?.subtext ??
    "Make their day unforgettable with a personalized birthday film.";
  const buttonText = en.landing.slimCta?.button ?? "Create Your Film";

  return (
    <>
      <style>{CSS}</style>
      <section aria-labelledby="slim-cta-heading" className="slim-cta-section">
        <div className="slim-cta-container">
          <div className="slim-cta-card">
            {/* Left side: Heading & descriptive subtext */}
            <div className="slim-cta-content">
              <h2 id="slim-cta-heading" className="slim-cta-heading">
                {heading}
              </h2>
              <p className="slim-cta-subtext">{subtext}</p>
            </div>

            {/* Right side: Action CTA */}
            <div className="slim-cta-action">
              <Link
                href="/studio"
                className="slim-cta-button"
                aria-label={`${buttonText} - Make a personalized birthday film`}
              >
                <span>{buttonText}</span>
                <span className="slim-cta-arrow" aria-hidden="true">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M3.33334 8H12.6667M12.6667 8L8.00001 3.33333M12.6667 8L8.00001 12.6667"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

