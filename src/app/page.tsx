import type { Metadata } from "next";
import { LandingNav } from "@/components/landing/LandingNav";
import { HeroSection } from "@/components/landing/HeroSection";
import { HowItWorksSection } from "@/components/landing/HowItWorksSection";
import { DemoSection } from "@/components/landing/DemoSection";
import { PricingSection } from "@/components/landing/PricingSection";
import { FinalCta } from "@/components/landing/FinalCta";
import { LandingFooter } from "@/components/landing/LandingFooter";
import en from "@/lib/messages/en.json";

/* ── Page Metadata ──────────────────────────────────────────────────── */
export const metadata: Metadata = {
  title: "Birthday Film — Create a private birthday gift they'll remember",
  description:
    "Create a private birthday film for someone special. Photos, a handwritten letter, and a voice note — sealed in a cinematic experience just for them.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Birthday Film",
    description: en.landing.subtext,
    url: "/",
    siteName: "Birthday Film",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Birthday Film — a private cinematic birthday gift",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Birthday Film",
    description: en.landing.subtext,
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

/* ── Page (fully static — no runtime data) ────────────────────────── */
export default function LandingPage() {
  return (
    <>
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

        {/* 5. Final CTA */}
        <FinalCta />
      </main>

      {/* 6. Footer */}
      <LandingFooter />
    </>
  );
}
