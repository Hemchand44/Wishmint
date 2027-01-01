import type { Metadata } from "next";
import Link from "next/link";
import { buildOpenGraph, buildTwitterCard } from "@/lib/seo";
import ValentineCreator from "./ValentineCreator";
import { nyHand, nyScript } from "../new-year/fonts";

const PAGE_PATH = "/valentine";
const HERO_IMAGE = "/valentine/hero.webp";

const pageDescription = "Free Valentine surprise link + free Valentine film: up to 25 photos, a voice note and a letter, no payment. Send a heart they fill with petals.";

export const metadata: Metadata = {
  title: "Free Valentine Surprise Link & Free Valentine Film",
  keywords: [
    "valentine surprise",
    "free valentine film",
    "valentine film with photos and voice",
    "free valentine gift online",
    "valentine wish link",
    "online valentine card free",
    "valentine surprise for girlfriend",
    "valentine surprise for boyfriend",
    "long distance valentine gift",
    "digital valentine gift",
  ],
  description: pageDescription,
  alternates: { canonical: PAGE_PATH },
  openGraph: buildOpenGraph({
    title: "Free Valentine Surprise Link & Free Valentine Film | WishMint",
    description: pageDescription,
    url: PAGE_PATH,
    images: [
      {
        url: HERO_IMAGE,
        width: 1200,
        height: 800,
        type: "image/webp",
        alt: "A young couple smiling at a phone with a glowing pink heart between them and rose petals falling",
      },
    ],
  }),
  twitter: buildTwitterCard({
    title: "Free Valentine Surprise Link & Free Valentine Film | WishMint",
    description: pageDescription,
    images: [HERO_IMAGE],
  }),
  robots: { index: true, follow: true },
};

const faqs = [
  {
    q: "Is the Valentine surprise really free?",
    a: "Yes, completely free. There is no sign-up and no payment. Add your name, their name and a small message if you like, then share the link on WhatsApp or anywhere else.",
  },
  {
    q: "Can I make a free Valentine film with photos and voice?",
    a: "Yes. In WishMint Studio you can make a free Valentine film from up to 25 of your photos, a two-minute voice note and a letter, ending with a 'Will you be my Valentine?' finale. It is sealed in a private link that stays active for 365 days, with no payment.",
  },
  {
    q: "What does my partner see when they open the link?",
    a: "A sealed envelope with their name on it. Inside is a little journey: they tap to fill a heart with petals, pop five hearts to reveal five reasons, scratch open a secret line from you, pick a promise you owe them, and finally read your letter. They can reply with an emoji and a line back.",
  },
  {
    q: "How do I send a Valentine wish link on WhatsApp?",
    a: "Add both names, tap Create, and use the WhatsApp share button. The link opens in their phone browser — no app to install and no account needed for them.",
  },
  {
    q: "We are in different cities. Will this still work?",
    a: "Yes. The surprise travels as a private link, so distance does not matter. It is made for long-distance Valentine wishes — send it on 14 February or any day of Valentine week.",
  },
  {
    q: "Can they send one back?",
    a: "Yes. After the letter they can reply to you and get a 'Send one back — free' button, so the surprise can travel both ways in seconds.",
  },
  {
    q: "How long does my Valentine link keep working?",
    a: "The link carries both names and your message inside it, so it keeps opening as long as wishmint.in is online. There is no expiry date and nothing to renew.",
  },
  {
    q: "What if I want something more personal?",
    a: "Make the free WishMint Valentine film from up to 25 of your photos, a two-minute voice note and a letter, sealed in a private link that stays active for 365 days — completely free, no payment and no subscription.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `https://wishmint.in${PAGE_PATH}#webpage`,
      url: `https://wishmint.in${PAGE_PATH}`,
      name: "Free Valentine Surprise Link & Free Valentine Film",
      description: pageDescription,
      isPartOf: { "@id": "https://wishmint.in/#website" },
    },
    {
      "@type": "WebApplication",
      "@id": `https://wishmint.in${PAGE_PATH}#tool`,
      name: "WishMint Valentine Surprise",
      url: `https://wishmint.in${PAGE_PATH}`,
      applicationCategory: "LifestyleApplication",
      operatingSystem: "Any",
      offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
    },
    {
      "@type": "FAQPage",
      "@id": `https://wishmint.in${PAGE_PATH}#faq`,
      mainEntity: faqs.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      })),
    },
  ],
};

export default function ValentinePage() {
  return (
    <>
      <header
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          padding: "18px 20px",
          zIndex: 2,
        }}
      >
        <Link
          href="/"
          style={{ color: "#b83a6e", fontWeight: 800, textDecoration: "none", fontSize: 20 }}
        >
          WishMint
        </Link>
      </header>
      <main
        className={`${nyScript.variable} ${nyHand.variable}`}
        style={{
          minHeight: "100dvh",
          background:
            "linear-gradient(180deg, #fff5f8 0%, #ffe3ee 55%, #ffd3e4 100%)",
          color: "#43182b",
          padding: "110px 20px 72px",
        }}
      >
        <div style={{ maxWidth: 760, margin: "0 auto" }}>
          <p
            style={{
              letterSpacing: "0.16em",
              textTransform: "uppercase",
              fontSize: 13,
              fontWeight: 700,
              color: "#b83a6e",
              margin: "0 0 14px",
            }}
          >
            Free · No sign-up · 10 seconds
          </p>
          <h1
            style={{
              fontFamily: "var(--ny-script), cursive",
              fontSize: "clamp(2.8rem, 8vw, 4.6rem)",
              lineHeight: 1.12,
              margin: "0 0 16px",
              fontWeight: 700,
            }}
          >
            Send a Valentine surprise they fill with petals
          </h1>
          <p
            style={{
              fontFamily: "var(--ny-hand), cursive",
              fontSize: 27,
              color: "#b83a6e",
              margin: "0 0 18px",
            }}
          >
            Because some feelings deserve more than a forwarded image.
          </p>
          <p
            style={{
              fontSize: 18,
              lineHeight: 1.6,
              color: "#6d2444",
              margin: "0 0 30px",
              maxWidth: 620,
            }}
          >
            Your name, their name, one small message and a secret line — one
            link. Inside it waits a little journey made only for them.
          </p>

          <ValentineCreator />

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={HERO_IMAGE}
            alt="A young couple smiling at a phone with a glowing pink heart between them and rose petals falling"
            width={1200}
            height={800}
            loading="lazy"
            style={{
              width: "100%",
              height: "auto",
              borderRadius: 24,
              marginTop: 36,
              display: "block",
            }}
          />

          <section style={{ marginTop: 44 }}>
            <h2
              style={{
                fontFamily: "var(--ny-script), cursive",
                fontSize: 38,
                fontWeight: 700,
                margin: "0 0 16px",
              }}
            >
              What is inside the surprise?
            </h2>
            <ul
              style={{
                lineHeight: 1.9,
                fontSize: 16,
                color: "#6d2444",
                paddingLeft: 20,
                margin: 0,
              }}
            >
              <li>A sealed envelope with their name on it</li>
              <li>Tap by tap, petals fill an empty heart</li>
              <li>Five hearts to pop — five reasons you love them</li>
              <li>A scratch card hiding your secret line</li>
              <li>A promise they pick, then your letter as the finale</li>
              <li>A reply back to you, plus a free “send one back” button</li>
            </ul>
          </section>

          <section
            style={{
              marginTop: 44,
              background: "rgba(255,255,255,0.65)",
              border: "1px solid rgba(184,58,110,0.25)",
              borderRadius: 24,
              padding: "28px 24px",
            }}
          >
            <h2
              style={{
                fontFamily: "var(--ny-script), cursive",
                fontSize: 38,
                fontWeight: 700,
                margin: "0 0 12px",
              }}
            >
              Want the full film? It&rsquo;s free
            </h2>
            <p style={{ lineHeight: 1.7, color: "#6d2444", margin: "0 0 16px" }}>
              Go beyond the link: make a free Valentine film from up to 25 of
              your photos, a two-minute voice note and a letter, ending with a
              &ldquo;Will you be my Valentine?&rdquo; finale. No payment — the
              private film link stays active for 365 days.
            </p>
            <Link
              href="/studio?occasion=valentine"
              style={{
                display: "inline-block",
                background: "#b83a6e",
                color: "#fff",
                fontWeight: 700,
                textDecoration: "none",
                padding: "12px 22px",
                borderRadius: 999,
              }}
            >
              Make the free Valentine film
            </Link>
          </section>

          <section style={{ marginTop: 44 }}>
            <h2
              style={{
                fontFamily: "var(--ny-script), cursive",
                fontSize: 38,
                fontWeight: 700,
                margin: "0 0 16px",
              }}
            >
              Questions, answered
            </h2>
            {faqs.map((item) => (
              <div key={item.q} style={{ marginBottom: 20 }}>
                <h3 style={{ fontSize: 18, margin: "0 0 6px" }}>{item.q}</h3>
                <p style={{ margin: 0, lineHeight: 1.65, color: "#6d2444" }}>
                  {item.a}
                </p>
              </div>
            ))}
          </section>

          <section style={{ marginTop: 44 }}>
            <h2
              style={{
                fontFamily: "var(--ny-script), cursive",
                fontSize: 38,
                fontWeight: 700,
                margin: "0 0 16px",
              }}
            >
              A Valentine gift for long-distance hearts
            </h2>
            <p style={{ lineHeight: 1.7, color: "#6d2444", margin: "0 0 14px" }}>
              Courier gifts miss dates; a link never does. This free Valentine
              surprise reaches your girlfriend or boyfriend in another city in
              seconds, and it feels personal because the heart carries their
              name and the letter carries your words.
            </p>
            <p style={{ lineHeight: 1.7, color: "#6d2444", margin: 0 }}>
              Planning more? See our{" "}
              <Link
                href="/birthday-surprise-for-girlfriend"
                style={{ color: "#b83a6e", fontWeight: 600 }}
              >
                birthday surprise for girlfriend
              </Link>
              ,{" "}
              <Link
                href="/birthday-surprise-for-boyfriend"
                style={{ color: "#b83a6e", fontWeight: 600 }}
              >
                birthday surprise for boyfriend
              </Link>{" "}
              and{" "}
              <Link
                href="/anniversary-surprise"
                style={{ color: "#b83a6e", fontWeight: 600 }}
              >
                anniversary surprise
              </Link>{" "}
              pages — or make the full Valentine film free from your photos and voice note in{" "}
              <Link href="/studio?occasion=valentine" style={{ color: "#b83a6e", fontWeight: 600 }}>
                WishMint Studio
              </Link>
              .
            </p>
          </section>
        </div>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
      </main>
      <footer
        style={{
          background: "#ffe3ee",
          color: "#6d2444",
          padding: "24px 20px",
          textAlign: "center",
          fontSize: 14,
        }}
      >
        <Link href="/" style={{ color: "#b83a6e" }}>
          WishMint
        </Link>{" "}
        ·{" "}
        <Link href="/studio?occasion=valentine" style={{ color: "#b83a6e" }}>
          Make the free Valentine film
        </Link>
      </footer>
    </>
  );
}
