import type { Metadata } from "next";
import { RecipientLandingPage } from "@/components/landing/RecipientLandingPage";
import { buildOpenGraph, buildTwitterCard } from "@/lib/seo";

const PAGE_PATH = "/birthday-surprise-for-best-friend";
const pageDescription = "A birthday surprise for your best friend: turn up to 25 photos, a two-minute voice note and a letter into a private interactive WishMint film for ₹49, with balloon-pop photos, a secret message and a promise wheel.";

export const metadata: Metadata = {
  title: "Birthday Surprise for Best Friend, Full of Inside Jokes",
  description: pageDescription,
  alternates: { canonical: PAGE_PATH },
  openGraph: buildOpenGraph({
    title: "Birthday Surprise for Best Friend, Full of Inside Jokes | WishMint",
    description: pageDescription,
    url: PAGE_PATH,
  }),
  twitter: buildTwitterCard({
    title: "Birthday Surprise for Best Friend, Full of Inside Jokes | WishMint",
    description: pageDescription,
  }),
  robots: { index: true, follow: true },
};

export default function Page() {
  return <RecipientLandingPage data={{
  "path": "/birthday-surprise-for-best-friend",
  "overline": "Birthday surprise for best friend",
  "heading": "A birthday surprise for your best friend, full of inside jokes",
  "lede": "Your best friend deserves more than a story repost. WishMint turns your photos, your voice and a letter into a private birthday film they open from one link — popping balloons to reveal photos, scratching a secret message, spinning a promise wheel, and replying with a voice note.",
  "ideasHeading": "What to put in their birthday film",
  "ideas": [
    {
      "title": "The friendship archive",
      "text": "Up to 25 photos — school days, trips, screenshots, the embarrassing ones — developing one by one like Polaroids."
    },
    {
      "title": "A voice note they will replay",
      "text": "Record up to two minutes: roast them a little, then tell them what they actually mean to you."
    },
    {
      "title": "A secret only they get",
      "text": "Hide an inside joke under a scratch-off secret message that nobody else would understand."
    },
    {
      "title": "Promises between friends",
      "text": "Add promises to the Promise Wheel — chai on you, a movie night, help moving house — and let them spin."
    }
  ],
  "faqs": [
    {
      "q": "How does a birthday surprise for my best friend work on WishMint?",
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
      "q": "Can my friend reply to the film?",
      "a": "Yes. At the end they can send back an emoji, a short message or a voice note, and you get an email notification when they reply."
    },
    {
      "q": "How much does it cost?",
      "a": "WishMint is a one-time payment of ₹49 at the launch price (regular ₹99), with no subscription. It includes up to 25 photos, all 4 themes, a two-minute voice note, a letter and the interactive moments."
    }
  ],
  "related": [
    {
      "href": "/blog/birthday-surprise-ideas-for-best-friend",
      "label": "15 birthday ideas for your best friend"
    },
    {
      "href": "/long-distance-birthday-surprise",
      "label": "Long distance birthday surprise"
    },
    {
      "href": "/blog/how-to-write-heartfelt-birthday-message",
      "label": "How to write a heartfelt birthday message"
    },
    {
      "href": "/birthday-surprise-for-girlfriend",
      "label": "Birthday surprise for girlfriend"
    }
  ]
}} />;
}
