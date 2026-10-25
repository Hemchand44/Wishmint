import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicFilm } from "@/components/film/PublicFilm";
import { MOCK_SLUGS, getGiftBySlug, getPublicPreviewName } from "@/lib/mock";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
    return MOCK_SLUGS.map((slug) => ({ slug }));
}

// Spoiler-free: no photos, letter, memories or sender in any preview text.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    const gift = getGiftBySlug(slug);
    const name = gift ? getPublicPreviewName(gift) : null;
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
    const gift = getGiftBySlug(slug);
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