import type { Metadata } from "next";
import { OFFER_PRICE } from "@/lib/config/offer";
import { LandingNav } from "@/components/landing/LandingNav";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { buildOpenGraph, buildTwitterCard } from "@/lib/seo";

const termsDescription =
  `Read the terms for creating ₹${OFFER_PRICE} one-time digital birthday films, user content ownership, acceptable use standards, and 365-day gift link availability.`;

export const metadata: Metadata = {
  title: "Terms of Service & Usage Rules",
  description: termsDescription,
  alternates: {
    canonical: "/terms",
  },
  openGraph: buildOpenGraph({
    title: "Terms of Service & Usage Rules | WishMint",
    description: termsDescription,
    url: "/terms",
  }),
  twitter: buildTwitterCard({
    title: "Terms of Service & Usage Rules | WishMint",
    description: termsDescription,
  }),
};

const CSS = `
.legal-page-root {
  min-height: 100dvh;
  background: linear-gradient(
    180deg,
    #FFFDFB 0%,
    var(--color-bg) 25%,
    var(--color-bg-blush) 100%
  );
  color: var(--color-text-dark);
  padding-top: calc(96px + env(safe-area-inset-top, 0px));
  padding-bottom: var(--space-24);
}

.legal-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 0 24px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
}

.legal-header {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.legal-overline-row {
  display: inline-flex;
  align-items: center;
  gap: 12px;
}

.legal-dash {
  display: inline-block;
  width: 24px;
  height: 2px;
  background: var(--color-accent-strong);
  border-radius: 1px;
  flex-shrink: 0;
}

.legal-overline {
  font-family: var(--font-ui);
  font-size: 0.8125rem;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--color-accent-strong);
  margin: 0;
}

.legal-title {
  font-family: var(--font-heading);
  font-size: clamp(2.25rem, 4vw, 3rem);
  font-weight: 500;
  color: var(--color-ink-strong);
  line-height: 1.15;
  margin: 0;
}

.legal-effective-date {
  font-family: var(--font-ui);
  font-size: 0.875rem;
  color: var(--color-muted);
  margin: 0;
}

/* ── Paper Card Surface ── */
.legal-card {
  background: var(--color-surface);
  border: 1px solid var(--color-line);
  border-radius: 24px;
  box-shadow: var(--shadow-card);
  padding: clamp(24px, 5vw, 48px);
  display: flex;
  flex-direction: column;
  gap: 36px;
}

.legal-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
  border-bottom: 1px solid var(--color-line);
  padding-bottom: 32px;
}

.legal-section:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.legal-section-title {
  font-family: var(--font-heading);
  font-size: 1.375rem;
  font-weight: 500;
  color: var(--color-ink-strong);
  margin: 0;
  line-height: 1.3;
}

.legal-text {
  font-family: var(--font-ui);
  font-size: 0.96875rem;
  line-height: 1.75;
  color: var(--color-text-dark);
  margin: 0;
}

.legal-list {
  padding-left: 20px;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
  font-family: var(--font-ui);
  font-size: 0.96875rem;
  line-height: 1.7;
  color: var(--color-text-dark);
}

.legal-list li::marker {
  color: var(--color-accent);
}

.legal-link {
  color: var(--color-accent-strong);
  text-decoration: underline;
  text-underline-offset: 3px;
  font-weight: 500;
  transition: color 200ms var(--ease-default);
}

.legal-link:hover {
  color: var(--color-accent-hover);
}

.legal-link:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 3px;
  border-radius: 3px;
}
`;

export default function TermsPage() {
  return (
    <div data-surface="blush">
      <style>{CSS}</style>
      <LandingNav />
      <main id="main-content" tabIndex={-1} className="legal-page-root">
        <div className="legal-container">
          {/* Header */}
          <div className="legal-header">
            <div className="legal-overline-row">
              <span className="legal-dash" aria-hidden="true" />
              <p className="legal-overline">Terms &amp; Conditions</p>
            </div>
            <h1 className="legal-title">Terms of Service</h1>
            <p className="legal-effective-date">Effective Date: October 25, 2026</p>
          </div>

          {/* Paper Card Content */}
          <div className="legal-card">
            <section className="legal-section">
              <h2 className="legal-section-title">1. Acceptance of Terms</h2>
              <p className="legal-text">
                By accessing or using WishMint (<a href="https://wishmint.in" className="legal-link">https://wishmint.in</a>), you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our services.
              </p>
            </section>

            <section className="legal-section">
              <h2 className="legal-section-title">2. Nature of the Service</h2>
              <p className="legal-text">
                WishMint offers an online platform allowing senders to create custom, personalized digital gifts containing photos, text, and voice recordings. Each gift produces a unique web link intended for the designated recipient.
              </p>
            </section>

            <section className="legal-section">
              <h2 className="legal-section-title">3. User Content and Acceptable Use</h2>
              <p className="legal-text">
                You retain ownership of all text, images, and audio you submit. By uploading content to WishMint, you grant us a limited, worldwide license solely to host and display the content for the intended recipient.
              </p>
              <p className="legal-text">You agree that you will not upload any content that:</p>
              <ul className="legal-list">
                <li>Infringes any copyright, trademark, or intellectual property rights.</li>
                <li>Contains defamatory, threatening, hateful, or harassing material.</li>
                <li>Contains non-consensual imagery, sexually explicit material, or unlawful content.</li>
              </ul>
              <p className="legal-text">
                We reserve the right to immediately remove any gift and terminate access if content violates these standards.
              </p>
            </section>

            <section className="legal-section">
              <h2 className="legal-section-title">4. Payments and Pricing</h2>
              <p className="legal-text">
                WishMint operates on a one-time payment of ₹{OFFER_PRICE} for each digital surprise. There are no recurring subscriptions or hidden recurring charges. All fees are clearly displayed before you complete your payment.
              </p>
            </section>

            <section className="legal-section">
              <h2 className="legal-section-title">5. Service Availability and Expiry</h2>
              <p className="legal-text">
                We strive for continuous, reliable availability. However, service depends on server availability, third-party hosting partners, and network conditions. Each gift link stays live for 365 days from the date it is sealed.
              </p>
            </section>

            <section className="legal-section">
              <h2 className="legal-section-title">6. Questions and Support</h2>
              <p className="legal-text">
                For questions regarding these terms, contact us at: <a href="mailto:support@wishmint.in" className="legal-link">support@wishmint.in</a>.
              </p>
            </section>
          </div>
        </div>
      </main>
      <LandingFooter />
    </div>
  );
}
