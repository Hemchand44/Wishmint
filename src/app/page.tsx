import type { Metadata } from "next";
import en from "@/lib/messages/en.json";
import { LandingNav } from "@/components/landing/LandingNav";
import { HeroSection } from "@/components/landing/HeroSection";
import { HowItWorksSection } from "@/components/landing/HowItWorksSection";
import { DemoSection } from "@/components/landing/DemoSection";
import { PricingSection } from "@/components/landing/PricingSection";
import { FaqSection } from "@/components/landing/FaqSection";
import { FinalCta } from "@/components/landing/FinalCta";
import { LandingFooter } from "@/components/landing/LandingFooter";

/* ── Page Metadata ──────────────────────────────────────────────────── */
export const metadata: Metadata = {
  title: "WishMint — Personalized Digital Surprises & Birthday Wishes",
  description:
    "Create a private digital surprise film for birthdays, anniversaries, and special moments. Photos, a handwritten letter, and a voice note — sealed in a cinematic experience just for them.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "WishMint — Personalized Digital Surprises & Birthday Wishes",
    description:
      "Create a private digital surprise film for birthdays, anniversaries, and special moments.",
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
    title: "WishMint — Personalized Digital Surprises & Birthday Wishes",
    description:
      "Create a private digital surprise film for birthdays, anniversaries, and special moments.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://wishmint.in/#organization",
      name: "WishMint",
      url: "https://wishmint.in",
      logo: "https://wishmint.in/og-image.png",
      contactPoint: {
        "@type": "ContactPoint",
        email: "hello@wishmint.in",
        contactType: "customer support",
      },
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
      "@type": "FAQPage",
      "@id": "https://wishmint.in/#faq",
      mainEntity: en.landing.faq.items.map((item) => ({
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

/* ── Page (fully static — no runtime data) ────────────────────────── */
export default function LandingPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <LandingNav />
      <main id="main-content" tabIndex={-1}>
        {/* 1. Cinematic hero */}
        <HeroSection />

        {/* 2. How it works */}
        <div id="how-it-works">
          <HowItWorksSection />
        </div>

        {/* 3. Interactive demo — lazy-loaded */}
        <DemoSection />

        {/* 4. Pricing */}
        <div id="pricing">
          <PricingSection />
        </div>

        {/* 5. Frequently Asked Questions */}
        <FaqSection />

        {/* 6. Final CTA */}
        <FinalCta />
      </main>

      {/* 6. Footer */}
      <LandingFooter />
    </>
  );
}
