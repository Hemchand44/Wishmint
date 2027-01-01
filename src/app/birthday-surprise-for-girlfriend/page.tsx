import type { Metadata } from "next";
import { RecipientLandingPage } from "@/components/landing/RecipientLandingPage";
import { buildOpenGraph, buildTwitterCard } from "@/lib/seo";

const PAGE_PATH = "/birthday-surprise-for-girlfriend";
const pageDescription = "A birthday surprise for your girlfriend: turn up to 25 photos, a two-minute voice note and a letter into a private interactive WishMint film for ₹49. Balloon-pop photos, a secret scratch message, a promise wheel and a voice reply back.";

export const metadata: Metadata = {
  title: "Birthday Surprise for Girlfriend She Can Play With",
  description: pageDescription,
  alternates: { canonical: PAGE_PATH },
  openGraph: buildOpenGraph({
    title: "Birthday Surprise for Girlfriend She Can Play With | WishMint",
    description: pageDescription,
    url: PAGE_PATH,
  }),
  twitter: buildTwitterCard({
    title: "Birthday Surprise for Girlfriend She Can Play With | WishMint",
    description: pageDescription,
  }),
  robots: { index: true, follow: true },
};

export default function Page() {
  return <RecipientLandingPage data={{
  "path": "/birthday-surprise-for-girlfriend",
  "overline": "Birthday surprise for girlfriend",
  "heading": "A birthday surprise for your girlfriend, made from your memories",
  "lede": "Skip the copy-paste birthday wish. WishMint turns your favourite photos together, your voice and a letter into a private birthday film she opens from one link — popping balloons to reveal photos, scratching a secret message, spinning a promise wheel, and replying to you with a voice note.",
  "ideasHeading": "What to put in her birthday film",
  "ideas": [
    {
      "title": "Your story in photos",
      "text": "Up to 25 photos — first trip, silly selfies, the moments only you two understand — developing one by one like Polaroids."
    },
    {
      "title": "Your voice, not a forwarded song",
      "text": "Record up to two minutes in your own voice. It is the part she will replay."
    },
    {
      "title": "A secret only for her",
      "text": "Hide a scratch-off secret message inside the film — an inside joke, a confession, or the plan for your next date."
    },
    {
      "title": "A promise she wins",
      "text": "Add your own promises to the Promise Wheel — a long hug, her favourite dessert, a movie night — and let her spin to win one."
    }
  ],
  "faqs": [
    {
      "q": "How does a birthday surprise for my girlfriend work on WishMint?",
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
      "q": "Can she reply to the film?",
      "a": "Yes. At the end she can send back an emoji, a short message or a voice note, and you get an email notification when she replies."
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
      "href": "/blog/how-to-write-heartfelt-birthday-message",
      "label": "How to write a heartfelt birthday message"
    },
    {
      "href": "/birthday-surprise-for-boyfriend",
      "label": "Birthday surprise for boyfriend"
    }
  ]
}} />;
}
