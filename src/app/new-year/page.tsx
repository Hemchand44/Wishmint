import type { Metadata } from "next";
import Link from "next/link";
import { buildOpenGraph, buildTwitterCard } from "@/lib/seo";
import NewYearCreator from "./NewYearCreator";
import { nyHand, nyScript } from "./fonts";

const PAGE_PATH = "/new-year";
const HERO_IMAGE = "/new-year/hero.webp";

const pageDescription =
  "Create a free Happy New Year surprise link in seconds — an online New Year card with snowfall, a snowman, balloon pop wishes and fireworks. Add your name, pick girlfriend, best friend or family, and share on WhatsApp. No sign-up, no payment.";

export const metadata: Metadata = {
  title: "Free Happy New Year Surprise Link & Online Card — Create in Seconds",
  keywords: [
    "happy new year surprise",
    "new year wish link",
    "happy new year card online free",
    "new year wishes for girlfriend",
    "new year wishes for best friend",
    "free new year greeting card",
    "happy new year wishes link",
  ],
  description: pageDescription,
  alternates: { canonical: PAGE_PATH },
  openGraph: buildOpenGraph({
    title: "Free Happy New Year Surprise Link | WishMint",
    description: pageDescription,
    url: PAGE_PATH,
    images: [
      {
        url: HERO_IMAGE,
        width: 960,
        height: 640,
        type: "image/webp",
        alt: "A cheerful snowman beside a glowing New Year greeting card under snowfall and fireworks",
      },
    ],
  }),
  twitter: buildTwitterCard({
    title: "Free Happy New Year Surprise Link | WishMint",
    description: pageDescription,
    images: [HERO_IMAGE],
  }),
  robots: { index: true, follow: true },
};

const faqs = [
  {
    q: "Is the New Year surprise really free?",
    a: "Yes, completely free. There is no sign-up and no payment. Add your name, pick who it is for, and share the link on WhatsApp or anywhere else.",
  },
  {
    q: "What does the person see when they open the link?",
    a: "A little New Year world: gentle snowfall, a snowman they can tap, a sealed card written for your relationship, balloon pop wishes, a scratch secret, fireworks and a countdown to the new year.",
  },
  {
    q: "Can I send it to my girlfriend, boyfriend or family?",
    a: "Yes. Choose girlfriend, boyfriend, wife, husband, best friend, mother, father, sister, brother, friend or family — the card message changes to match who it is for.",
  },
  {
    q: "How do I send a New Year wish link on WhatsApp?",
    a: "Add your name, choose who it is for, and tap Create. You get a personal New Year wish link you can paste into any WhatsApp chat — it opens in their browser, with no app to install and no account needed.",
  },
  {
    q: "Is this an online Happy New Year card?",
    a: "It is more than a card. Inside the link there is a sealed card with a message for your relationship, plus snowfall, a snowman, balloon pop wishes, a scratch secret, fireworks and a countdown — a free online Happy New Year card they can play with.",
  },
  {
    q: "How long does my New Year wish link keep working?",
    a: "The link carries your name and relationship inside it, so it keeps opening as long as wishmint.in is online. There is no expiry date and nothing to renew — send it on 31 December or any day after.",
  },
  {
    q: "When should I send the link?",
    a: "On 31 December for the countdown feeling, or any time before or after midnight. The page shows a live countdown to 1 January and turns into a Happy New Year celebration once the year changes.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `https://wishmint.in${PAGE_PATH}#webpage`,
      url: `https://wishmint.in${PAGE_PATH}`,
      name: "Free Happy New Year Surprise Link",
      description: pageDescription,
      isPartOf: { "@id": "https://wishmint.in/#website" },
    },
    {
      "@type": "WebApplication",
      "@id": `https://wishmint.in${PAGE_PATH}#tool`,
      name: "WishMint New Year Surprise",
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

export default function NewYearPage() {
  return (
    <>
      <header style={{position:"absolute",top:0,left:0,right:0,padding:"18px 20px",zIndex:2}}><Link href="/" style={{color:"#fff",fontWeight:800,textDecoration:"none",fontSize:20}}>WishMint</Link></header>
      <main
        className={`${nyScript.variable} ${nyHand.variable}`}
        style={{
          minHeight: "100dvh",
          background:
            "linear-gradient(180deg, #0d1638 0%, #1b2a63 45%, #3a2a63 100%)",
          color: "#ffffff",
          padding: "120px 20px 72px",
        }}
      >
        <div style={{ maxWidth: 760, margin: "0 auto" }}>
          <p
            style={{
              letterSpacing: "0.16em",
              textTransform: "uppercase",
              fontSize: 13,
              fontWeight: 700,
              color: "#ffd9a0",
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
              textShadow: "0 4px 30px rgba(255,170,110,0.4)",
            }}
          >
            Send a Happy New Year surprise they can play with
          </h1>
          <p
            style={{
              fontFamily: "var(--ny-hand), cursive",
              fontSize: 27,
              color: "#ffe3c2",
              margin: "0 0 18px",
            }}
          >
            Because some feelings deserve more than a forwarded image.
          </p>
          <p
            style={{
              fontSize: 18,
              lineHeight: 1.6,
              color: "#dbe2ff",
              margin: "0 0 30px",
              maxWidth: 620,
            }}
          >
            Not another forwarded image. Your name, who it is for, and one
            link — inside it: snowfall, a snowman, a sealed card, balloon
            pop wishes, a scratch secret and fireworks.
          </p>

          <NewYearCreator />

          <section style={{ marginTop: 44 }}>
            <h2 style={{ fontFamily: "var(--ny-script), cursive", fontSize: 38, fontWeight: 700, margin: "0 0 16px" }}>
              What is inside the surprise?
            </h2>
            <ul
              style={{
                lineHeight: 1.9,
                fontSize: 16,
                color: "#dbe2ff",
                paddingLeft: 20,
                margin: 0,
              }}
            >
              <li>A snowman who dances when tapped</li>
              <li>A sealed card with a message written for your relationship</li>
              <li>Balloon pop wishes and a scratch-off secret</li>
              <li>Fireworks and a live countdown to 1 January</li>
            </ul>
          </section>

          <section style={{ marginTop: 44 }}>
            <h2 style={{ fontFamily: "var(--ny-script), cursive", fontSize: 38, fontWeight: 700, margin: "0 0 16px" }}>
              Questions, answered
            </h2>
            {faqs.map((item) => (
              <div key={item.q} style={{ marginBottom: 20 }}>
                <h3 style={{ fontSize: 18, margin: "0 0 6px" }}>{item.q}</h3>
                <p style={{ margin: 0, lineHeight: 1.65, color: "#dbe2ff" }}>
                  {item.a}
                </p>
              </div>
            ))}
          </section>

          <section style={{ marginTop: 44 }}>
            <h2 style={{ fontFamily: "var(--ny-script), cursive", fontSize: 38, fontWeight: 700, margin: "0 0 16px" }}>
              New Year wishes for girlfriend, best friend & family
            </h2>
            <p style={{ lineHeight: 1.7, color: "#dbe2ff", margin: "0 0 14px" }}>
              A forwarded image is forgotten by morning. This free Happy New
              Year surprise feels personal because the card inside is written
              for your relationship — romantic New Year wishes for your
              girlfriend or boyfriend, warm ones for your wife or husband,
              playful ones for your best friend, and heartfelt ones for
              mother, father, sister, brother and family.
            </p>
            <p style={{ lineHeight: 1.7, color: "#dbe2ff", margin: 0 }}>
              Sending wishes from another city? Read our{" "}
              <Link href="/long-distance-new-year-surprise" style={{ color: "#ffd9a0", fontWeight: 600 }}>
                long-distance New Year surprise guide
              </Link>
              , try the free{" "}
              <Link href="/birthday-message-generator" style={{ color: "#ffd9a0", fontWeight: 600 }}>
                birthday message generator
              </Link>{" "}
              for the next birthday, or see how an{" "}
              <Link href="/blog/interactive-birthday-surprise-film" style={{ color: "#ffd9a0", fontWeight: 600 }}>
                interactive surprise film
              </Link>{" "}
              works.
            </p>
          </section>

          <p style={{ marginTop: 36, color: "#dbe2ff", lineHeight: 1.65 }}>
            Want something even more personal for a birthday?{" "}
            <Link href="/studio" style={{ color: "#ffd9a0", fontWeight: 600 }}>
              Make a birthday film from your photos and voice note
            </Link>
            , or read our{" "}
            <Link
              href="/long-distance-new-year-surprise"
              style={{ color: "#ffd9a0", fontWeight: 600 }}
            >
              long-distance New Year surprise guide
            </Link>
            .
          </p>
        </div>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
      </main>
      <footer style={{background:"#0d1638",color:"#dbe2ff",padding:"24px 20px",textAlign:"center",fontSize:14}}><Link href="/" style={{color:"#ffd9a0"}}>WishMint</Link> · <Link href="/studio" style={{color:"#ffd9a0"}}>Make a birthday film</Link></footer>
    </>
  );
}
