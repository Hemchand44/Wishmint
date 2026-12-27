import type { Metadata } from "next";
import Link from "next/link";
import { LandingNav } from "@/components/landing/LandingNav";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { LIST_PRICE, OFFER_PRICE } from "@/lib/config/offer";
import en from "@/lib/messages/en.json";
import { buildOpenGraph, buildTwitterCard } from "@/lib/seo";

const PAGE_PATH = "/long-distance-birthday-surprise";

const pageDescription = `A long distance birthday surprise that opens on their birthday: turn up to 25 photos, a two-minute voice note and a letter into a private WishMint film for ₹${OFFER_PRICE}. No app, no account for them, and the link stays active for 365 days.`;

export const metadata: Metadata = {
  title: "Long Distance Birthday Surprise That Opens on Their Birthday",
  description: pageDescription,
  alternates: {
    canonical: PAGE_PATH,
  },
  openGraph: buildOpenGraph({
    title:
      "Long Distance Birthday Surprise That Opens on Their Birthday | WishMint",
    description: pageDescription,
    url: PAGE_PATH,
  }),
  twitter: buildTwitterCard({
    title:
      "Long Distance Birthday Surprise That Opens on Their Birthday | WishMint",
    description: pageDescription,
  }),
  robots: {
    index: true,
    follow: true,
  },
};

const faqs = [
  {
    q: "How does a long distance birthday surprise work on WishMint?",
    a: "You add up to 25 photos, record a voice note of up to two minutes, and write a letter. WishMint turns them into a private birthday film, and you send the link to them on WhatsApp or Instagram. They open it in their phone browser — no app download and no account needed for them.",
  },
  {
    q: "Can the film unlock on their birthday?",
    a: "Yes, if you tick the birthday-day option while creating it. The film then unlocks on the recipient's birthday day, and if they open the link early they see a countdown envelope instead of the film. If you do not tick that option, the link stays always open and they can watch it as soon as you send it.",
  },
  {
    q: "Does it unlock at midnight in their time zone?",
    a: "No. WishMint does not currently offer a midnight unlock set to the recipient's time zone. The two timing choices are birthday-day unlock, when you tick that option, or an always-open link when you do not. If the exact moment matters, send the link yourself at the time you want them to open it.",
  },
  {
    q: "How long does the private link stay active?",
    a: "The private, search-hidden link stays active for 365 days, so they can reopen and replay the film like a keepsake long after the birthday.",
  },
  {
    q: "How much does it cost?",
    a: `WishMint is a one-time payment of ₹${OFFER_PRICE} at the launch price (regular ₹${LIST_PRICE}), with no subscription. It includes up to 25 photos, all 4 themes, a two-minute voice note and a letter.`,
  },
  {
    q: "How do I order?",
    a: "DM 'WISH' to @thewishmint on Instagram, or start creating on wishmint.in.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `https://wishmint.in${PAGE_PATH}#webpage`,
      url: `https://wishmint.in${PAGE_PATH}`,
      name: "Long Distance Birthday Surprise That Opens on Their Birthday",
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

export default function LongDistanceBirthdaySurprisePage() {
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
                <p className="ld-overline">Long distance birthday surprise</p>
              </div>
              <h1 className="ld-title">
                Door ho, par birthday par paas ho.
              </h1>
              <p className="ld-lede">
                A long distance birthday surprise should feel like you are in
                the room, not like one more &ldquo;HBD&rdquo; text. WishMint
                turns your photos, your voice and a letter into a private
                birthday film they open from a single link — on their
                birthday day if you choose that option, or right away if you
                do not.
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

            <section className="ld-card" aria-labelledby="ld-how-heading">
              <h2 id="ld-how-heading" className="ld-heading">
                How it works
              </h2>
              <ol className="ld-steps">
                <li className="ld-step">
                  <span className="ld-step-number" aria-hidden="true">
                    1
                  </span>
                  <p className="ld-step-text">
                    <strong>Add your memories.</strong> Choose up to 25
                    photos, record a voice note of up to two minutes, and
                    write a letter in your own words.
                  </p>
                </li>
                <li className="ld-step">
                  <span className="ld-step-number" aria-hidden="true">
                    2
                  </span>
                  <p className="ld-step-text">
                    <strong>Pick a theme and seal it.</strong> All 4 themes
                    are included, and you can preview the film before you
                    seal it.
                  </p>
                </li>
                <li className="ld-step">
                  <span className="ld-step-number" aria-hidden="true">
                    3
                  </span>
                  <p className="ld-step-text">
                    <strong>Choose the timing.</strong> Tick the birthday-day
                    option if the film should unlock on their birthday, or
                    leave it unticked to keep the link always open.
                  </p>
                </li>
                <li className="ld-step">
                  <span className="ld-step-number" aria-hidden="true">
                    4
                  </span>
                  <p className="ld-step-text">
                    <strong>Send the private link.</strong> Share it on
                    WhatsApp or Instagram. They open it in their phone
                    browser — no app download, and no account needed for
                    them.
                  </p>
                </li>
              </ol>
            </section>

            <section className="ld-card" aria-labelledby="ld-timing-heading">
              <h2 id="ld-timing-heading" className="ld-heading">
                Birthday-day unlock, or always open — you choose
              </h2>
              <div className="ld-timing-grid">
                <div className="ld-timing-card">
                  <h3 className="ld-timing-title">
                    Birthday-day option ticked
                  </h3>
                  <p className="ld-text">
                    The film unlocks on the recipient&rsquo;s birthday day.
                    If they open the link before that day, they see a
                    countdown envelope instead of the film, so the surprise
                    stays sealed.
                  </p>
                </div>
                <div className="ld-timing-card">
                  <h3 className="ld-timing-title">
                    Birthday-day option not ticked
                  </h3>
                  <p className="ld-text">
                    The link stays always open. They can watch the film as
                    soon as you send it, and reopen it whenever they want
                    while the link is active.
                  </p>
                </div>
              </div>
              <p className="ld-text">
                One honest note: WishMint does not currently unlock at
                midnight in the recipient&rsquo;s time zone. If the exact
                moment matters, send the link yourself at the time you want
                them to open it — the birthday-day option controls the day,
                not a time-zone midnight.
              </p>
            </section>

            <section className="ld-card" aria-labelledby="ld-keepsake-heading">
              <h2 id="ld-keepsake-heading" className="ld-heading">
                A private link they can reopen for 365 days
              </h2>
              <p className="ld-text">
                Every WishMint film lives on a private, search-hidden link
                that stays active for 365 days. It is made only for the
                person receiving it, and they can replay it like a keepsake
                long after the birthday — your photos, your voice and your
                letter, whenever they miss you.
              </p>
              <p className="ld-text">
                Planning the wider celebration too? Start with our{" "}
                <Link
                  href="/blog/long-distance-birthday-surprise-ideas"
                  className="ld-inline-link"
                >
                  15 long-distance birthday surprise ideas
                </Link>
                , then turn your favourite one into the film itself.
              </p>
              <p className="ld-text">
                Making it for someone specific? See our guides for a{" "}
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

            <section className="ld-card" aria-labelledby="ld-price-heading">
              <h2 id="ld-price-heading" className="ld-heading">
                What is included
              </h2>
              <ul className="ld-included">
                <li>Up to 25 photos</li>
                <li>All 4 themes</li>
                <li>A voice note of up to two minutes</li>
                <li>A letter in your words</li>
                <li>Birthday-day unlock, or an always-open link</li>
                <li>Private link active for 365 days</li>
                <li>No app download for them</li>
                <li>No account needed for them</li>
                <li>Balloon-pop photos and a scratch-off secret message</li>
                <li>A promise wheel and a reply they can send back</li>
              </ul>
              <p className="ld-price">₹{OFFER_PRICE}</p>
              <p className="ld-price-note">
                Launch price, regular ₹{LIST_PRICE}. One-time payment, no
                subscription.
              </p>
            </section>

            <section className="ld-card" aria-labelledby="ld-faq-heading">
              <h2 id="ld-faq-heading" className="ld-heading">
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

            <section className="ld-card" aria-labelledby="ld-cta-heading">
              <h2 id="ld-cta-heading" className="ld-heading">
                Wish nahi, feeling bhejo.
              </h2>
              <p className="ld-text">
                DM &lsquo;WISH&rsquo; to @thewishmint on Instagram to order,
                or start creating your film on wishmint.in.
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
        </main>
        <LandingFooter />
      </div>
    </>
  );
}
