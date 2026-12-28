import type { Metadata } from "next";
import Link from "next/link";
import { LandingNav } from "@/components/landing/LandingNav";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { LIST_PRICE, OFFER_PRICE } from "@/lib/config/offer";
import { buildOpenGraph, buildTwitterCard } from "@/lib/seo";
import MessageGenerator from "./MessageGenerator";

const PAGE_PATH = "/birthday-message-generator";
const HERO_IMAGE = "/birthday-message-generator/hero.webp";

const pageDescription =
  "Free birthday message generator: pick who it is for — girlfriend, boyfriend, wife, husband, best friend, mother, father, sister or brother — choose a romantic, emotional, funny or short tone, add their name, and copy a heartfelt birthday message in seconds. No sign-up.";

export const metadata: Metadata = {
  title: "Birthday Message Generator: Heartfelt Wishes You Can Copy Free",
  description: pageDescription,
  alternates: {
    canonical: PAGE_PATH,
  },
  openGraph: buildOpenGraph({
    title: "Birthday Message Generator: Heartfelt Wishes You Can Copy Free | WishMint",
    description: pageDescription,
    url: PAGE_PATH,
    images: [
      {
        url: HERO_IMAGE,
        width: 1200,
        height: 800,
        type: "image/webp",
        alt: "Smartphone with a glowing heart birthday message beside a cake, balloons and a handwritten letter",
      },
    ],
  }),
  twitter: buildTwitterCard({
    title: "Birthday Message Generator: Heartfelt Wishes You Can Copy Free | WishMint",
    description: pageDescription,
    images: [HERO_IMAGE],
  }),
  robots: {
    index: true,
    follow: true,
  },
};

const faqs = [
  {
    q: "Is this birthday message generator free?",
    a: "Yes, completely free. There is no sign-up, no payment and no limit — generate as many birthday messages as you like and copy the one that feels right.",
  },
  {
    q: "How do I write a heartfelt birthday message?",
    a: "Start with their name, add one specific thing you appreciate about them, and end with a wish for their year ahead. The generator above does this structure for you — pick the person and the tone, then personalise the copied message with one memory only the two of you share.",
  },
  {
    q: "What is a good birthday message for a girlfriend or boyfriend?",
    a: "A romantic message that says what they mean to you, not just 'happy birthday'. Choose Girlfriend or Boyfriend with the Romantic tone above for ready messages, or read our birthday surprise guides for a full plan beyond the message.",
  },
  {
    q: "Can I send the message on WhatsApp or Instagram?",
    a: "Yes. Tap 'Copy message' and paste it into WhatsApp, Instagram, or anywhere else. The messages are written to read naturally in a chat, a caption, or a greeting card.",
  },
  {
    q: "How can I make the birthday wish more special than a message?",
    a: `Turn the message into a private WishMint surprise film: up to 25 photos, a voice note of up to two minutes, and your letter inside an interactive film they open on their phone. It is a one-time payment of ₹${OFFER_PRICE} at the launch price (regular ₹${LIST_PRICE}), the private link stays active for 365 days, and you can set it to unlock on their birthday day. No app or account is needed for them.`,
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `https://wishmint.in${PAGE_PATH}#webpage`,
      url: `https://wishmint.in${PAGE_PATH}`,
      name: "Birthday Message Generator: Heartfelt Wishes You Can Copy Free",
      description: pageDescription,
      isPartOf: {
        "@id": "https://wishmint.in/#website",
      },
      about: {
        "@id": "https://wishmint.in/#service",
      },
    },
    {
      "@type": "WebApplication",
      "@id": `https://wishmint.in${PAGE_PATH}#tool`,
      name: "WishMint Birthday Message Generator",
      url: `https://wishmint.in${PAGE_PATH}`,
      applicationCategory: "LifestyleApplication",
      operatingSystem: "Any",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "INR",
      },
    },
    {
      "@type": "FAQPage",
      "@id": `https://wishmint.in${PAGE_PATH}#faq`,
      mainEntity: faqs.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.a,
        },
      })),
    },
  ],
};

const jsonLdString = JSON.stringify(jsonLd).replace(/</g, "\\u003c");

const CSS = `
.bmg-page-root {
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

.bmg-container {
  max-width: 860px;
  margin: 0 auto;
  padding: 0 24px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
}

.bmg-overline-row {
  display: inline-flex;
  align-items: center;
  gap: 12px;
}

.bmg-dash {
  display: inline-block;
  width: 24px;
  height: 2px;
  background: var(--color-accent-strong);
  border-radius: 1px;
  flex-shrink: 0;
}

.bmg-overline {
  font-family: var(--font-ui);
  font-size: 0.8125rem;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--color-accent-strong);
  margin: 0;
}

.bmg-title {
  font-family: var(--font-heading);
  font-size: clamp(2.25rem, 5vw, 3.5rem);
  font-weight: 500;
  color: var(--color-ink-strong);
  line-height: 1.12;
  margin: 0;
  text-wrap: balance;
}

.bmg-lede {
  font-family: var(--font-ui);
  font-size: 1.125rem;
  line-height: 1.7;
  color: var(--color-text-dark);
  margin: 0;
  text-wrap: pretty;
}

.bmg-hero-img {
  width: 100%;
  height: auto;
  border-radius: 24px;
  border: 1px solid var(--color-line);
  box-shadow: var(--shadow-card);
  display: block;
}

.bmg-card {
  background: var(--color-surface);
  border: 1px solid var(--color-line);
  border-radius: 24px;
  box-shadow: var(--shadow-card);
  padding: clamp(24px, 5vw, 44px);
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.bmg-heading {
  font-family: var(--font-heading);
  font-size: clamp(1.625rem, 3.4vw, 2.25rem);
  font-weight: 500;
  color: var(--color-ink-strong);
  line-height: 1.2;
  margin: 0;
  text-wrap: balance;
}

.bmg-text {
  font-family: var(--font-ui);
  font-size: 1rem;
  line-height: 1.7;
  color: var(--color-text-dark);
  margin: 0;
  text-wrap: pretty;
}

.bmg-tool {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.bmg-controls {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.bmg-field {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.bmg-label {
  font-family: var(--font-ui);
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--color-ink-strong);
}

.bmg-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.bmg-chip {
  min-height: 44px;
  padding: 0 18px;
  border-radius: 999px;
  border: 1px solid var(--color-line);
  background: var(--color-fill);
  color: var(--color-text-dark);
  font-family: var(--font-ui);
  font-size: 0.9375rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 200ms var(--ease-default), color 200ms var(--ease-default);
}

.bmg-chip-active {
  background: var(--color-ink-strong);
  border-color: var(--color-ink-strong);
  color: var(--color-cta-text);
  font-weight: 600;
}

.bmg-chip:focus-visible,
.bmg-copy:focus-visible,
.bmg-more:focus-visible,
.bmg-cta-button:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 3px;
}

.bmg-input {
  min-height: 52px;
  padding: 0 18px;
  border-radius: 14px;
  border: 1px solid var(--color-line);
  background: var(--color-fill);
  color: var(--color-text-dark);
  font-family: var(--font-ui);
  font-size: 1rem;
  width: 100%;
  box-sizing: border-box;
}

.bmg-input:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

.bmg-results {
  display: grid;
  grid-template-columns: 1fr;
  gap: 14px;
}

@media (min-width: 720px) {
  .bmg-results {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.bmg-message {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 20px;
  background: var(--color-fill);
  border: 1px solid var(--color-line);
  border-radius: 18px;
}

.bmg-message-text {
  font-family: var(--font-ui);
  font-size: 0.96875rem;
  line-height: 1.65;
  color: var(--color-text-dark);
  margin: 0;
  flex: 1;
}

.bmg-copy {
  align-self: flex-start;
  min-height: 44px;
  padding: 0 20px;
  border-radius: 999px;
  border: 1px solid var(--color-ink-strong);
  background: var(--color-surface);
  color: var(--color-ink-strong);
  font-family: var(--font-ui);
  font-size: 0.9375rem;
  font-weight: 600;
  cursor: pointer;
}

.bmg-actions {
  display: flex;
  justify-content: center;
}

.bmg-more {
  min-height: 52px;
  padding: 0 28px;
  border-radius: 999px;
  border: 1px solid var(--color-line);
  background: var(--color-surface);
  color: var(--color-ink-strong);
  font-family: var(--font-ui);
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
}

.bmg-cta {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: clamp(24px, 5vw, 36px);
  border-radius: 20px;
  background: var(--color-bg-blush);
  border: 1px solid var(--color-line);
  text-align: center;
  align-items: center;
}

.bmg-cta-title {
  font-family: var(--font-heading);
  font-size: clamp(1.5rem, 3.2vw, 2rem);
  font-weight: 500;
  color: var(--color-ink-strong);
  margin: 0;
  text-wrap: balance;
}

.bmg-cta-text {
  font-family: var(--font-ui);
  font-size: 1rem;
  line-height: 1.7;
  color: var(--color-text-dark);
  margin: 0;
  max-width: 560px;
}

.bmg-cta-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 52px;
  padding: 0 28px;
  border-radius: 999px;
  background: var(--color-ink-strong);
  color: var(--color-cta-text);
  border: 1px solid var(--color-ink-strong);
  font-family: var(--font-ui);
  font-size: 1rem;
  font-weight: 600;
  text-decoration: none;
}

.bmg-faq-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.bmg-faq-item {
  padding: 18px 20px;
  background: var(--color-fill);
  border: 1px solid var(--color-line);
  border-radius: 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.bmg-faq-q {
  font-family: var(--font-ui);
  font-size: 1rem;
  font-weight: 600;
  color: var(--color-ink-strong);
  margin: 0;
}

.bmg-faq-a {
  font-family: var(--font-ui);
  font-size: 0.96875rem;
  line-height: 1.65;
  color: var(--color-text-dark);
  margin: 0;
}

.bmg-inline-link {
  color: var(--color-accent-strong);
  font-weight: 600;
}

@media (prefers-reduced-motion: reduce) {
  .bmg-chip {
    transition: none !important;
  }
}
`;

export default function BirthdayMessageGeneratorPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString }}
      />
      <div data-surface="blush">
        <style>{CSS}</style>
        <LandingNav />
        <main id="main-content" tabIndex={-1} className="bmg-page-root">
          <div className="bmg-container">
            <header>
              <div className="bmg-overline-row">
                <span className="bmg-dash" aria-hidden="true" />
                <p className="bmg-overline">Free birthday message generator</p>
              </div>
              <h1 className="bmg-title">
                Say more than &ldquo;Happy Birthday&rdquo;.
              </h1>
              <p className="bmg-lede">
                Pick who the message is for, choose a tone, add their name —
                and get heartfelt birthday messages you can copy in one tap.
                Free, no sign-up, ready for WhatsApp, Instagram or a card.
              </p>
            </header>

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={HERO_IMAGE}
              alt="Smartphone with a glowing heart birthday message beside a cake, balloons and a handwritten letter"
              width={1200}
              height={800}
              className="bmg-hero-img"
            />

            <section className="bmg-card" aria-labelledby="bmg-tool-heading">
              <h2 id="bmg-tool-heading" className="bmg-heading">
                Create your birthday message
              </h2>
              <MessageGenerator />
            </section>

            <section className="bmg-card" aria-labelledby="bmg-tips-heading">
              <h2 id="bmg-tips-heading" className="bmg-heading">
                Make any message feel personal
              </h2>
              <p className="bmg-text">
                The messages above are a starting point. Add one specific
                memory — the trip, the inside joke, the day they showed up
                for you — and a copied message becomes unmistakably yours.
                Our guide on{" "}
                <Link
                  href="/blog/how-to-write-heartfelt-birthday-message"
                  className="bmg-inline-link"
                >
                  how to write a heartfelt birthday message
                </Link>{" "}
                walks through the structure step by step.
              </p>
              <p className="bmg-text">
                Want to go beyond words? See our{" "}
                <Link
                  href="/birthday-surprise-for-girlfriend"
                  className="bmg-inline-link"
                >
                  birthday surprise for your girlfriend
                </Link>
                ,{" "}
                <Link
                  href="/birthday-surprise-for-boyfriend"
                  className="bmg-inline-link"
                >
                  birthday surprise for your boyfriend
                </Link>{" "}
                and{" "}
                <Link
                  href="/birthday-surprise-for-best-friend"
                  className="bmg-inline-link"
                >
                  birthday surprise for your best friend
                </Link>{" "}
                pages, or plan a{" "}
                <Link
                  href="/long-distance-birthday-surprise"
                  className="bmg-inline-link"
                >
                  long-distance birthday surprise
                </Link>{" "}
                if you cannot be there in person. You can start creating in
                the{" "}
                <Link href="/studio" className="bmg-inline-link">
                  WishMint Studio
                </Link>{" "}
                whenever you are ready.
              </p>
            </section>

            <section className="bmg-card" aria-labelledby="bmg-faq-heading">
              <h2 id="bmg-faq-heading" className="bmg-heading">
                Frequently asked questions
              </h2>
              <div className="bmg-faq-list">
                {faqs.map((item) => (
                  <div key={item.q} className="bmg-faq-item">
                    <h3 className="bmg-faq-q">{item.q}</h3>
                    <p className="bmg-faq-a">{item.a}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </main>
        <LandingFooter />
      </div>
    </>
  );
}
