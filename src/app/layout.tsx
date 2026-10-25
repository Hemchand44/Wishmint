import type { Metadata } from "next";
import { Cormorant_Garamond, DM_Sans, Noto_Serif_Devanagari, Noto_Sans_Devanagari } from "next/font/google";
import "./globals.css";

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
});

/* ── Devanagari UI fallback ── */
const notoSansDevanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  weight: ["400", "500"],
  variable: "--font-ui-deva",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "WishMint — Create a private birthday gift they'll remember",
    template: "%s | WishMint",
  },
  description:
    "Create a private birthday film for someone special. Photos, a handwritten letter, and a voice note — sealed in a cinematic experience just for them.",

  applicationName: "WishMint",

  metadataBase: new URL(
    process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000"
  ),
  openGraph: {
    type: "website",
    url: "https://wishmint.in/",
    siteName: "WishMint",
    title: "WishMint | Personalized Digital Surprises",
    description:
      "Your feelings, beautifully expressed. Create a digital surprise for someone special.",
    images: ["/og-image.png"],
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
      className={`${cormorant.variable} ${dmSans.variable} ${notoSerifDevanagari.variable} ${notoSansDevanagari.variable}`}
    >
      <body className="font-[family-name:var(--font-ui)] antialiased">
        {children}
      </body>
    </html>
  );
}
