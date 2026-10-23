import type { Metadata } from "next";
import { headers } from "next/headers";
import { LandingNav } from "@/components/landing/LandingNav";
import { HeroSection } from "@/components/landing/HeroSection";
import { HowItWorksSection } from "@/components/landing/HowItWorksSection";
import { DemoSection } from "@/components/landing/DemoSection";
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

/* ── Detect reduced-motion server-side via Sec-CH-Prefers-Reduced-Motion ── */
async function getPrefersReduced(): Promise<boolean> {
  try {
    const h = await headers();
    const hint = h.get("sec-ch-prefers-reduced-motion");
    return hint === "reduce";
  } catch {
    return false; // client-side components guard themselves
  }
}

/* ── Page ─────────────────────────────────────────────────────────── */
export default async function LandingPage() {
  const prefersReduced = await getPrefersReduced();

  return (
    <>
      <LandingNav />
      <main id="main-content" tabIndex={-1}>
        {/* 1. Cinematic hero */}
        <HeroSection prefersReduced={prefersReduced} />

        {/* 2. How it works */}
        <div id="how-it-works">
          <HowItWorksSection />
        </div>

        {/* 3. Interactive demo — lazy-loaded */}
        <DemoSection prefersReduced={prefersReduced} />

        {/* Phase (c): Pricing + Final CTA + Footer will follow */}
      </main>
    </>
  );
}

