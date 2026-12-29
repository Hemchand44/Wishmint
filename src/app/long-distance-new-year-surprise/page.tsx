import type { Metadata } from "next";
import Link from "next/link";
import { LandingNav } from "@/components/landing/LandingNav";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { LIST_PRICE, OFFER_PRICE } from "@/lib/config/offer";
import en from "@/lib/messages/en.json";
import { buildOpenGraph, buildTwitterCard } from "@/lib/seo";

const PAGE_PATH = "/long-distance-new-year-surprise";
const HERO_IMAGE = "/long-distance-new-year-surprise/hero.webp";

const pageDescription = `A long distance New Year surprise for someone in another city: turn up to 25 photos, a two-minute voice note and a letter into a private WishMint film for ₹${OFFER_PRICE}. The link stays always open and active for 365 days, with no app or account needed for them.`;

export const metadata: Metadata = {
  title: "Long Distance New Year Surprise: A Film They Open on Their Phone",
  description: pageDescription,
  alternates: {
    canonical: PAGE_PATH,
  },
  openGraph: buildOpenGraph({
    title:
      "Long Distance New Year Surprise: A Film They Open on Their Phone | WishMint",
    description: pageDescription,
    url: PAGE_PATH,
    images: [
      {
        url: HERO_IMAGE,
        width: 1200,
        height: 800,
        type: "image/webp",
        alt: "Long distance couple connected by a phone film under New Year fireworks and fairy lights",
      },
    ],
  }),
  twitter: buildTwitterCard({
    title:
      "Long Distance New Year Surprise: A Film They Open on Their Phone | WishMint",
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
    q: "How does a long distance New Year surprise work on WishMint?",
    a: "You add up to 25 photos from your year together, record a voice note of up to two minutes, and write a letter. WishMint turns them into a private film with interactive moments, and you send the link on WhatsApp or Instagram. They open it in their phone browser — no app download and no account needed for them.",
  },
  {
    q: "Can the film unlock at midnight on New Year?",
    a: "No. WishMint does not currently offer a midnight unlock, in their time zone or yours. The film link stays always open, so the moment is in your hands: send the link yourself at the time you want them to open it, whether that is just before midnight in their city or with your first message of the new year.",
  },
  {
    q: "When should I send a long distance New Year surprise?",
    a: "Make the film a day or two early so you are not rushing, then send the private link when it will land best — a quiet moment on 31 December, or as the first thing they open on 1 January. Because the link stays always open and active for 365 days, there is no expiry pressure if their plans change.",
  },
  {
    q: "What can I put inside the film?",
    a: "Up to 25 photos, all 4 themes, a voice note of up to two minutes and a letter in your words. Inside the film they can pop balloons to reveal photos, scratch open a secret message, spin a Promise Wheel for the year ahead, and send you a reply back — you get an email notification when they do.",
  },
  {
    q: "How long does the private link stay active?",
    a: "The private, search-hidden link stays active for 365 days, so they can reopen the film through the whole year ahead, not just on New Year night.",
  },
  {
    q: "How much does it cost, and how do I order?",
    a: `WishMint is a one-time payment of ₹${OFFER_PRICE} at the launch price (regular ₹${LIST_PRICE}), with no subscription. DM 'WISH' to @thewishmint on Instagram, or start creating on wishmint.in.`,
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `https://wishmint.in${PAGE_PATH}#webpage`,
      url: `https://wishmint.in${PAGE_PATH}`,
      name: "Long Distance New Year Surprise: A Film They Open on Their Phone",
      description: pageDescription,
      isPartOf: {
        "@id": "https://wishmint.in/#website",
      },
      about: {
        "@id": "https://wishmint.in/#service",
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
.ld-page-root {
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

.ld-container {
  max-width: 860px;
  margin: 0 auto;
  padding: 0 24px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
}

.ld-overline-row {
  display: inline-flex;
  align-items: center;
  gap: 12px;
}

.ld-dash {
  display: inline-block;
  width: 24px;
  height: 2px;
  background: var(--color-accent-strong);
  border-radius: 1px;
  flex-shrink: 0;
}

.ld-overline {
  font-family: var(--font-ui);
  font-size: 0.8125rem;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--color-accent-strong);
  margin: 0;
}

.ld-title {
  font-family: var(--font-heading);
  font-size: clamp(2.25rem, 5vw, 3.5rem);
  font-weight: 500;
  color: var(--color-ink-strong);
  line-height: 1.12;
  margin: 0;
  text-wrap: balance;
}

.ld-lede {
  font-family: var(--font-ui);
  font-size: 1.125rem;
  line-height: 1.7;
  color: var(--color-text-dark);
  margin: 0;
  text-wrap: pretty;
}

.ld-hero-img {
  width: 100%;
  height: auto;
  border-radius: 24px;
  border: 1px solid var(--color-line);
  box-shadow: var(--shadow-card);
  display: block;
}

.ld-cta-row {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.ld-cta-primary,
.ld-cta-secondary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 52px;
  padding: 0 26px;
  border-radius: 999px;
  font-family: var(--font-ui);
  font-size: 1rem;
  font-weight: 600;
  text-decoration: none;
  transition: transform 200ms var(--ease-default), background-color 200ms var(--ease-default);
}

.ld-cta-primary {
  background: var(--color-ink-strong);
  color: var(--color-cta-text);
  border: 1px solid var(--color-ink-strong);
}

.ld-cta-secondary {
  background: var(--color-surface);
  color: var(--color-ink-strong);
  border: 1px solid var(--color-line);
}

@media (hover: hover) {
  .ld-cta-primary:hover,
  .ld-cta-secondary:hover {
    transform: translateY(-2px);
  }
}

.ld-cta-primary:focus-visible,
.ld-cta-secondary:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 3px;
}

.ld-card {
  background: var(--color-surface);
  border: 1px solid var(--color-line);
  border-radius: 24px;
  box-shadow: var(--shadow-card);
  padding: clamp(24px, 5vw, 44px);
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.ld-heading {
  font-family: var(--font-heading);
  font-size: clamp(1.625rem, 3.4vw, 2.25rem);
  font-weight: 500;
  color: var(--color-ink-strong);
  line-height: 1.2;
  margin: 0;
  text-wrap: balance;
}

.ld-text {
  font-family: var(--font-ui);
  font-size: 1rem;
  line-height: 1.7;
  color: var(--color-text-dark);
  margin: 0;
  text-wrap: pretty;
}

.ld-steps {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.ld-step {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 18px 20px;
  background: var(--color-fill);
  border: 1px solid var(--color-line);
  border-radius: 16px;
}

.ld-step-number {
  flex-shrink: 0;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: var(--color-accent);
  color: var(--color-cta-text);
  font-family: var(--font-ui);
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.ld-step-text {
  font-family: var(--font-ui);
  font-size: 0.96875rem;
  line-height: 1.65;
  color: var(--color-text-dark);
  margin: 0;
}

.ld-step-text strong {
  color: var(--color-ink-strong);
}

.ld-timing-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
}

@media (min-width: 768px) {
  .ld-timing-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.ld-timing-card {
  padding: 22px;
  background: var(--color-fill);
  border: 1px solid var(--color-line);
  border-radius: 18px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.ld-timing-title {
  font-family: var(--font-heading);
  font-size: 1.25rem;
  font-weight: 500;
  color: var(--color-ink-strong);
  margin: 0;
}

.ld-included {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
}

@media (min-width: 640px) {
  .ld-included {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.ld-included li {
  font-family: var(--font-ui);
  font-size: 0.96875rem;
  line-height: 1.6;
  color: var(--color-text-dark);
  padding: 14px 18px;
  background: var(--color-fill);
  border: 1px solid var(--color-line);
  border-radius: 14px;
}

.ld-price {
  font-family: var(--font-heading);
  font-size: clamp(2rem, 4vw, 2.75rem);
  color: var(--color-ink-strong);
  margin: 0;
}

.ld-price-note {
  font-family: var(--font-ui);
  font-size: 0.9375rem;
  color: var(--color-muted);
  margin: 0;
}

.ld-faq-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.ld-faq-item {
  padding: 18px 20px;
  background: var(--color-fill);
  border: 1px solid var(--color-line);
  border-radius: 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ld-faq-q {
  font-family: var(--font-ui);
  font-size: 1rem;
  font-weight: 600;
  color: var(--color-ink-strong);
  margin: 0;
}

.ld-faq-a {
  font-family: var(--font-ui);
  font-size: 0.96875rem;
  line-height: 1.65;
  color: var(--color-text-dark);
  margin: 0;
}

.ld-inline-link {
  color: var(--color-accent-strong);
  font-weight: 600;
}

@media (prefers-reduced-motion: reduce) {
  .ld-cta-primary,
  .ld-cta-secondary {
    transition: none !important;
    transform: none !important;
  }
}
`;

export default function LongDistanceNewYearSurprisePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString }}
      />
      <div data-surface="blush">
        <style>{CSS}</style>
        <LandingNav />
        <main id="main-content" tabIndex={-1} className="ld-page-root">
          <div className="ld-container">
            <header>
              <div className="ld-overline-row">
                <span className="ld-dash" aria-hidden="true" />
                <p className="ld-overline">Long distance New Year surprise</p>
              </div>
              <h1 className="ld-title">
                Naya saal, door se bhi paas.
              </h1>
              <p className="ld-lede">
                A long distance New Year surprise should be more than a
                forwarded &ldquo;Happy New Year&rdquo; message. WishMint
                turns the best photos of your year, your voice and a letter
                into a private film they open on their phone, wherever they
                are ringing in the new year.
              </p>
              <div className="ld-cta-row">
                <a
                  href={en.landing.footer.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ld-cta-primary"
                >
                  DM &lsquo;WISH&rsquo; to order
                </a>
                <Link href="/studio" className="ld-cta-secondary">
                  Create on wishmint.in
                </Link>
              </div>
            </header>

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={HERO_IMAGE}
              alt="Long distance couple connected by a phone film under New Year fireworks and fairy lights"
              width={1200}
              height={800}
              className="ld-hero-img"
            />

            <section className="ld-card" aria-labelledby="ny-how-heading">
              <h2 id="ny-how-heading" className="ld-heading">
                How it works
              </h2>
              <ol className="ld-steps">
                <li className="ld-step">
                  <span className="ld-step-number" aria-hidden="true">
                    1
                  </span>
                  <p className="ld-step-text">
                    <strong>Pick the year in photos.</strong> Choose up to
                    25 photos — trips, small everyday moments, the ones
                    that made this year yours despite the distance.
                  </p>
                </li>
                <li className="ld-step">
                  <span className="ld-step-number" aria-hidden="true">
                    2
                  </span>
                  <p className="ld-step-text">
                    <strong>Add your voice and a letter.</strong> Record a
                    voice note of up to two minutes and write what you want
                    them to carry into the new year.
                  </p>
                </li>
                <li className="ld-step">
                  <span className="ld-step-number" aria-hidden="true">
                    3
                  </span>
                  <p className="ld-step-text">
                    <strong>Seal the film.</strong> All 4 themes are
                    included, with balloon-pop photos, a scratch-open
                    secret message and a Promise Wheel for the year ahead.
                  </p>
                </li>
                <li className="ld-step">
                  <span className="ld-step-number" aria-hidden="true">
                    4
                  </span>
                  <p className="ld-step-text">
                    <strong>Send the private link.</strong> Share it on
                    WhatsApp or Instagram at the moment you choose. They
                    open it in their phone browser — no app download, and
                    no account needed for them. When they reply from inside
                    the film, you get an email notification.
                  </p>
                </li>
              </ol>
            </section>

            <section className="ld-card" aria-labelledby="ny-timing-heading">
              <h2 id="ny-timing-heading" className="ld-heading">
                The link stays always open — the moment is yours
              </h2>
              <p className="ld-text">
                One honest note before you plan around midnight: WishMint
                does not currently unlock a film at midnight, in their time
                zone or yours. The private link stays always open, so you
                control the moment completely — send it just before
                midnight in their city, or as the first thing they open on
                1 January.
              </p>
              <p className="ld-text">
                That also means no stress if their plans shift. The link
                stays active for 365 days, so the film is still there on a
                quiet evening in January, and every time they miss you
                through the year.
              </p>
            </section>

            <section className="ld-card" aria-labelledby="ny-ideas-heading">
              <h2 id="ny-ideas-heading" className="ld-heading">
                Make the night feel shared, not separate
              </h2>
              <p className="ld-text">
                Pair the film with one small shared ritual: the same song
                playing in both cities, a video call while they open it,
                or matching promises on the Promise Wheel that you both
                keep through the year. The surprise lands because it is
                personal, not because it is expensive.
              </p>
              <p className="ld-text">
                Planning a birthday across distance next? Our{" "}
                <Link
                  href="/long-distance-birthday-surprise"
                  className="ld-inline-link"
                >
                  long-distance birthday surprise
                </Link>{" "}
                page covers birthday-day unlock timing in detail. Making
                it for someone specific? See our guides for a{" "}
                <Link href="/birthday-surprise-for-girlfriend" className="ld-inline-link">
                  birthday surprise for your girlfriend
                </Link>
                , a{" "}
                <Link href="/birthday-surprise-for-boyfriend" className="ld-inline-link">
                  birthday surprise for your boyfriend
                </Link>
                , or a{" "}
                <Link href="/birthday-surprise-for-best-friend" className="ld-inline-link">
                  birthday surprise for your best friend
                </Link>
                .
              </p>
            </section>

            <section className="ld-card" aria-labelledby="ny-price-heading">
              <h2 id="ny-price-heading" className="ld-heading">
                What is included
              </h2>
              <ul className="ld-included">
                <li>Up to 25 photos</li>
                <li>All 4 themes</li>
                <li>A voice note of up to two minutes</li>
                <li>A letter in your words</li>
                <li>Balloon Pop photos</li>
                <li>Scratch Secret message</li>
                <li>Promise Wheel for the year ahead</li>
                <li>A reply they can send back, with email notification to you</li>
                <li>Always-open private link, active for 365 days</li>
                <li>No app download or account needed for them</li>
              </ul>
              <p className="ld-price">₹{OFFER_PRICE}</p>
              <p className="ld-price-note">
                Launch price, regular ₹{LIST_PRICE}. One-time payment, no
                subscription.
              </p>
            </section>

            <section className="ld-card" aria-labelledby="ny-faq-heading">
              <h2 id="ny-faq-heading" className="ld-heading">
                Frequently asked questions
              </h2>
              <div className="ld-faq-list">
                {faqs.map((item) => (
                  <div key={item.q} className="ld-faq-item">
                    <h3 className="ld-faq-q">{item.q}</h3>
                    <p className="ld-faq-a">{item.a}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="ld-card" aria-labelledby="ny-cta-heading">
              <h2 id="ny-cta-heading" className="ld-heading">
                Wish nahi, feeling bhejo.
              </h2>
              <p className="ld-text">
                DM &lsquo;WISH&rsquo; to @thewishmint on Instagram to order,
                or start creating your New Year film on wishmint.in.
              </p>
              <div className="ld-cta-row">
                <a
                  href={en.landing.footer.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ld-cta-primary"
                >
                  DM &lsquo;WISH&rsquo; on Instagram
                </a>
                <Link href="/studio" className="ld-cta-secondary">
                  Create on wishmint.in
                </Link>
              </div>
            </section>
          </div>
          <p style={{ textAlign: "center", margin: "8px auto 40px", maxWidth: 640, lineHeight: 1.7 }}>
            Want something free and instant first? Create a{" "}
            <Link href="/new-year" style={{ fontWeight: 700 }}>
              free Happy New Year surprise link
            </Link>{" "}
            with a snowman, card and fireworks — just your name and who it is for.
          </p>
        </main>
        <LandingFooter />
      </div>
    </>
  );
}
