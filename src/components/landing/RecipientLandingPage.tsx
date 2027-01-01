import Link from "next/link";
import { LandingNav } from "@/components/landing/LandingNav";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { LIST_PRICE, OFFER_PRICE } from "@/lib/config/offer";
import en from "@/lib/messages/en.json";

export type RecipientLandingData = {
  path: string;
  overline: string;
  heading: string;
  lede: string;
  heroImage?: { src: string; alt: string };
  ideasHeading: string;
  ideas: { title: string; text: string }[];
  faqs: { q: string; a: string }[];
  related: { href: string; label: string }[];
  /** Studio deep link, e.g. "/studio?occasion=sorry" */
  studioHref?: string;
};

const CSS = `
.rl-root{min-height:100dvh;background:linear-gradient(180deg,#FFFDFB 0%,var(--color-bg) 25%,var(--color-bg-blush) 100%);color:var(--color-text-dark);padding-top:calc(96px + env(safe-area-inset-top,0px));padding-bottom:var(--space-24)}
.rl-container{max-width:860px;margin:0 auto;padding:0 24px;box-sizing:border-box;display:flex;flex-direction:column;gap:var(--space-8)}
.rl-overline-row{display:inline-flex;align-items:center;gap:12px}
.rl-dash{display:inline-block;width:24px;height:2px;background:var(--color-accent-strong);border-radius:1px}
.rl-overline{font-family:var(--font-ui);font-size:.8125rem;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:var(--color-accent-strong);margin:0}
.rl-title{font-family:var(--font-heading);font-size:clamp(2.25rem,5vw,3.5rem);font-weight:500;color:var(--color-ink-strong);line-height:1.12;margin:0;text-wrap:balance}
.rl-lede{font-family:var(--font-ui);font-size:1.125rem;line-height:1.7;color:var(--color-text-dark);margin:0;text-wrap:pretty}
.rl-hero{width:100%;height:auto;border-radius:24px;border:1px solid var(--color-line);box-shadow:var(--shadow-card);display:block}
.rl-cta-row{display:flex;flex-wrap:wrap;gap:12px}
.rl-cta-primary,.rl-cta-secondary{display:inline-flex;align-items:center;justify-content:center;min-height:52px;padding:0 26px;border-radius:999px;font-family:var(--font-ui);font-size:1rem;font-weight:600;text-decoration:none}
.rl-cta-primary{background:var(--color-ink-strong);color:var(--color-cta-text);border:1px solid var(--color-ink-strong)}
.rl-cta-secondary{background:var(--color-surface);color:var(--color-ink-strong);border:1px solid var(--color-line)}
.rl-card{background:var(--color-surface);border:1px solid var(--color-line);border-radius:24px;box-shadow:var(--shadow-card);padding:clamp(24px,5vw,44px);display:flex;flex-direction:column;gap:20px}
.rl-heading{font-family:var(--font-heading);font-size:clamp(1.625rem,3.4vw,2.25rem);font-weight:500;color:var(--color-ink-strong);line-height:1.2;margin:0;text-wrap:balance}
.rl-text{font-family:var(--font-ui);font-size:1rem;line-height:1.7;color:var(--color-text-dark);margin:0;text-wrap:pretty}
.rl-grid{display:grid;grid-template-columns:1fr;gap:16px}
@media(min-width:640px){.rl-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
.rl-item{padding:20px;background:var(--color-fill);border:1px solid var(--color-line);border-radius:16px;display:flex;flex-direction:column;gap:8px}
.rl-item-title{font-family:var(--font-heading);font-size:1.25rem;font-weight:500;color:var(--color-ink-strong);margin:0}
.rl-faq{display:flex;flex-direction:column;gap:16px}
.rl-related{display:flex;flex-wrap:wrap;gap:12px;list-style:none;padding:0;margin:0}
.rl-related a{display:inline-flex;min-height:44px;align-items:center;padding:0 18px;border-radius:999px;border:1px solid var(--color-line);background:var(--color-fill);color:var(--color-accent-strong);font-family:var(--font-ui);font-weight:600;text-decoration:none}
.rl-price{font-family:var(--font-heading);font-size:clamp(2rem,4vw,2.75rem);color:var(--color-ink-strong);margin:0}
`;

export function RecipientLandingPage({ data }: { data: RecipientLandingData }) {
  const isOccasionFilm = Boolean(data.studioHref?.includes("occasion="));
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `https://wishmint.in${data.path}#webpage`,
        url: `https://wishmint.in${data.path}`,
        name: data.heading,
        isPartOf: { "@id": "https://wishmint.in/#website" },
        about: { "@id": "https://wishmint.in/#service" },
      },
      {
        "@type": "FAQPage",
        "@id": `https://wishmint.in${data.path}#faq`,
        mainEntity: data.faqs.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
    ],
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <div data-surface="blush">
        <style>{CSS}</style>
        <LandingNav />
        <main id="main-content" tabIndex={-1} className="rl-root">
          <div className="rl-container">
            <header>
              <div className="rl-overline-row">
                <span className="rl-dash" aria-hidden="true" />
                <p className="rl-overline">{data.overline}</p>
              </div>
              <h1 className="rl-title">{data.heading}</h1>
              <p className="rl-lede">{data.lede}</p>
              {data.heroImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  className="rl-hero"
                  src={data.heroImage.src}
                  alt={data.heroImage.alt}
                  width={1200}
                  height={800}
                  loading="eager"
                />
              ) : null}
              <div className="rl-cta-row">
                <a
                  href={en.landing.footer.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rl-cta-primary"
                >
                  DM &lsquo;WISH&rsquo; to order
                </a>
                <Link href={data.studioHref || "/studio"} className="rl-cta-secondary">
                  Create on wishmint.in
                </Link>
              </div>
            </header>

            <section className="rl-card" aria-labelledby="rl-ideas-heading">
              <h2 id="rl-ideas-heading" className="rl-heading">
                {data.ideasHeading}
              </h2>
              <div className="rl-grid">
                {data.ideas.map((idea) => (
                  <div key={idea.title} className="rl-item">
                    <h3 className="rl-item-title">{idea.title}</h3>
                    <p className="rl-text">{idea.text}</p>
                  </div>
                ))}
              </div>
              <p className="rl-text">
                {isOccasionFilm
                  ? "This film includes up to 25 photos, a voice note of up to two minutes, a letter, a sealed envelope, a memories scrapbook, a gift-box secret and promise, and a reply they can send back with an emoji or a message. You get an email when they reply."
                  : "Every WishMint birthday film includes up to 25 photos, a voice note of up to two minutes, a letter, all 4 themes, and interactive moments — balloon-pop photos, a scratch-off secret message, a promise wheel, and a reply they can send back with an emoji, a message or a voice note. You get an email when they reply."}
              </p>
            </section>

            <section className="rl-card" aria-labelledby="rl-how-heading">
              <h2 id="rl-how-heading" className="rl-heading">
                How it works
              </h2>
              <p className="rl-text">
                Add your photos, record your voice note, and write your
                letter. Preview the film, seal it, and send the private link
                on WhatsApp or Instagram. They open it in their phone browser
                — no app download and no account needed for them.{" "}
                {isOccasionFilm
                  ? "The link stays always open, so they can open it the moment it reaches them."
                  : "Tick the birthday-day option if the film should unlock on their birthday day, or leave it unticked to keep the link always open."}{" "}
                The private link stays active for 365 days.
              </p>
              <p className="rl-price">
                ₹{OFFER_PRICE}{" "}
                <span style={{ fontSize: "1rem", fontFamily: "var(--font-ui)" }}>
                  one-time launch price (regular ₹{LIST_PRICE}), no subscription
                </span>
              </p>
            </section>

            <section className="rl-card" aria-labelledby="rl-faq-heading">
              <h2 id="rl-faq-heading" className="rl-heading">
                Frequently asked questions
              </h2>
              <div className="rl-faq">
                {data.faqs.map((item) => (
                  <div key={item.q} className="rl-item">
                    <h3 className="rl-item-title">{item.q}</h3>
                    <p className="rl-text">{item.a}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="rl-card" aria-labelledby="rl-related-heading">
              <h2 id="rl-related-heading" className="rl-heading">
                {isOccasionFilm ? "More surprise ideas" : "More birthday surprise ideas"}
              </h2>
              <ul className="rl-related">
                {data.related.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href}>{link.label}</Link>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </main>
        <LandingFooter />
      </div>
    </>
  );
}
