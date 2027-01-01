import type { Metadata } from "next";
import { OFFER_PRICE, OFFER_ENDS_AT } from "@/lib/config/offer";
import { getFaqItems } from "@/lib/faq";
import en from "@/lib/messages/en.json";
import { LandingNav } from "@/components/landing/LandingNav";
import { HeroSection } from "@/components/landing/HeroSection";
import { PhotoTrail } from "@/components/landing/PhotoTrail";
import { HowItWorksSection } from "@/components/landing/HowItWorksSection";
import { InsideFilmStrip } from "@/components/landing/InsideFilmStrip";
import { ChooseSurpriseSection } from "@/components/landing/ChooseSurpriseSection";
import { StoryDemoSection } from "@/components/landing/StoryDemoSection";
import { PricingSection } from "@/components/landing/PricingSection";
import { ReviewsSection } from "@/components/landing/ReviewsSection";
import { DecorLayer } from "@/components/decor/DecorLayer";
import { FaqSection } from "@/components/landing/FaqSection";
import { AboutWishMintSection } from "@/components/landing/AboutWishMintSection";
import { BlogGuidesSection } from "@/components/landing/BlogGuidesSection";
import { FinalCta } from "@/components/landing/FinalCta";
import { SlimCtaCard } from "@/components/landing/SlimCtaCard";
import { LandingFooter } from "@/components/landing/LandingFooter";
import {
  DEFAULT_OG_IMAGE,
  HOMEPAGE_KEYWORDS,
  buildOpenGraph,
  buildTwitterCard,
} from "@/lib/seo";

const homeTitle = "Long Distance Birthday Surprise Online | WishMint";
const homeDescription = `Plan an unforgettable long distance birthday surprise with WishMint. Turn photos, a voice note & heartfelt birthday wishes into a private surprise film link.`;

/* ── Page Metadata ──────────────────────────────────────────────────── */
export const metadata: Metadata = {
  title: {
    absolute: homeTitle,
  },
  description: homeDescription,
  keywords: HOMEPAGE_KEYWORDS,
  alternates: {
    canonical: "/",
  },
  openGraph: buildOpenGraph({
    title: "Long Distance Birthday Surprise Online | WishMint",
    description: `Turn cherished photos, a personal voice note, and heartfelt birthday wishes into a private surprise happy birthday film in 5 minutes.`,
    url: "/",
    images: [DEFAULT_OG_IMAGE],
  }),
  twitter: buildTwitterCard({
    title: "Long Distance Birthday Surprise Online | WishMint",
    description: `Turn cherished photos, a personal voice note, and heartfelt birthday wishes into a private long distance birthday surprise film.`,
  }),
  robots: {
    index: true,
    follow: true,
  },
};

const faqItems = getFaqItems();

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://wishmint.in/#organization",
      name: "WishMint",
      url: "https://wishmint.in",
      description:
        "Personalized digital surprises and cinematic gifts for birthdays and special moments.",
      logo: {
        "@type": "ImageObject",
        url: "https://wishmint.in/brand/wishmint-heart-logo.png",
        width: 1278,
        height: 1230,
      },
      image: "https://wishmint.in/og-image.png",
      email: en.landing.footer.contact,
      sameAs: [en.landing.footer.instagramUrl],
      contactPoint: [
        {
          "@type": "ContactPoint",
          email: en.landing.footer.contact,
          contactType: "customer support",
          url: "https://wishmint.in/contact",
          areaServed: "IN",
          availableLanguage: ["en"],
        },
      ],
    },
    {
      "@type": "WebSite",
      "@id": "https://wishmint.in/#website",
      url: "https://wishmint.in",
      name: "WishMint",
      description:
        "Personalized digital surprises and cinematic gifts for birthdays and special moments.",
      publisher: {
        "@id": "https://wishmint.in/#organization",
      },
    },
    {
      "@type": "Service",
      "@id": "https://wishmint.in/#service",
      name: "WishMint birthday film",
      serviceType: "Long distance birthday surprise digital film",
      description: `Create a private long distance birthday surprise film with up to 25 photos, a personal voice note, and heartfelt birthday wishes typed out on vintage stationery—active for 365 days.`,
      url: "https://wishmint.in",
      image: "https://wishmint.in/images/hero-gift.webp",
      termsOfService: "https://wishmint.in/terms",
      provider: {
        "@id": "https://wishmint.in/#organization",
      },
      areaServed: {
        "@type": "Country",
        name: "IN",
      },
      offers: {
        "@type": "Offer",
        name: "WishMint Launch Offer",
        price: OFFER_PRICE,
        priceCurrency: "INR",
        availability: "https://schema.org/InStock",
        url: "https://wishmint.in",
        seller: {
          "@id": "https://wishmint.in/#organization",
        },
        ...(OFFER_ENDS_AT ? { priceValidUntil: OFFER_ENDS_AT } : {}),
      },
    },
    {
      "@type": "WebApplication",
      "@id": "https://wishmint.in/#webapp",
      name: "WishMint Studio",
      url: "https://wishmint.in",
      description:
        "Browser-based studio to create a private, personalized birthday surprise film with photos, a voice note, and a letter—no app download required.",
      applicationCategory: "MultimediaApplication",
      operatingSystem: "Web browser (iOS, Android, Windows, macOS)",
      browserRequirements: "Requires JavaScript and a modern web browser",
      screenshot: "https://wishmint.in/og-image.png",
      publisher: {
        "@id": "https://wishmint.in/#organization",
      },
      offers: {
        "@type": "Offer",
        name: "WishMint Launch Offer",
        price: OFFER_PRICE,
        priceCurrency: "INR",
        availability: "https://schema.org/InStock",
        url: "https://wishmint.in",
        ...(OFFER_ENDS_AT ? { priceValidUntil: OFFER_ENDS_AT } : {}),
      },
    },
    {
      "@type": "FAQPage",
      "@id": "https://wishmint.in/#faq",
      mainEntity: faqItems.map((item) => ({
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

/* ── Page (fully static — no runtime data) ────────────────────────── */
export default function LandingPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString }}
      />
      <div data-surface="blush">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <LandingNav />
        <main id="main-content" tabIndex={-1}>
          {/* 1. Cinematic hero */}
          <HeroSection backdrop={<PhotoTrail />} />

          {/* 2. How it works */}
          <div id="how-it-works">
            <HowItWorksSection />
          </div>

          {/* 2.5 Inside the film — compact activity strip */}
          <InsideFilmStrip />

          {/* 2.6 Choose your surprise — every live service, one card each */}
          <ChooseSurpriseSection />

          {/* 3. Interactive demo — lazy-loaded */}
          <div style={{ position: "relative" }}>
            <StoryDemoSection />
            <DecorLayer preset="demo" />
          </div>

          {/* 4. Pricing */}
          <div id="pricing" style={{ position: "relative" }}>
            <PricingSection />
            <DecorLayer preset="pricing" />
          </div>

          {/* 4.5 Reviews */}
          <div id="reviews" style={{ position: "relative" }}>
            <ReviewsSection />
          </div>

          {/* 4.75 About WishMint — On-Page SEO Guide */}
          <AboutWishMintSection />

          {/* 4.85 Birthday surprise guides — internal links to every article */}
          <BlogGuidesSection />

          {/* 5. Frequently Asked Questions */}
          <div id="faq" style={{ position: "relative" }}>
            <FaqSection />
            <DecorLayer preset="faq" />
          </div>

          {/* 6. Final CTA */}
          <div style={{ position: "relative" }}>
            <FinalCta />
            <DecorLayer preset="finalCta" />
          </div>

          {/* 7. Slim horizontal CTA reminder card */}
          <SlimCtaCard />
        </main>

        {/* 6. Footer */}
        <div style={{ position: "relative" }}>
          <LandingFooter />
          <DecorLayer preset="footer" />
        </div>
      </div>
    </>
  );
}
