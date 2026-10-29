import type { Metadata } from "next";
import { LandingNav } from "@/components/landing/LandingNav";
import { LandingFooter } from "@/components/landing/LandingFooter";

export const metadata: Metadata = {
  title: "Contact Us | WishMint",
  description:
    "Get in touch with the WishMint support team. Reach out for gift assistance, technical help, or feedback.",
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    title: "Contact Us | WishMint",
    description:
      "Get in touch with the WishMint support team. Reach out for gift assistance, technical help, or feedback.",
    url: "/contact",
  },
};

export default function ContactPage() {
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
              Support & Help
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
              Contact Us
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
              We are here to ensure your digital surprise is unforgettable.
            </p>
          </div>

          <div
            style={{
              fontFamily: "var(--font-ui)",
              fontSize: "var(--type-ui-md)",
              lineHeight: 1.75,
              display: "flex",
              flexDirection: "column",
              gap: "var(--space-8)",
              opacity: 0.85,
            }}
          >
            {/* Direct Contact Card */}
            <div
              style={{
                padding: "var(--space-8)",
                borderRadius: "var(--radius-lg)",
                border: "1px solid var(--color-border)",
                background: "rgba(255,255,255,0.025)",
                display: "flex",
                flexDirection: "column",
                gap: "var(--space-4)",
              }}
            >
              <h2
                style={{
                  fontFamily: "var(--font-display), serif",
                  fontSize: "var(--type-display-md)",
                  fontWeight: 400,
                  margin: 0,
                  color: "var(--color-text-dark)",
                }}
              >
                Direct Support
              </h2>
              <p style={{ margin: 0 }}>
                Whether you need help retrieving a link, have a question about custom letter generation, or want to report an issue, write to us directly:
              </p>
              <div>
                <a
                  href="mailto:hello@wishmint.in"
                  style={{
                    fontFamily: "var(--font-ui)",
                    fontSize: "var(--type-ui-md)",
                    fontWeight: 500,
                    color: "var(--color-accent)",
                    textDecoration: "underline",
                    letterSpacing: "0.02em",
                  }}
                >
                  hello@wishmint.in
                </a>
              </div>
              <p
                style={{
                  fontSize: "var(--type-ui-sm)",
                  color: "var(--color-text-dark)",
                  opacity: 0.5,
                  margin: 0,
                }}
              >
                Standard response time: within 24 to 48 business hours.
              </p>
            </div>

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
                Common Inquiries
              </h2>
              <ul style={{ paddingLeft: "var(--space-6)", listStyleType: "disc", display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
                <li>
                  <strong>Recovering a Link:</strong> If you lost the private link to your sealed gift, email us with the recipient name and payment email address.
                </li>
                <li>
                  <strong>Gift Deletion:</strong> If you want a gift taken offline early and all media deleted permanently, email us the gift link.
                </li>
                <li>
                  <strong>Payment Assistance:</strong> For any checkout, UPI, or card payment verification queries.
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
