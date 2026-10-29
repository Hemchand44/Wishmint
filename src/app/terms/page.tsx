import type { Metadata } from "next";
import { OFFER_PRICE } from "@/lib/config/offer";
import { LandingNav } from "@/components/landing/LandingNav";
import { LandingFooter } from "@/components/landing/LandingFooter";

export const metadata: Metadata = {
  title: "Terms of Service | WishMint",
  description:
    "Review the terms of service, acceptable use, and service commitments for creating digital surprise gifts on WishMint.",
  alternates: {
    canonical: "/terms",
  },
  openGraph: {
    title: "Terms of Service | WishMint",
    description:
      "Review the terms of service, acceptable use, and service commitments for creating digital surprise gifts on WishMint.",
    url: "/terms",
  },
};

export default function TermsPage() {
  return (
    <div data-surface="blush">
      <LandingNav />
      <main
        id="main-content"
        tabIndex={-1}
        className="grain-overlay"
        style={{
          minHeight: "100dvh",
          background: "var(--color-bg)",
          color: "var(--color-text-dark)",
          paddingTop: "calc(96px + env(safe-area-inset-top, 0px))",
          paddingBottom: "var(--space-24)",
        }}
      >
        <div
          className="px-6 mx-auto"
          style={{
            maxWidth: "760px",
            display: "flex",
            flexDirection: "column",
            gap: "var(--space-8)",
          }}
        >
          <div>
            <p
              style={{
                fontFamily: "var(--font-ui)",
                fontSize: "var(--type-ui-xs)",
                letterSpacing: "0.2em",
                textTransform: "uppercase",
                color: "var(--color-accent)",
                opacity: 0.8,
                marginBottom: "var(--space-2)",
              }}
            >
              Terms & Conditions
            </p>
            <h1
              style={{
                fontFamily: "var(--font-display), serif",
                fontSize: "var(--type-display-lg)",
                fontWeight: 300,
                lineHeight: 1.15,
                margin: 0,
              }}
            >
              Terms of Service
            </h1>
            <p
              style={{
                fontFamily: "var(--font-ui)",
                fontSize: "var(--type-ui-sm)",
                color: "var(--color-text-dark)",
                opacity: 0.45,
                marginTop: "var(--space-2)",
              }}
            >
              Effective Date: October 25, 2026
            </p>
          </div>

          <div
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: "var(--type-ui-md)",
              lineHeight: 1.75,
              display: "flex",
              flexDirection: "column",
              gap: "var(--space-6)",
              opacity: 0.85,
            }}
          >
            <section>
              <h2
                style={{
                  fontFamily: "var(--font-display), serif",
                  fontSize: "var(--type-display-md)",
                  fontWeight: 400,
                  marginBottom: "var(--space-3)",
                  color: "var(--color-text-dark)",
                }}
              >
                1. Acceptance of Terms
              </h2>
              <p>
                By accessing or using WishMint (<a href="https://wishmint.in" style={{ color: "var(--color-accent)" }}>https://wishmint.in</a>), you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our services.
              </p>
            </section>

            <section>
              <h2
                style={{
                  fontFamily: "var(--font-display), serif",
                  fontSize: "var(--type-display-md)",
                  fontWeight: 400,
                  marginBottom: "var(--space-3)",
                  color: "var(--color-text-dark)",
                }}
              >
                2. Nature of the Service
              </h2>
              <p>
                WishMint offers an online platform allowing senders to create custom, personalized digital gifts containing photos, text, and voice recordings. Each gift produces a unique web link intended for the designated recipient.
              </p>
            </section>

            <section>
              <h2
                style={{
                  fontFamily: "var(--font-display), serif",
                  fontSize: "var(--type-display-md)",
                  fontWeight: 400,
                  marginBottom: "var(--space-3)",
                  color: "var(--color-text-dark)",
                }}
              >
                3. User Content and Acceptable Use
              </h2>
              <p>
                You retain ownership of all text, images, and audio you submit. By uploading content to WishMint, you grant us a limited, worldwide license solely to host and display the content for the intended recipient.
              </p>
              <p style={{ marginTop: "var(--space-2)" }}>You agree that you will not upload any content that:</p>
              <ul style={{ paddingLeft: "var(--space-6)", listStyleType: "disc", display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
                <li>Infringes any copyright, trademark, or intellectual property rights.</li>
                <li>Contains defamatory, threatening, hateful, or harassing material.</li>
                <li>Contains non-consensual imagery, sexually explicit material, or unlawful content.</li>
              </ul>
              <p style={{ marginTop: "var(--space-2)" }}>
                We reserve the right to immediately remove any gift and terminate access if content violates these standards.
              </p>
            </section>

            <section>
              <h2
                style={{
                  fontFamily: "var(--font-display), serif",
                  fontSize: "var(--type-display-md)",
                  fontWeight: 400,
                  marginBottom: "var(--space-3)",
                  color: "var(--color-text-dark)",
                }}
              >
                4. Payments and Pricing
              </h2>
              <p>
                WishMint operates on a one-time payment of ₹{OFFER_PRICE} for each digital surprise. There are no recurring subscriptions or hidden recurring charges. All fees are clearly displayed before you complete your payment.
              </p>
            </section>

            <section>
              <h2
                style={{
                  fontFamily: "var(--font-display), serif",
                  fontSize: "var(--type-display-md)",
                  fontWeight: 400,
                  marginBottom: "var(--space-3)",
                  color: "var(--color-text-dark)",
                }}
              >
                5. Service Availability and Expiry
              </h2>
              <p>
                We strive for continuous, reliable availability. However, service depends on server availability, third-party hosting partners, and network conditions. Each gift link stays live for 365 days from the date it is sealed.
              </p>
            </section>

            <section>
              <h2
                style={{
                  fontFamily: "var(--font-display), serif",
                  fontSize: "var(--type-display-md)",
                  fontWeight: 400,
                  marginBottom: "var(--space-3)",
                  color: "var(--color-text-dark)",
                }}
              >
                6. Questions and Support
              </h2>
              <p>
                For questions regarding these terms, contact us at: <a href="mailto:hello@wishmint.in" style={{ color: "var(--color-accent)", textDecoration: "underline" }}>hello@wishmint.in</a>.
              </p>
            </section>
          </div>
        </div>
      </main>
      <LandingFooter />
    </div>
  );
}
