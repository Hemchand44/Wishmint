import type { Metadata } from "next";
import { LandingNav } from "@/components/landing/LandingNav";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { buildOpenGraph, buildTwitterCard } from "@/lib/seo";

const refundDescription =
  "Review refund eligibility for technical faults, media playback issues, or duplicate Razorpay charges. Approved refunds settle within 5–7 business days.";

export const metadata: Metadata = {
  title: "Cancellation & Refund Policy",
  description: refundDescription,
  alternates: {
    canonical: "/refund",
  },
  openGraph: buildOpenGraph({
    title: "Cancellation & Refund Policy | WishMint",
    description: refundDescription,
    url: "/refund",
  }),
  twitter: buildTwitterCard({
    title: "Cancellation & Refund Policy | WishMint",
    description: refundDescription,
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

.legal-ordered-list {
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

.legal-ordered-list li::marker {
  color: var(--color-accent-strong);
  font-weight: 600;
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

export default function RefundPage() {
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
              <p className="legal-overline">Customer Care</p>
            </div>
            <h1 className="legal-title">Cancellation &amp; Refund Policy</h1>
            <p className="legal-effective-date">Effective Date: October 25, 2026</p>
          </div>

          {/* Paper Card Content */}
          <div className="legal-card">
            <section className="legal-section">
              <h2 className="legal-section-title">1. Custom Digital Goods</h2>
              <p className="legal-text">
                WishMint surprises are personalized digital experiences generated on-demand specifically for your recipient. Because digital links, letters, and custom media processing are instantly completed upon sealing your gift, we do not offer unconditional refunds for changes of mind.
              </p>
            </section>

            <section className="legal-section">
              <h2 className="legal-section-title">2. Eligibility for Refunds</h2>
              <p className="legal-text">
                We stand behind the quality and reliability of our platform. You are fully eligible for a full refund or free re-issuance under any of the following circumstances:
              </p>
              <ul className="legal-list">
                <li><strong>Technical Failure:</strong> The generated gift link fails to load or open on standard modern browsers due to a platform outage or server failure.</li>
                <li><strong>Media Inaccessibility:</strong> Uploaded photographs or voice notes fail to play or display properly due to a verified hosting fault.</li>
                <li><strong>Duplicate Billing:</strong> An accidental duplicate charge occurs during the checkout process.</li>
              </ul>
            </section>

            <section className="legal-section">
              <h2 className="legal-section-title">3. How to Request a Refund</h2>
              <p className="legal-text">
                To request a refund or report a technical issue:
              </p>
              <ol className="legal-ordered-list">
                <li>Email us at <a href="mailto:support@wishmint.in" className="legal-link">support@wishmint.in</a> within 7 days of purchase.</li>
                <li>Include your transaction reference ID, payment email, and the generated surprise link URL.</li>
                <li>Briefly describe the technical issue encountered.</li>
              </ol>
            </section>

            <section className="legal-section">
              <h2 className="legal-section-title">4. Refund Processing Timeline</h2>
              <p className="legal-text">
                Once approved, refunds are credited back to the original method of payment (UPI, Credit/Debit card, or Net Banking) within 5 to 7 business days, in accordance with standard bank and payment gateway settlement schedules.
              </p>
            </section>
          </div>
        </div>
      </main>
      <LandingFooter />
    </div>
  );
}
