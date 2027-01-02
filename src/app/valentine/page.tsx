import type { Metadata } from "next";
import Link from "next/link";
import { buildOpenGraph, buildTwitterCard } from "@/lib/seo";
import { nyHand, nyScript } from "../new-year/fonts";

const PAGE_PATH = "/valentine";
const STUDIO_PATH = "/studio?occasion=valentine";
const HERO_IMAGE = "/valentine/hero.webp";

const pageDescription =
  "Send a free Valentine surprise link: make a film from 25 photos, a voice note and a letter, ending with 'Will you be my Valentine?' No payment, 365 days.";

export const metadata: Metadata = {
  title: "Free Valentine Surprise Link & Film With Photos",
  keywords: [
    "free valentine film",
    "free valentine surprise link",
    "valentine film with photos and voice",
    "will you be my valentine link",
    "valentine surprise for girlfriend",
    "valentine surprise for boyfriend",
    "long distance valentine gift",
    "free valentine gift online",
    "digital valentine gift",
    "valentine wish link",
    "online valentine card free",
  ],
  description: pageDescription,
  alternates: { canonical: PAGE_PATH },
  openGraph: buildOpenGraph({
    title: "Free Valentine Surprise Link & Film With Photos | WishMint",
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
    title: "Free Valentine Surprise Link & Film With Photos | WishMint",
    description: pageDescription,
    images: [HERO_IMAGE],
  }),
  robots: { index: true, follow: true },
};

const faqs = [
  {
    q: "Can I make a free Valentine film with photos and voice?",
    a: "Yes. In WishMint Studio you can make a free Valentine film from up to 25 of your photos, a two-minute voice note and a letter, ending with a 'Will you be my Valentine?' finale. It is sealed in a private link that stays active for 365 days, with no payment.",
  },
  {
    q: "Can I send a free 'Will you be my Valentine' link?",
    a: "Yes. Make the free Valentine film in Studio and you get a private surprise link to send on WhatsApp or anywhere. Your partner opens it in their phone browser — photos, your voice and your letter play through, and it ends by asking 'Will you be my Valentine?' with a reply option. No payment and no app for them.",
  },
  {
    q: "Is the Valentine film really free?",
    a: "Yes, completely free. There is no payment step for the Valentine film in Studio and no subscription. Birthday, sorry and anniversary films are paid; the Valentine film is free.",
  },
  {
    q: "Where do I make the Valentine film?",
    a: "The film is made only in WishMint Studio. This page explains how it works; tap 'Make free Valentine film' and Studio opens with the Valentine occasion ready.",
  },
  {
    q: "What does my partner see when they open the film link?",
    a: "A shy panda with a little question, a sealed envelope, your note with your voice, a memories scrapbook of your photos, a gift box hiding a secret line, your letter, and finally the big question — 'Will you be my Valentine?' They can reply back to you from the film.",
  },
  {
    q: "We are in different cities. Will this still work?",
    a: "Yes. The film travels as a private link, so distance does not matter. It is made for long-distance Valentine wishes — send it on 14 February or any day of Valentine week, on WhatsApp or anywhere else.",
  },
  {
    q: "How long does my Valentine film link keep working?",
    a: "The private film link stays active for 365 days. It opens in their phone browser — no app to install and no account needed for them.",
  },
  {
    q: "What do I need to make the film?",
    a: "Up to 25 photos of the two of you, a voice note of up to two minutes recorded in the browser, and a letter. If words are hard, the built-in letter helper can draft it from your answers.",
  },
  {
    q: "Can they reply or send one back?",
    a: "Yes. The film ends with a reply, so they can answer the big question and send a line back to you. They can also make their own free Valentine film in Studio and send it to you.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `https://wishmint.in${PAGE_PATH}#webpage`,
      url: `https://wishmint.in${PAGE_PATH}`,
      name: "Free Valentine Surprise Link & Film With Photos",
      description: pageDescription,
      isPartOf: { "@id": "https://wishmint.in/#website" },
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

const h2Style = {
  fontFamily: "var(--ny-script), cursive",
  fontSize: 38,
  fontWeight: 700,
  margin: "0 0 16px",
} as const;

const bodyStyle = { lineHeight: 1.7, color: "#6d2444", margin: "0 0 14px" } as const;

const ctaStyle = {
  display: "inline-block",
  background: "#b83a6e",
  color: "#fff",
  fontWeight: 700,
  textDecoration: "none",
  padding: "13px 24px",
  borderRadius: 999,
  fontSize: 17,
} as const;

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
            Free film · No payment · Private link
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
            A free Valentine film from your photos, voice and letter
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
          <p style={{ ...bodyStyle, fontSize: 18, maxWidth: 640 }}>
            Turn up to 25 of your photos, a two-minute voice note and a letter
            into a little Valentine film that ends with the big question:
            &ldquo;Will you be my Valentine?&rdquo; The film is completely
            free and is made in WishMint Studio.
          </p>
          <Link href={STUDIO_PATH} style={ctaStyle}>
            Make free Valentine film
          </Link>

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
            <h2 style={h2Style}>What is the free Valentine film?</h2>
            <p style={bodyStyle}>
              It is a private, personal film made from your own memories — not
              a forwarded card and not a template with only names changed.
              Your photos become a memories scrapbook, your voice plays at the
              tender moment, and your letter carries the words you actually
              mean. The film is sealed in a private link that stays active for
              365 days, and making it costs nothing: there is no payment step
              for the Valentine film.
            </p>
            <p style={bodyStyle}>
              It suits a girlfriend, a boyfriend, a spouse, or the person you
              have been meaning to ask. If you are in different cities, the
              link reaches them in seconds on WhatsApp — courier gifts miss
              dates, a link never does.
            </p>
          </section>

          <section style={{ marginTop: 44 }}>
            <h2 style={h2Style}>How to make it, step by step</h2>
            <ol
              style={{
                lineHeight: 1.9,
                fontSize: 16,
                color: "#6d2444",
                paddingLeft: 22,
                margin: "0 0 18px",
              }}
            >
              <li>Open Studio with the Valentine occasion ready.</li>
              <li>Answer a few small questions — how you met, a favourite memory, what your heart wants to say.</li>
              <li>Add up to 25 photos and record a voice note of up to two minutes.</li>
              <li>Write your letter, or let the letter helper draft it from your answers.</li>
              <li>Seal the film free and share the private link on WhatsApp or anywhere.</li>
            </ol>
            <Link href={STUDIO_PATH} style={ctaStyle}>
              Make free Valentine film
            </Link>
          </section>

          <section style={{ marginTop: 44 }}>
            <h2 style={h2Style}>What is inside the film?</h2>
            <ul
              style={{
                lineHeight: 1.9,
                fontSize: 16,
                color: "#6d2444",
                paddingLeft: 20,
                margin: 0,
              }}
            >
              <li>A shy panda who has a little question to ask</li>
              <li>A sealed envelope with a red wax seal</li>
              <li>Your note, with your own voice playing beside it</li>
              <li>A memories scrapbook of your photos, polaroid by polaroid</li>
              <li>A gift box hiding a secret line and a promise</li>
              <li>Your letter, then the big question finale and their reply</li>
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
            <h2 style={{ ...h2Style, margin: "0 0 12px" }}>
              Ready when your heart is
            </h2>
            <p style={{ ...bodyStyle, margin: "0 0 16px" }}>
              Valentine week is short and 14 February comes fast. Make the
              film free in Studio now and send the private link whenever the
              moment feels right.
            </p>
            <Link href={STUDIO_PATH} style={ctaStyle}>
              Make free Valentine film
            </Link>
          </section>

          <section style={{ marginTop: 44 }}>
            <h2 style={h2Style}>Questions, answered</h2>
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
            <h2 style={h2Style}>More ways to make them feel it</h2>
            <p style={bodyStyle}>
              Planning beyond Valentine? See our{" "}
              <Link href="/birthday-surprise-for-girlfriend" style={{ color: "#b83a6e", fontWeight: 600 }}>
                birthday surprise for girlfriend
              </Link>
              ,{" "}
              <Link href="/birthday-surprise-for-boyfriend" style={{ color: "#b83a6e", fontWeight: 600 }}>
                birthday surprise for boyfriend
              </Link>
              ,{" "}
              <Link href="/anniversary-surprise" style={{ color: "#b83a6e", fontWeight: 600 }}>
                anniversary surprise
              </Link>{" "}
              and{" "}
              <Link href="/sorry-surprise" style={{ color: "#b83a6e", fontWeight: 600 }}>
                sorry surprise
              </Link>{" "}
              pages. For Valentine, the film is free — make it in{" "}
              <Link href={STUDIO_PATH} style={{ color: "#b83a6e", fontWeight: 600 }}>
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
        <Link href={STUDIO_PATH} style={{ color: "#b83a6e" }}>
          Make free Valentine film
        </Link>
      </footer>
    </>
  );
}
