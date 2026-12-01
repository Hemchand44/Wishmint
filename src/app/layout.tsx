import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { AnalyticsGate } from "@/components/seo/AnalyticsGate";

/* ── Marketing heading font: Playfair Display (Local font for Turbopack stability) ── */
const playfair = localFont({
  src: [
    {
      path: "../fonts/PlayfairDisplay-latin.woff2",
      style: "normal",
    },
    {
      path: "../fonts/PlayfairDisplay-Italic-latin.woff2",
      style: "italic",
    },
  ],
  variable: "--font-marketing",
  display: "swap",
});

/* ── Display font: Cormorant Garamond ── */
const cormorant = localFont({
  src: [
    {
      path: "../fonts/CormorantGaramond-latin.woff2",
      weight: "300 700",
      style: "normal",
    },
    {
      path: "../fonts/CormorantGaramond-Italic-latin.woff2",
      weight: "300 700",
      style: "italic",
    },
  ],
  variable: "--font-display",
  display: "swap",
});

/* ── UI font: DM Sans ── */
const dmSans = localFont({
  src: "../fonts/DMSans-latin.woff2",
  weight: "400 600",
  style: "normal",
  variable: "--font-ui",
  display: "swap",
});

/* ── Devanagari display fallback ── */
const notoSerifDevanagari = localFont({
  src: "../fonts/NotoSerifDevanagari-devanagari.woff2",
  weight: "300 500",
  style: "normal",
  variable: "--font-display-deva",
  display: "swap",
  preload: false,
});

/* ── Devanagari UI fallback ── */
const notoSansDevanagari = localFont({
  src: "../fonts/NotoSansDevanagari-devanagari.woff2",
  weight: "400 500",
  style: "normal",
  variable: "--font-ui-deva",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: {
    default: "WishMint — Personalized Digital Surprises & Birthday Gifts",
    template: "%s | WishMint",
  },
  description:
    "Create a cinematic digital surprise for birthdays, anniversaries, and special moments. Photos, a handwritten letter, and a voice note — sealed in an unforgettable private experience.",

  applicationName: "WishMint",

  metadataBase: new URL(
    process.env.NEXT_PUBLIC_BASE_URL ?? "https://wishmint.in"
  ),
  openGraph: {
    type: "website",
    url: "https://wishmint.in",
    siteName: "WishMint",
    title: "WishMint | Personalized Digital Surprises",
    description:
      "Your feelings, beautifully expressed. Create a digital surprise for someone special.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "WishMint — Personalized Digital Surprises",
      },
    ],
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },

  twitter: {
    card: "summary_large_image",
    title: "WishMint | Personalized Digital Surprises",
    description:
      "Your feelings, beautifully expressed. Create a digital surprise for someone special.",
    images: ["/og-image.png"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${cormorant.variable} ${dmSans.variable} ${notoSerifDevanagari.variable} ${notoSansDevanagari.variable} ${playfair.variable}`}
    >
      <body className="font-[family-name:var(--font-ui)] antialiased">
        {children}
        <AnalyticsGate />
      </body>
    </html>
  );
}
