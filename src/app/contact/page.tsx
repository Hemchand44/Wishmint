import type { Metadata } from "next";
import { LandingNav } from "@/components/landing/LandingNav";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { OFFER_PRICE } from "@/lib/config/offer";
import en from "@/lib/messages/en.json";
import { buildOpenGraph, buildTwitterCard } from "@/lib/seo";

const contactDescription =
  `Need help recovering a sealed birthday film link, deleting uploaded media, or verifying a ₹${OFFER_PRICE} Razorpay payment? Email support for a 24–48h response.`;

export const metadata: Metadata = {
  title: "Contact Support & Gift Link Help",
  description: contactDescription,
  alternates: {
    canonical: "/contact",
  },
  openGraph: buildOpenGraph({
    title: "Contact Support & Gift Link Help | WishMint",
    description: contactDescription,
    url: "/contact",
  }),
  twitter: buildTwitterCard({
    title: "Contact Support & Gift Link Help | WishMint",
    description: contactDescription,
  }),
};

const CSS = `
.contact-page-root {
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

.contact-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 0 24px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
}

.contact-header {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.contact-overline-row {
  display: inline-flex;
  align-items: center;
  gap: 12px;
}

.contact-dash {
  display: inline-block;
  width: 24px;
  height: 2px;
  background: var(--color-accent-strong);
  border-radius: 1px;
  flex-shrink: 0;
}

.contact-overline {
  font-family: var(--font-ui);
  font-size: 0.8125rem;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--color-accent-strong);
  margin: 0;
}

.contact-title {
  font-family: var(--font-heading);
  font-size: clamp(2.25rem, 4vw, 3rem);
  font-weight: 500;
  color: var(--color-ink-strong);
  line-height: 1.15;
  margin: 0;
}

.contact-subtitle {
  font-family: var(--font-ui);
  font-size: 1rem;
  line-height: 1.6;
  color: var(--color-muted);
  margin: 0;
}

/* ── Paper Card Surface ── */
.contact-card {
  background: var(--color-surface);
  border: 1px solid var(--color-line);
  border-radius: 24px;
  box-shadow: var(--shadow-card);
  padding: clamp(24px, 5vw, 44px);
  display: flex;
  flex-direction: column;
  gap: 36px;
}

/* ── Direct Support Highlight Box ── */
.contact-support-highlight {
  background: linear-gradient(
    135deg,
    var(--color-surface) 0%,
    var(--color-fill) 100%
  );
  border: 1px solid color-mix(in srgb, var(--color-accent) 24%, var(--color-line));
  border-radius: 20px;
  padding: clamp(20px, 4vw, 32px);
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.contact-support-heading {
  font-family: var(--font-heading);
  font-size: 1.375rem;
  font-weight: 500;
  color: var(--color-ink-strong);
  margin: 0;
}

.contact-support-text {
  font-family: var(--font-ui);
  font-size: 0.96875rem;
  line-height: 1.65;
  color: var(--color-text-dark);
  margin: 0;
}

.contact-mail-pill {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 12px 24px;
  border-radius: 999px;
  background: var(--color-surface);
  border: 1px solid var(--color-line);
  color: var(--color-ink-strong);
  font-family: var(--font-ui);
  font-size: 1rem;
  font-weight: 500;
  text-decoration: none;
  width: fit-content;
  box-shadow: 0 2px 8px rgba(168, 90, 100, 0.08);
  transition:
    background-color 200ms var(--ease-default),
    color 200ms var(--ease-default),
    border-color 200ms var(--ease-default),
    transform 200ms var(--ease-default),
    box-shadow 200ms var(--ease-default);
}

@media (hover: hover) {
  .contact-mail-pill:hover {
    background: var(--color-ink-strong);
    color: var(--color-cta-text);
    border-color: var(--color-ink-strong);
    transform: translateY(-2px);
    box-shadow: 0 4px 14px rgba(31, 22, 18, 0.16);
  }
}

.contact-mail-pill:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 3px;
  border-radius: 999px;
}

.contact-response-note {
  font-family: var(--font-ui);
  font-size: 0.84375rem;
  color: var(--color-muted);
  margin: 0;
  display: flex;
  align-items: center;
  gap: 6px;
}

/* ── Common Inquiries Section ── */
.contact-inquiries-section {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.contact-inquiries-title {
  font-family: var(--font-heading);
  font-size: 1.375rem;
  font-weight: 500;
  color: var(--color-ink-strong);
  margin: 0;
}

.contact-inquiries-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.contact-inquiry-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 14px 18px;
  background: var(--color-fill);
  border: 1px solid var(--color-line);
  border-radius: 14px;
}

.contact-inquiry-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--color-accent);
  margin-top: 7px;
  flex-shrink: 0;
}

.contact-inquiry-text {
  font-family: var(--font-ui);
  font-size: 0.9375rem;
  line-height: 1.6;
  color: var(--color-text-dark);
  margin: 0;
}

.contact-inquiry-text strong {
  color: var(--color-ink-strong);
}

@media (prefers-reduced-motion: reduce) {
  .contact-mail-pill {
    transition: none !important;
    transform: none !important;
  }
}
`;

export default function ContactPage() {
  return (
    <div data-surface="blush">
      <style>{CSS}</style>
      <LandingNav />
      <main id="main-content" tabIndex={-1} className="contact-page-root">
        <div className="contact-container">
          {/* Header */}
          <div className="contact-header">
            <div className="contact-overline-row">
              <span className="contact-dash" aria-hidden="true" />
              <p className="contact-overline">Support &amp; Help</p>
            </div>
            <h1 className="contact-title">Contact Us</h1>
            <p className="contact-subtitle">
              We are here to ensure your digital surprise is unforgettable.
            </p>
          </div>

          {/* Paper Card Surface */}
          <div className="contact-card">
            {/* Direct Support Highlight Card */}
            <div className="contact-support-highlight">
              <h2 className="contact-support-heading">Direct Support</h2>
              <p className="contact-support-text">
                Whether you need help retrieving a link, have a question about custom letter generation, or want to report an issue, write to us directly:
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
                <a
                  href={`mailto:${en.landing.footer.contact}`}
                  className="contact-mail-pill"
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect width="20" height="16" x="2" y="4" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                  {en.landing.footer.contact}
                </a>
                <a
                  href={en.landing.footer.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WishMint on Instagram (@wishmint_official)"
                  className="contact-mail-pill"
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                  </svg>
                  @wishmint_official
                </a>
              </div>
              <p className="contact-response-note">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                Standard response time: within 24 to 48 business hours.
              </p>
            </div>

            {/* Common Inquiries Section */}
            <section className="contact-inquiries-section">
              <h2 className="contact-inquiries-title">Common Inquiries</h2>
              <ul className="contact-inquiries-list">
                <li className="contact-inquiry-item">
                  <span className="contact-inquiry-dot" aria-hidden="true" />
                  <p className="contact-inquiry-text">
                    <strong>Recovering a Link:</strong> If you lost the private link to your sealed gift, email us with the recipient name and payment email address.
                  </p>
                </li>
                <li className="contact-inquiry-item">
                  <span className="contact-inquiry-dot" aria-hidden="true" />
                  <p className="contact-inquiry-text">
                    <strong>Gift Deletion:</strong> If you want a gift taken offline early and all media deleted permanently, email us the gift link.
                  </p>
                </li>
                <li className="contact-inquiry-item">
                  <span className="contact-inquiry-dot" aria-hidden="true" />
                  <p className="contact-inquiry-text">
                    <strong>Payment Assistance:</strong> For any checkout, UPI, or card payment verification queries.
                  </p>
                </li>
              </ul>
            </section>
          </div>
        </div>
      </main>
      <LandingFooter />
    </div>
  );
}
