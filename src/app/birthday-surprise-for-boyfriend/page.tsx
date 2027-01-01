import type { Metadata } from "next";
import { RecipientLandingPage } from "@/components/landing/RecipientLandingPage";
import { buildOpenGraph, buildTwitterCard } from "@/lib/seo";

const PAGE_PATH = "/birthday-surprise-for-boyfriend";
const pageDescription = "A birthday surprise for your boyfriend: turn up to 25 photos, a two-minute voice note and a letter into a private interactive WishMint film for ₹49, with balloon-pop photos, a promise wheel and a reply back.";

export const metadata: Metadata = {
  title: "Birthday Surprise for Boyfriend He Will Actually Replay",
  description: pageDescription,
  alternates: { canonical: PAGE_PATH },
  openGraph: buildOpenGraph({
    title: "Birthday Surprise for Boyfriend He Will Actually Replay | WishMint",
    description: pageDescription,
    url: PAGE_PATH,
  }),
  twitter: buildTwitterCard({
    title: "Birthday Surprise for Boyfriend He Will Actually Replay | WishMint",
    description: pageDescription,
  }),
  robots: { index: true, follow: true },
};

export default function Page() {
  return <RecipientLandingPage data={{
  "path": "/birthday-surprise-for-boyfriend",
  "overline": "Birthday surprise for boyfriend",
  "heading": "A birthday surprise for your boyfriend, beyond a text",
  "lede": "He will forget a forwarded wish by lunch. WishMint turns your photos, your voice and a letter into a private birthday film he opens from one link — popping balloons to reveal photos, scratching a secret message, spinning a promise wheel, and replying with a voice note.",
  "ideasHeading": "What to put in his birthday film",
  "ideas": [
    {
      "title": "Photos he forgot existed",
      "text": "Up to 25 photos — trips, matches, food runs, the candid ones — developing one by one like Polaroids."
    },
    {
      "title": "Say it in your voice",
      "text": "Record up to two minutes. Funny, emotional, or both — your voice is what makes it personal."
    },
    {
      "title": "A secret scratch message",
      "text": "Hide an inside joke or a small confession under a scratch-off love note inside the film."
    },
    {
      "title": "Promises worth spinning for",
      "text": "Put your own promises on the Promise Wheel — his favourite meal, a game night, a long drive — and let him spin."
    }
  ],
  "faqs": [
    {
      "q": "How does a birthday surprise for my boyfriend work on WishMint?",
      "a": "You add up to 25 photos, record a voice note of up to two minutes, and write a letter. WishMint turns them into a private birthday film, and you send the link on WhatsApp or Instagram. They open it in their phone browser — no app download and no account needed for them."
    },
    {
      "q": "Can the film unlock on their birthday?",
      "a": "Yes, if you tick the birthday-day option while creating it. The film then unlocks on the recipient’s birthday day, and if they open the link early they see a countdown envelope instead of the film. If you do not tick that option, the link stays always open. WishMint does not currently offer a midnight unlock set to the recipient’s time zone."
    },
    {
      "q": "How long does the private link stay active?",
      "a": "The private, search-hidden link stays active for 365 days, so they can reopen and replay the film long after the birthday."
    },
    {
      "q": "Can he reply to the film?",
      "a": "Yes. At the end he can send back an emoji, a short message or a voice note, and you get an email notification when he replies."
    },
    {
      "q": "How much does it cost?",
      "a": "WishMint is a one-time payment of ₹49 at the launch price (regular ₹99), with no subscription. It includes up to 25 photos, all 4 themes, a two-minute voice note, a letter and the interactive moments."
    }
  ],
  "related": [
    {
      "href": "/long-distance-birthday-surprise",
      "label": "Long distance birthday surprise"
    },
    {
      "href": "/anniversary-surprise",
      "label": "Anniversary surprise for your partner"
    },
    {
      "href": "/sorry-surprise",
      "label": "Sorry surprise for your partner"
    },
    {
      "href": "/valentine",
      "label": "Free Valentine surprise link"
    },
    {
      "href": "/blog/romantic-birthday-surprise-ideas-for-partner",
      "label": "Romantic birthday ideas for your partner"
    },
    {
      "href": "/blog/unique-digital-birthday-gift-ideas",
      "label": "Unique digital birthday gift ideas"
    },
    {
      "href": "/birthday-surprise-for-girlfriend",
      "label": "Birthday surprise for girlfriend"
    }
  ]
}} />;
}
