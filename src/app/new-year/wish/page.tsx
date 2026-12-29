import type { Metadata } from "next";
import { Suspense } from "react";
import NewYearWishClient from "./NewYearWishClient";
import { nyHand, nyScript } from "../fonts";

export const metadata: Metadata = {
  title: "A New Year Surprise For You",
  description:
    "Someone made you a little New Year surprise — snowfall, a snowman, a sealed card and fireworks inside.",
  robots: { index: false, follow: false },
};

export default function NewYearWishPage() {
  return (
    <div className={`${nyScript.variable} ${nyHand.variable}`}>
      <Suspense fallback={null}>
        <NewYearWishClient />
      </Suspense>
    </div>
  );
}
