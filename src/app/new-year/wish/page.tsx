import type { Metadata } from "next";
import NewYearWish from "./NewYearWish";
import { nyHand, nyScript } from "../fonts";

export const instant = false;

export const metadata: Metadata = {
  title: "A New Year Surprise For You",
  description:
    "Someone made you a little New Year surprise — snowfall, a snowman, a sealed card and fireworks inside.",
  robots: { index: false, follow: false },
};

type SearchParams = Promise<{
  name?: string | string[];
  relation?: string | string[];
}>;

function clean(value: string | string[] | undefined, fallback: string) {
  const text = Array.isArray(value) ? value[0] : value;
  const trimmed = (text ?? "").trim().slice(0, 40);
  return trimmed || fallback;
}

export default async function NewYearWishPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const senderName = clean(params.name, "Someone who loves you");
  const relation = clean(params.relation, "Friend");
  return (
    <div className={`${nyScript.variable} ${nyHand.variable}`}>
      <NewYearWish senderName={senderName} relation={relation} />
    </div>
  );
}
