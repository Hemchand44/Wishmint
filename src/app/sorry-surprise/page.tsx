import type { Metadata } from "next";
import { RecipientLandingPage } from "@/components/landing/RecipientLandingPage";
import { buildOpenGraph, buildTwitterCard } from "@/lib/seo";

const PAGE_PATH = "/sorry-surprise";
const pageDescription = "Sorry surprise that says more than a text: 25 photos, your voice and a letter in a private interactive sorry film for ₹49, with a reply back.";

const heroImage = {
  url: "/blog-images/sorry-surprise.webp",
  width: 1200,
  height: 800,
  type: "image/webp",
  alt: "A young couple making up at golden hour as one partner offers a sealed pink envelope, surrounded by Polaroid photo memories and fairy lights",
};

export const metadata: Metadata = {
  title: "Sorry Surprise Online \u2014 How to Say Sorry With a Film, Not a Text",
  description: pageDescription,
  alternates: { canonical: PAGE_PATH },
  openGraph: buildOpenGraph({
    title: "Sorry Surprise Online \u2014 How to Say Sorry With a Film, Not a Text | WishMint",
    description: pageDescription,
    url: PAGE_PATH,
    images: [heroImage],
  }),
  twitter: buildTwitterCard({
    title: "Sorry Surprise Online \u2014 How to Say Sorry With a Film, Not a Text | WishMint",
    description: pageDescription,
    images: [heroImage.url],
  }),
  robots: { index: true, follow: true },
};

export default function Page() {
  return (
    <RecipientLandingPage
      data={{
        path: PAGE_PATH,
        studioHref: "/studio?occasion=sorry",
        overline: "Sorry surprise",
        heading: "Say sorry in a way they can actually feel",
        lede: "A copied sorry message for your girlfriend or boyfriend gets read once and forgotten. A real apology names what you did, shows you understand how it felt, and says what will change. WishMint lets you say all of that properly: your photos together, your own voice, and a letter, sealed inside a private film they open from one link \u2014 scrolling a scrapbook of your memories, tapping a gift box for your secret line and promise, and replying to you when they are ready. No pressure, no \u2018sorry, but\u2019 \u2014 just your words, kept safe for them to open in their own time.",
        heroImage: { src: heroImage.url, alt: heroImage.alt },
        ideasHeading: "What to put in your sorry film",
        ideas: [
          {
            title: "Name what you did",
            text: "In your letter, say it plainly \u2014 not \u2018sorry for whatever happened\u2019. The specific thing, and how it must have felt for them. That honesty is what makes a sorry believable.",
          },
          {
            title: "Your voice, not a forwarded text",
            text: "Record up to two minutes in your own voice. Hearing you say it \u2014 slowly, without excuses \u2014 lands very differently from a typed paragraph they have seen before.",
          },
          {
            title: "The good days, in photos",
            text: "Up to 25 photos of the two of you, developing one by one like Polaroids. Not to dodge the apology \u2014 to remind both of you what you are repairing.",
          },
          {
            title: "A promise they can hold you to",
            text: "Hide what will change as the secret line inside the gift box, and add the promise that goes with it \u2014 and then actually keep them. A surprise can follow a sorry; it can never replace one.",
          },
        ],
        faqs: [
          {
            q: "How do I say sorry to my girlfriend or boyfriend with WishMint?",
            a: "Add up to 25 photos, record a voice note of up to two minutes, and write a letter that names what you did and what will change. WishMint turns them into a private interactive film, and you send the link on WhatsApp or Instagram. They open it in their phone browser \u2014 no app download and no account needed for them \u2014 and can reply with an emoji, a message or a voice note when they are ready.",
          },
          {
            q: "We had a fight and live in different cities. Will this still work?",
            a: "Yes. The film is delivered as a private link, so distance does not matter. For a sorry surprise the link stays always open, so they can open it the moment it reaches them, or later when the anger has cooled \u2014 and replay it whenever they need to hear it again.",
          },
          {
            q: "Is WishMint only for birthdays?",
            a: "No. WishMint has a dedicated sorry film \u2014 its own experience with a sealed envelope, a memories scrapbook, a gift-box secret and a hug finale, not a birthday film with changed words. There is no unlock question for sorry films; the link stays always open.",
          },
          {
            q: "How long does the private link stay active?",
            a: "The private, search-hidden link stays active for 365 days, so they can reopen and replay the film long after you have made up.",
          },
          {
            q: "Can they reply to the film?",
            a: "Yes. At the end they can send back an emoji, a short message or a voice note, and you get an email notification when they reply. There is no pressure on them to reply instantly.",
          },
          {
            q: "How much does it cost?",
            a: "WishMint is a one-time payment of \u20b949 at the launch price (regular \u20b999), with no subscription. It includes up to 25 photos, a two-minute voice note, a letter, a sealed envelope, a memories scrapbook, a gift-box secret and promise, and a reply back.",
          },
        ],
        related: [
          {
            href: "/anniversary-surprise",
            label: "Anniversary surprise for your partner",
          },
          {
            href: "/valentine",
            label: "Free Valentine surprise link",
          },
          {
            href: "/birthday-surprise-for-girlfriend",
            label: "Birthday surprise for girlfriend",
          },
          {
            href: "/birthday-surprise-for-boyfriend",
            label: "Birthday surprise for boyfriend",
          },
          {
            href: "/long-distance-birthday-surprise",
            label: "Long distance birthday surprise",
          },
          {
            href: "/blog/romantic-birthday-surprise-ideas-for-partner",
            label: "Romantic surprise ideas for your partner",
          },
        ],
      }}
    />
  );
}
