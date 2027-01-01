import type { Metadata } from "next";
import { Suspense } from "react";
import ValentineWishClient from "./ValentineWishClient";
import { nyHand, nyScript } from "../../new-year/fonts";

export const metadata: Metadata = {
  title: "A Valentine Surprise For You",
  description:
    "Someone sealed a Valentine letter inside a heart for you — tap to fill it with petals and open it.",
  robots: { index: false, follow: false },
};

export default function ValentineWishPage() {
  return (
    <div className={`${nyScript.variable} ${nyHand.variable}`}>
      <Suspense fallback={null}>
        <ValentineWishClient />
      </Suspense>
    </div>
  );
}
