import type { Metadata } from "next";
import { LandingNav } from "@/components/landing/LandingNav";
import { LandingFooter } from "@/components/landing/LandingFooter";

export const metadata: Metadata = {
  title: "Cancellation & Refund Policy | WishMint",
  description:
    "Learn about WishMint's refund policy, resolution timelines, and digital surprise satisfaction commitments.",
  alternates: {
    canonical: "/refund",
  },
  openGraph: {
    title: "Cancellation & Refund Policy | WishMint",
    description:
      "Learn about WishMint's refund policy, resolution timelines, and digital surprise satisfaction commitments.",
    url: "/refund",
  },
};

export default function RefundPage() {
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
              Customer Care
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
              Cancellation & Refund Policy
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
                1. Custom Digital Goods
              </h2>
              <p>
                WishMint surprises are personalized digital experiences generated on-demand specifically for your recipient. Because digital links, letters, and custom media processing are instantly completed upon sealing your gift, we do not offer unconditional refunds for changes of mind.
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
                2. Eligibility for Refunds
              </h2>
              <p>
                We stand behind the quality and reliability of our platform. You are fully eligible for a full refund or free re-issuance under any of the following circumstances:
              </p>
              <ul style={{ paddingLeft: "var(--space-6)", listStyleType: "disc", display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
                <li><strong>Technical Failure:</strong> The generated gift link fails to load or open on standard modern browsers due to a platform outage or server failure.</li>
                <li><strong>Media Inaccessibility:</strong> Uploaded photographs or voice notes fail to play or display properly due to a verified hosting fault.</li>
                <li><strong>Duplicate Billing:</strong> An accidental duplicate charge occurs during the checkout process.</li>
              </ul>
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
                3. How to Request a Refund
              </h2>
              <p>
                To request a refund or report a technical issue:
              </p>
              <ol style={{ paddingLeft: "var(--space-6)", display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
                <li>Email us at <a href="mailto:hello@wishmint.in" style={{ color: "var(--color-accent)", textDecoration: "underline" }}>hello@wishmint.in</a> within 7 days of purchase.</li>
                <li>Include your transaction reference ID, payment email, and the generated surprise link URL.</li>
                <li>Briefly describe the technical issue encountered.</li>
              </ol>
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
                4. Refund Processing Timeline
              </h2>
              <p>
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
