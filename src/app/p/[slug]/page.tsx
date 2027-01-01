import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicFilm } from "@/components/film/PublicFilm";
import { LockedGift } from "@/components/film/LockedGift";
import { getGiftBySlug, getGiftPreview } from "@/lib/gifts";
import { OCCASIONS } from "@/lib/config/occasions";

type Props = { params: Promise<{ slug: string }> };

// Spoiler-free: no photos, letter, memories or sender in any preview text.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    const preview = await getGiftPreview(slug);
    const name = preview?.name ?? null;
    const filmNoun = OCCASIONS[preview?.occasion ?? "birthday"].filmNoun;
    const title = name
        ? `${filmNoun} is waiting for ${name}`
        : `${filmNoun} is waiting for you`;
    const description = "Tap to open your surprise.";
    return {
        title,
        description,
        robots: { index: false, follow: false },
        openGraph: { title, description, type: "website" },
        twitter: { card: "summary_large_image", title, description },
    };
}

async function FilmLoader({ params }: Props) {
    const { slug } = await params;
    const result = await getGiftBySlug(slug);
    if (!result) notFound();

    if (result.status === "locked") {
        return <LockedGift firstName={result.firstName} opensOn={result.opensOn} />;
    }

    return <PublicFilm gift={result.gift} />;
}

export default function FilmPage({ params }: Props) {
    return (
        <div data-surface="blush">
            <Suspense fallback={<div style={{ minHeight: "100dvh", background: "var(--color-bg)" }} />}>
                <FilmLoader params={params} />
            </Suspense>
        </div>
    );
}