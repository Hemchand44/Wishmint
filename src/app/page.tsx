import type { Metadata } from "next";
import { OFFER_PRICE, OFFER_ENDS_AT } from "@/lib/config/offer";
import { getFaqItems } from "@/lib/faq";
import en from "@/lib/messages/en.json";
import { LandingNav } from "@/components/landing/LandingNav";
import { HeroSection } from "@/components/landing/HeroSection";
import { PhotoTrail } from "@/components/landing/PhotoTrail";
import { HowItWorksSection } from "@/components/landing/HowItWorksSection";
import { StoryDemoSection } from "@/components/landing/StoryDemoSection";
import { PricingSection } from "@/components/landing/PricingSection";
import { ReviewsSection } from "@/components/landing/ReviewsSection";
import { DecorLayer } from "@/components/decor/DecorLayer";
import { FaqSection } from "@/components/landing/FaqSection";
import { FinalCta } from "@/components/landing/FinalCta";
import { SlimCtaCard } from "@/components/landing/SlimCtaCard";
import { LandingFooter } from "@/components/landing/LandingFooter";

/* ── Page Metadata ──────────────────────────────────────────────────── */
export const metadata: Metadata = {
  title: `WishMint: Personalised Birthday Surprise Online | ₹${OFFER_PRICE}`,
  description: `Make a private birthday film for someone you love: photos, a voice note and a letter that types itself out. Pay once, ₹${OFFER_PRICE} launch price.`,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: `WishMint: Personalised Birthday Surprise Online | ₹${OFFER_PRICE}`,
    description: `Make a private birthday film: photos, voice note and letter. Pay once, ₹${OFFER_PRICE} launch price.`,
    url: "/",
    siteName: "WishMint",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "WishMint — Personalized digital surprises and cinematic gifts",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `WishMint: Personalised Birthday Surprise Online | ₹${OFFER_PRICE}`,
    description: `Make a private birthday film: photos, voice note and letter. Pay once, ₹${OFFER_PRICE}.`,
    images: ["/og-image.png"],
  },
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
      serviceType: "Personalized digital birthday surprise film",
      description: `Create a private, interactive birthday film with up to 25 photos, a personal voice note, and a letter that types itself out, delivered via a private link active for 365 days.`,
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
        <LandingNav />
        <main id="main-content" tabIndex={-1}>
          {/* 1. Cinematic hero */}
          <HeroSection backdrop={<PhotoTrail />} />

          {/* 2. How it works */}
          <div id="how-it-works">
            <HowItWorksSection />
          </div>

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
