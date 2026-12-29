import { Caveat, Dancing_Script } from "next/font/google";

/* Script bold — headings and emotional lines */
export const nyScript = Dancing_Script({
  subsets: ["latin"],
  weight: ["700"],
  display: "swap",
  preload: false,
  variable: "--ny-script",
});

/* Handwriting — card / letter message */
export const nyHand = Caveat({
  subsets: ["latin"],
  weight: ["700"],
  display: "swap",
  preload: false,
  variable: "--ny-hand",
});
