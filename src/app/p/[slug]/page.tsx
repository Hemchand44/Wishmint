import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicFilm } from "@/components/film/PublicFilm";
import { getGiftBySlug, getGiftPreview } from "@/lib/gifts";

type Props = { params: Promise<{ slug: string }> };

// Spoiler-free: no photos, letter, memories or sender in any preview text.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    const preview = await getGiftPreview(slug);
    const name = preview?.name ?? null;
    const title = name
        ? `A birthday film is waiting for ${name}`
        : "A birthday film is waiting for you";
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
    const gift = await getGiftBySlug(slug);
    if (!gift) notFound();
    return <PublicFilm gift={gift} />;
}

export default function FilmPage({ params }: Props) {
    return (
        <Suspense fallback={<div style={{ minHeight: "100dvh", background: "var(--color-bg)" }} />}>
            <FilmLoader params={params} />
        </Suspense>
    );
}