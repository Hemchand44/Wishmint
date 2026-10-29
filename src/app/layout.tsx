import type { Metadata } from "next";
import { Cormorant_Garamond, DM_Sans, Noto_Serif_Devanagari, Noto_Sans_Devanagari, Playfair_Display } from "next/font/google";
import "./globals.css";
import { AnalyticsGate } from "@/components/seo/AnalyticsGate";

/* ── Marketing heading font: Playfair Display ── */
const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-marketing",
  display: "swap",
});

/* ── Display font: Cormorant Garamond ── */
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

/* ── UI font: DM Sans ── */
const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ui",
  display: "swap",
});

/* ── Devanagari display fallback ── */
const notoSerifDevanagari = Noto_Serif_Devanagari({
  subsets: ["devanagari"],
  weight: ["300", "400", "500"],
  variable: "--font-display-deva",
  display: "swap",
  preload: false,
});

/* ── Devanagari UI fallback ── */
const notoSansDevanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  weight: ["400", "500"],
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
