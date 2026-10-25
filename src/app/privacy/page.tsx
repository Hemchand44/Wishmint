import type { Metadata } from "next";
import { LandingNav } from "@/components/landing/LandingNav";
import { LandingFooter } from "@/components/landing/LandingFooter";

export const metadata: Metadata = {
  title: "Privacy Policy | WishMint",
  description:
    "Learn how WishMint protects your privacy, manages uploaded photos and voice notes, and secures private surprise gift links.",
  alternates: {
    canonical: "/privacy",
  },
  openGraph: {
    title: "Privacy Policy | WishMint",
    description:
      "Learn how WishMint protects your privacy, manages uploaded photos and voice notes, and secures private surprise gift links.",
    url: "/privacy",
  },
};

export default function PrivacyPage() {
  return (
    <>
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
          {/* Overline & Heading */}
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
              Legal & Transparency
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
              Privacy Policy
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
                1. What WishMint Does
              </h2>
              <p>
                WishMint (&quot;we&quot;, &quot;our&quot;, or &quot;us&quot;) provides a platform for creating private, personalized digital surprise films and messages for birthdays, anniversaries, and personal celebrations. Each surprise is delivered through a private, unguessable link created specifically for your recipient.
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
                2. Information We Collect
              </h2>
              <p>
                When you create a digital surprise on WishMint, you voluntarily provide:
              </p>
              <ul style={{ paddingLeft: "var(--space-6)", listStyleType: "disc", display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
                <li><strong>Gift Details:</strong> Recipient name, relationship, birthday/occasion date, and tone preferences.</li>
                <li><strong>Memory Prompts & Letter:</strong> Stories, memories, and personal letter text you write or customize.</li>
                <li><strong>User-Uploaded Media:</strong> Photographs and voice recordings you upload to include in the experience.</li>
                <li><strong>Transactional Metadata:</strong> Payment status and transaction reference identifiers (payment card details are processed directly by our secure payment gateway and are never stored on our servers).</li>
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
                3. Privacy of Your Photos and Voice Notes
              </h2>
              <p>
                Your personal memories, photographs, and voice notes are never publicly indexed, searched, or made available in any public directory.
              </p>
              <ul style={{ paddingLeft: "var(--space-6)", listStyleType: "disc", display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
                <li>Surprise pages are configured with strict <code>noindex, nofollow</code> robot instructions and <code>X-Robots-Tag: noindex, nofollow</code> response headers so search engines do not index them.</li>
                <li>Social media preview links show only a spoiler-free envelope to protect the recipient&apos;s surprise until they choose to open it.</li>
                <li>Media files are hosted securely with cryptographic public IDs and are never shared with third-party advertisers.</li>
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
                4. Data Retention and Expiration
              </h2>
              <p>
                Gifts are retained based on the tier chosen at creation:
              </p>
              <ul style={{ paddingLeft: "var(--space-6)", listStyleType: "disc", display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
                <li><strong>Basic:</strong> Active for 30 days from creation.</li>
                <li><strong>Premium:</strong> Active for 365 days from creation.</li>
                <li><strong>Deluxe:</strong> Kept active indefinitely unless deletion is requested.</li>
              </ul>
              <p style={{ marginTop: "var(--space-3)" }}>
                Once a gift expires, the link ceases to open and its associated media is scheduled for permanent deletion from our storage.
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
                5. Your Rights and Deletion Requests
              </h2>
              <p>
                Whether you are the sender who created a gift or the recipient who received one, you have the right to request immediate deletion of the gift and all associated media. Send an email with the gift URL to <a href="mailto:hello@wishmint.in" style={{ color: "var(--color-accent)", textDecoration: "underline" }}>hello@wishmint.in</a> and our team will permanently remove it within 48 hours.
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
                6. Contact
              </h2>
              <p>
                For questions regarding this policy or your personal data, contact us at: <a href="mailto:hello@wishmint.in" style={{ color: "var(--color-accent)", textDecoration: "underline" }}>hello@wishmint.in</a>.
              </p>
            </section>
          </div>
        </div>
      </main>
      <LandingFooter />
    </>
  );
}
