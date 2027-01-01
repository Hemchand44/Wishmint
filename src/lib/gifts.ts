import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { giftAarav, type MockGift } from "@/lib/mock/gift-aarav";
import { giftAnniversaryDemo, giftSorryDemo, giftValentineDemo } from "@/lib/mock/gift-occasions";
import { asOccasion, occasionFinaleMessage, type OccasionId } from "@/lib/config/occasions";
import { THEMES, type ThemeId } from "@/lib/config/themes";
import {
    normalisePromiseOptions,
    normaliseSecretMessage,
} from "@/lib/film/activities";

export type FilmGift = MockGift;

export type GiftStatusResult =
    | { status: "ready"; gift: FilmGift | MockGift }
    | { status: "locked"; firstName: string; opensOn: string };

/** Explicit allowlist of static fallback demos served without DB records. */
const STATIC_DEMO_GIFTS: Record<string, MockGift> = {
    aarav: giftAarav,
    "sorry-demo": giftSorryDemo,
    "valentine-demo": giftValentineDemo,
    "anniversary-demo": giftAnniversaryDemo,
};

function getStaticDemoGift(slug: string): MockGift | null {
    return Object.hasOwn(STATIC_DEMO_GIFTS, slug) ? STATIC_DEMO_GIFTS[slug] : null;
}

function formatSafePreviewName(recipientName: string, showNameInPreview: boolean): string | null {
    const first = recipientName.trim().split(/\s+/)[0] ?? "";
    const safe = showNameInPreview && /^[\p{Script=Latin}'’.-]+$/u.test(first);
    return safe ? first : null;
}

const THEME_IDS = Object.keys(THEMES) as string[];
const TONES = ["romantic", "best-friend", "family", "funny"] as const;

function asTheme(v: string): ThemeId {
    return THEME_IDS.includes(v) ? (v as ThemeId) : "warm-letters";
}

function asTone(v: string | null): MockGift["tone"] {
    return (TONES as readonly string[]).includes(v ?? "") ? (v as MockGift["tone"]) : "family";
}

/** Same id always gives the same tilt, within the theme's max angle. */
function seededTilt(id: string, max: number): number {
    let h = 0;
    for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
    const n = (Math.abs(h) % 1000) / 1000;
    return Math.round((n * 2 - 1) * max * 10) / 10;
}

/** Demo photos use a full URL. Real photos are built from the Cloudinary public_id. */
function photoSrc(p: { externalUrl: string | null; publicId: string | null }): string {
    if (p.externalUrl) return p.externalUrl;
    const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    if (p.publicId && cloud) {
        return `https://res.cloudinary.com/${cloud}/image/upload/f_auto,q_auto,w_1200/${p.publicId}`;
    }
    return "";
}


/** Voice notes are delivered as mp3 so every browser can play them. */
function voiceUrl(publicId: string | null): string | undefined {
    const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    if (!publicId || publicId.startsWith("demo-") || !cloud) return undefined;
    return `https://res.cloudinary.com/${cloud}/video/upload/${publicId}.mp3`;
}

function isLive(row: { status: string; expiresAt: Date | null }): boolean {
    if (row.status !== "sealed") return false;
    return !row.expiresAt || row.expiresAt.getTime() > Date.now();
}

/** Lightweight existence and liveness check for 404 routing before streaming. */
export async function isGiftAccessibleBySlug(slug: string): Promise<boolean> {
    if (getStaticDemoGift(slug) !== null) return true;
    const row = await prisma.gift.findUnique({
        where: { slug },
        select: { status: true, expiresAt: true },
    });
    return row !== null && isLive(row);
}

/** Full gift for the recipient page. Returns null if missing, unsealed or expired. */
export async function getGiftBySlug(slug: string): Promise<GiftStatusResult | null> {
    const row = await prisma.gift.findUnique({
        where: { slug },
        select: {
            id: true,
            recipientName: true,
            relationship: true,
            tone: true,
            memory1: true,
            memory2: true,
            memory3: true,
            theme: true,
            letter: true,
            lang: true,
            scheduledFor: true,
            voicePublicId: true,
            voiceDurationSeconds: true,
            status: true,
            expiresAt: true,
            photos: { orderBy: { position: "asc" } },
        },
    });
    if (!row || !isLive(row)) {
        const demo = getStaticDemoGift(slug);
        return demo ? { status: "ready", gift: demo } : null;
    }

    // A gift is locked while today's date in India (Asia/Kolkata) is before scheduledFor
    if (row.scheduledFor) {
        await connection();
        const todayStr = new Intl.DateTimeFormat("en-CA", {
            timeZone: "Asia/Kolkata",
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
        }).format(new Date());

        const scheduledStr = new Intl.DateTimeFormat("en-CA", {
            timeZone: "UTC",
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
        }).format(row.scheduledFor);

        if (todayStr < scheduledStr) {
            const firstName = row.recipientName.trim().split(/\s+/)[0] || "you";
            const opensOn = new Intl.DateTimeFormat("en-US", {
                dateStyle: "long",
                timeZone: "UTC",
            }).format(row.scheduledFor);

            return {
                status: "locked",
                firstName,
                opensOn,
            };
        }
    }

    let occasion: OccasionId = "birthday";
    let secretMessage = normaliseSecretMessage(undefined);
    let promiseOptions = normalisePromiseOptions(undefined);
    try {
        const activity = await prisma.gift.findUnique({
            where: { slug },
            select: { secretMessage: true, promiseOptions: true, occasion: true },
        });
        if (activity) {
            occasion = asOccasion(activity.occasion);
            secretMessage = normaliseSecretMessage(activity.secretMessage, occasion);
            promiseOptions = normalisePromiseOptions(activity.promiseOptions);
        }
    } catch {
        // Columns not migrated yet — defaults above keep the film working.
    }

    const theme = asTheme(row.theme);
    const tiltMax = THEMES[theme].tiltMax;

    const rawMemories = [row.memory1, row.memory2, row.memory3];
    const memories = rawMemories
        .map((m) => (typeof m === "string" ? m.trim() : ""))
        .filter((m) => m.length > 0);

    return {
        status: "ready",
        gift: {
            id: row.id,
            recipientName: row.recipientName,
            relationship: row.relationship,
            tone: asTone(row.tone),
            theme,
            memories: memories.length > 0 ? memories : undefined,
            photos: row.photos
                .map((p) => ({
                    id: p.id,
                    src: photoSrc(p),
                    caption: p.caption,
                    tiltSeed: seededTilt(p.id, tiltMax),
                    aspectRatio: p.width > 0 && p.height > 0 ? p.width / p.height : undefined,
                }))
                .filter((p) => p.src !== ""),
            hasVoiceNote: row.voicePublicId !== null,
            voiceDurationSeconds: row.voiceDurationSeconds ?? undefined,
            voiceSrc: voiceUrl(row.voicePublicId), // real audio URL arrives with the Cloudinary step
            letter: row.letter,
            lang: row.lang === "hi" ? "hi" : "en",
            occasion,
            finaleMessage: occasionFinaleMessage(occasion, row.recipientName),
            slug,
            secretMessage,
            promiseOptions,
        },
    };
}

/**
 * Spoiler-free info for link previews: first name (only if the sender allows it
 * and it is Latin script, because the preview image has no Devanagari font yet)
 * and the theme. No photos, letter or memories.
 */
export async function getGiftPreview(
    slug: string
): Promise<{ name: string | null; themeId: ThemeId; occasion: OccasionId } | null> {
    const row = await prisma.gift.findUnique({
        where: { slug },
        select: {
            recipientName: true,
            theme: true,
            showNameInPreview: true,
            status: true,
            expiresAt: true,
        },
    });
    if (!row || !isLive(row)) {
        const demo = getStaticDemoGift(slug);
        if (!demo) return null;
        return {
            name: formatSafePreviewName(demo.recipientName, true),
            themeId: demo.theme,
            occasion: asOccasion(demo.occasion),
        };
    }

    let occasion: OccasionId = "birthday";
    try {
        const extra = await prisma.gift.findUnique({
            where: { slug },
            select: { occasion: true },
        });
        if (extra) occasion = asOccasion(extra.occasion);
    } catch {
        // occasion column not migrated yet — birthday wording is the fallback.
    }
    return {
        name: formatSafePreviewName(row.recipientName, row.showNameInPreview),
        themeId: asTheme(row.theme),
        occasion,
    };
}