import type { Metadata } from "next";
import { LandingNav } from "@/components/landing/LandingNav";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { buildOpenGraph, buildTwitterCard } from "@/lib/seo";

const privacyDescription =
  "See how private birthday films stay unindexed (noindex), how uploaded photos and voice notes are stored on Cloudinary, and how to request early deletion.";

export const metadata: Metadata = {
  title: "Privacy Policy & Media Protection",
  description: privacyDescription,
  alternates: {
    canonical: "/privacy",
  },
  openGraph: buildOpenGraph({
    title: "Privacy Policy & Media Protection | WishMint",
    description: privacyDescription,
    url: "/privacy",
  }),
  twitter: buildTwitterCard({
    title: "Privacy Policy & Media Protection | WishMint",
    description: privacyDescription,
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

.legal-code {
  font-family: monospace;
  font-size: 0.875em;
  background: var(--color-fill);
  border: 1px solid var(--color-line);
  padding: 2px 6px;
  border-radius: 4px;
  color: var(--color-ink-strong);
}
`;

export default function PrivacyPage() {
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
              <p className="legal-overline">Legal &amp; Transparency</p>
            </div>
            <h1 className="legal-title">Privacy Policy</h1>
            <p className="legal-effective-date">Effective Date: October 25, 2026</p>
          </div>

          {/* Paper Card Content */}
          <div className="legal-card">
            <section className="legal-section">
              <h2 className="legal-section-title">1. What WishMint Does</h2>
              <p className="legal-text">
                WishMint (&quot;we&quot;, &quot;our&quot;, or &quot;us&quot;) provides a platform for creating private, personalized digital surprise films and messages for birthdays, anniversaries, and personal celebrations. Each surprise is delivered through a private, unguessable link created specifically for your recipient.
              </p>
            </section>

            <section className="legal-section">
              <h2 className="legal-section-title">2. Information We Collect</h2>
              <p className="legal-text">
                When you create a digital surprise on WishMint, you voluntarily provide:
              </p>
              <ul className="legal-list">
                <li><strong>Gift Details:</strong> Recipient name, relationship, birthday date, and tone preferences.</li>
                <li><strong>Contact Details:</strong> Your mobile number (required) and optional email address, collected solely to prefill Razorpay checkout and help verify or recover your gift link if you contact support. They are never shown on the recipient&apos;s gift page or used for marketing.</li>
                <li><strong>Memory Prompts &amp; Letter:</strong> Stories and memories you share. Letter help sends the sender&apos;s memories to an AI provider to write a draft.</li>
                <li><strong>Photos and Voice Notes:</strong> Photos and voice notes are stored with Cloudinary.</li>
                <li><strong>Microphone (Optional):</strong> The optional &quot;Make a wish&quot; scene may use the device microphone locally to detect blowing, and nothing is recorded or sent.</li>
                <li><strong>Payments:</strong> Payments are handled by Razorpay. We never store payment card details on our servers.</li>
              </ul>
            </section>

            <section className="legal-section">
              <h2 className="legal-section-title">3. Privacy of Your Photos and Voice Notes</h2>
              <p className="legal-text">
                Your personal memories, photographs, and voice notes are never publicly indexed, searched, or made available in any public directory.
              </p>
              <ul className="legal-list">
                <li>Surprise pages are configured with strict <code className="legal-code">noindex, nofollow</code> robot instructions and <code className="legal-code">X-Robots-Tag: noindex, nofollow</code> response headers so search engines do not index them.</li>
                <li>Social media preview links show only a spoiler-free envelope to protect the recipient&apos;s surprise until they choose to open it.</li>
                <li>Media files are never shared with third-party advertisers.</li>
                <li>Google Analytics is used only on marketing pages and not on gift pages.</li>
              </ul>
            </section>

            <section className="legal-section">
              <h2 className="legal-section-title">4. Data Retention and Expiration</h2>
              <p className="legal-text">
                Each gift link stays live for 365 days from the date of creation.
              </p>
              <p className="legal-text">
                Once a gift expires, the link ceases to open and its associated media is removed from storage.
              </p>
            </section>

            <section className="legal-section">
              <h2 className="legal-section-title">5. Your Rights and Deletion Requests</h2>
              <p className="legal-text">
                Whether you are the sender who created a gift or the recipient who received one, you have the right to request deletion of the gift and all associated media. Send an email with the gift URL to <a href="mailto:support@wishmint.in" className="legal-link">support@wishmint.in</a> and our team will remove it.
              </p>
            </section>

            <section className="legal-section">
              <h2 className="legal-section-title">6. Contact</h2>
              <p className="legal-text">
                For questions regarding this policy or your personal data, contact us at: <a href="mailto:support@wishmint.in" className="legal-link">support@wishmint.in</a>.
              </p>
            </section>
          </div>
        </div>
      </main>
      <LandingFooter />
    </div>
  );
}
