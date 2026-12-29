import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import localFont from "next/font/local";
import "./globals.css";
import { AnalyticsGate } from "@/components/seo/AnalyticsGate";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import {
  SITE_URL,
  DEFAULT_OG_IMAGE,
  HOMEPAGE_KEYWORDS,
  buildOpenGraph,
  buildTwitterCard,
} from "@/lib/seo";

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
    default: "WishMint — Long Distance Birthday Surprise & Digital Gift Films",
    template: "%s | WishMint",
  },
  description:
    "Create a private long distance birthday surprise film with WishMint. Turn favorite photos, a personal voice note, and heartfelt birthday wishes into an unforgettable private link.",
  keywords: HOMEPAGE_KEYWORDS,
  applicationName: "WishMint",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48", type: "image/x-icon" },
      { url: "/icon.png", sizes: "48x48", type: "image/png" },
      {
        url: "/brand/wishmint-heart-logo.png",
        sizes: "1278x1230",
        type: "image/png",
      },
    ],
    shortcut: [{ url: "/favicon.ico", type: "image/x-icon" }],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  authors: [{ name: "WishMint", url: SITE_URL }],
  creator: "WishMint",
  publisher: "WishMint",

  metadataBase: new URL(SITE_URL),
  openGraph: buildOpenGraph({
    title: "WishMint | Long Distance Birthday Surprise & Digital Gift Films",
    description:
      "Turn favorite photos, a personal voice note, and heartfelt birthday wishes into a private long distance birthday surprise film.",
    url: "/",
    images: [DEFAULT_OG_IMAGE],
  }),

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },

  twitter: buildTwitterCard({
    title: "WishMint | Long Distance Birthday Surprise & Digital Gift Films",
    description:
      "Turn favorite photos, a personal voice note, and heartfelt birthday wishes into a private long distance birthday surprise film.",
  }),
};

export const viewport: Viewport = {
  themeColor: "#FEF9F3",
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
      <head>
        <link
          rel="preconnect"
          href="https://res.cloudinary.com"
          crossOrigin="anonymous"
        />
      </head>
      <body className="font-[family-name:var(--font-ui)] antialiased">
        {children}
        <Suspense fallback={null}>
          <WhatsAppButton />
        </Suspense>
        <AnalyticsGate />
      </body>
    </html>
  );
}
