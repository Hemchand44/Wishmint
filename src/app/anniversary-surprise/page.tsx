import type { Metadata } from "next";
import { RecipientLandingPage } from "@/components/landing/RecipientLandingPage";
import { buildOpenGraph, buildTwitterCard } from "@/lib/seo";

const PAGE_PATH = "/anniversary-surprise";
const pageDescription = "Anniversary surprise from your own memories: 25 photos, your voice and a letter in a private interactive film for ₹49, even from different cities.";

const heroImage = {
  url: "/blog-images/anniversary-surprise.webp",
  width: 1200,
  height: 800,
  type: "image/webp",
  alt: "A couple holding a glowing sealed anniversary envelope surrounded by Polaroid photo memories and fairy lights",
};

export const metadata: Metadata = {
  title: "Anniversary Surprise Online — A Film Made From Your Memories",
  description: pageDescription,
  alternates: { canonical: PAGE_PATH },
  openGraph: buildOpenGraph({
    title: "Anniversary Surprise Online — A Film Made From Your Memories | WishMint",
    description: pageDescription,
    url: PAGE_PATH,
    images: [heroImage],
  }),
  twitter: buildTwitterCard({
    title: "Anniversary Surprise Online — A Film Made From Your Memories | WishMint",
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
        studioHref: "/studio?occasion=anniversary",
        overline: "Anniversary surprise",
        heading: "An anniversary surprise made from the years you have lived together",
        lede: "Flowers wilt and a forwarded wish is forgotten by evening. WishMint turns your favourite photos together, your voice and a letter into a private anniversary film your partner opens from one link — opening a sealed envelope, scrolling a scrapbook of your memories, tapping a gift box for a secret line, and replying to you at the end. It works whether you are in the same room or celebrating your anniversary from different cities.",
        heroImage: { src: heroImage.url, alt: heroImage.alt },
        ideasHeading: "What to put in your anniversary film",
        ideas: [
          {
            title: "Your story, year by year",
            text: "Up to 25 photos — the first trip, the wedding day, the silly selfies only you two understand — in a memories scrapbook of tilted Polaroids, one by one.",
          },
          {
            title: "Your voice, saying it again",
            text: "Record up to two minutes in your own voice: what these years have meant, and what you would choose all over again. It is the part they will replay.",
          },
          {
            title: "A secret only for them",
            text: "Hide a secret line inside the gift box in the film — an inside joke, a confession, or the plan for your next trip together.",
          },
          {
            title: "A promise for the coming year",
            text: "Add your own promise — a long hug, their favourite dessert, a weekend with phones off — and it appears with the secret in the gift box.",
          },
        ],
        faqs: [
          {
            q: "How does an anniversary surprise on WishMint work?",
            a: "You add up to 25 photos, record a voice note of up to two minutes, and write a letter. WishMint turns them into a private interactive film, and you send the link on WhatsApp or Instagram. Your partner opens it in their phone browser — no app download and no account needed for them.",
          },
          {
            q: "We are in different cities on our anniversary. Can I still send it?",
            a: "Yes. The film is delivered as a private link, so distance does not matter. Send it whenever you like — for anniversaries the link stays always open, so they can open it the moment it reaches them and replay it whenever they miss you.",
          },
          {
            q: "Is WishMint only for birthdays?",
            a: "No. WishMint has a dedicated anniversary film — its own experience with a sealed envelope, a memories scrapbook and a Happy Anniversary finale, not a birthday film with changed words. There is no unlock question for anniversaries; the link stays always open.",
          },
          {
            q: "How long does the private link stay active?",
            a: "The private, search-hidden link stays active for 365 days, so they can reopen and replay the film long after your anniversary.",
          },
          {
            q: "Can my partner reply to the film?",
            a: "Yes. At the end they can send back an emoji or a short message, and you get an email notification when they reply.",
          },
          {
            q: "How much does it cost?",
            a: "WishMint is a one-time payment of ₹49 at the launch price (regular ₹99), with no subscription. It includes up to 25 photos, a two-minute voice note, a letter, a sealed envelope, a memories scrapbook, a gift-box secret and promise, and a reply back.",
          },
        ],
        related: [
          {
            href: "/sorry-surprise",
            label: "Sorry surprise for your partner",
          },
          {
            href: "/valentine",
            label: "Free Valentine surprise link",
          },
          {
            href: "/long-distance-birthday-surprise",
            label: "Long distance birthday surprise",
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
            href: "/blog/romantic-birthday-surprise-ideas-for-partner",
            label: "Romantic surprise ideas for your partner",
          },
        ],
      }}
    />
  );
}
