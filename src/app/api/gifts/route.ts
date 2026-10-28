import { NextResponse } from "next/server";
import { createHash, randomBytes } from "node:crypto";
import { customAlphabet } from "nanoid";
import { prisma } from "@/lib/prisma";
import {
    TIERS,
    type TierId,
    MEMORY_MAX_CHARS,
    LETTER_MAX_CHARS,
    AI_MAX_REGENERATIONS,
} from "@/lib/config/pricing";
import { THEMES, type ThemeId } from "@/lib/config/themes";
import {
    validateRecipientName,
    validateRelationship,
    validateBirthdayDate,
    validateTone,
    validateMemory1,
    validateMemory2,
    validateMemory3,
    validateTheme,
    validateLetter,
    validateScheduledDate,
} from "@/lib/studio/giftValidation";
import { parseSongUrl } from "@/lib/song/parseSongUrl";
import { fetchSongMetadata } from "@/lib/song/fetchSongMetadata";

// export const runtime = "nodejs"; // Prisma needs the Node runtime

const makeSlug = customAlphabet("abcdefghjkmnpqrstuvwxyz23456789", 10);
const MAX_BODY_CHARS = 20_000;

type Body = Record<string, unknown>;

/** Optional text field: "" when empty, null when invalid or too long. */
function text(v: unknown, max: number): string | null {
    if (v === undefined || v === null || v === "") return "";
    if (typeof v !== "string") return null;
    const s = v.trim();
    return s.length <= max ? s : null;
}

/** "YYYY-MM-DD" to Date. null = empty, undefined = invalid. */
function isoDate(v: unknown): Date | null | undefined {
    if (v === undefined || v === null || v === "") return null;
    if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return undefined;
    const d = new Date(`${v}T00:00:00.000Z`);
    return Number.isNaN(d.getTime()) ? undefined : d;
}

function isUniqueViolation(e: unknown): boolean {
    return typeof e === "object" && e !== null && (e as { code?: string }).code === "P2002";
}

function bad(error: string, status = 400) {
    return NextResponse.json({ error }, { status });
}

export async function POST(request: Request) {
    try {
        const raw = await request.text();
        if (raw.length > MAX_BODY_CHARS) return bad("Request too large", 413);

        let body: Body;
        try {
            body = JSON.parse(raw) as Body;
        } catch {
            return bad("Invalid JSON");
        }

        // Plan
        if (typeof body.tier !== "string" || !Object.prototype.hasOwnProperty.call(TIERS, body.tier)) {
            return bad("Unknown plan");
        }
        const tierId = body.tier as TierId;
        const tier = TIERS[tierId];

        // Validate required text fields
        const nameError = validateRecipientName(body.recipientName);
        if (nameError) return bad(nameError);
        const recipientName = text(body.recipientName, 60);
        if (!recipientName) return bad("Recipient name is required");

        const relError = validateRelationship(body.relationship);
        if (relError) return bad(relError);
        const relationship = text(body.relationship, 40);
        if (!relationship) return bad("Relationship is required");

        // Birthday date (required)
        const birthdayError = validateBirthdayDate(body.birthdayDate);
        if (birthdayError) return bad(birthdayError);
        const birthdayDate = isoDate(body.birthdayDate);
        if (!birthdayDate) return bad("Birthday date is required");

        const letterError = validateLetter(body.letter);
        if (letterError) return bad(letterError);
        const letter = text(body.letter, LETTER_MAX_CHARS);
        if (!letter) return bad("Letter text is required");

        // Memories (memory1 and memory2 are required, memory3 is optional)
        const mem1Error = validateMemory1(body.memory1);
        if (mem1Error) return bad(mem1Error);
        const memory1 = text(body.memory1, MEMORY_MAX_CHARS);
        if (!memory1) return bad("First memory is required");

        const mem2Error = validateMemory2(body.memory2);
        if (mem2Error) return bad(mem2Error);
        const memory2 = text(body.memory2, MEMORY_MAX_CHARS);
        if (!memory2) return bad("Second memory is required");

        const mem3Error = validateMemory3(body.memory3);
        if (mem3Error) return bad(mem3Error);
        const memory3 = text(body.memory3, MEMORY_MAX_CHARS);
        if (memory3 === null) {
            return bad("A memory field is too long or invalid");
        }

        // Tone & theme (both required)
        const toneError = validateTone(body.tone);
        if (toneError) return bad(toneError);
        const tone = body.tone as string;

        const themeError = validateTheme(body.theme);
        if (themeError) return bad(themeError);
        const theme = body.theme as string;
        if (tier.themes === 1 && THEMES[theme as ThemeId].minTier === "premium") {
            return bad("This theme is not part of your plan", 403);
        }

        // Scheduled delivery date is required only when scheduled delivery is switched on
        const isScheduled = body.scheduledDate !== undefined && body.scheduledDate !== null && body.scheduledDate !== "";
        if (isScheduled && !tier.scheduled) {
            return bad("Scheduled delivery is not part of your plan", 403);
        }
        const scheduleError = validateScheduledDate(body.scheduledDate, isScheduled);
        if (scheduleError) return bad(scheduleError);
        const scheduledFor = isScheduled ? isoDate(body.scheduledDate) : null;
        if (isScheduled && !scheduledFor) return bad("Invalid scheduled date");

        const aiUsed = Math.min(
            AI_MAX_REGENERATIONS,
            Math.max(0, Math.floor(Number(body.aiRegenerationsUsed) || 0))
        );
        const showNameInPreview = body.showNameInPreview !== false;
        const lang = /[\u0900-\u097F]/.test(`${recipientName}${letter}`) ? "hi" : "en";

        // Song snapshot validation & storage
        let songProvider: string | null = null;
        let songKind: string | null = null;
        let songId: string | null = null;
        let songUrl: string | null = null;
        let songTitle: string | null = null;
        let songArtist: string | null = null;
        let songThumbUrl: string | null = null;

        if (body.songUrl && typeof body.songUrl === "string" && body.songUrl.trim()) {
            const parsedSong = parseSongUrl(body.songUrl);
            if (!parsedSong) {
                return bad("That doesn't look like a YouTube or Spotify link.");
            }
            const snapshot = await fetchSongMetadata(parsedSong);
            songProvider = snapshot.provider;
            songKind = snapshot.kind;
            songId = snapshot.id;
            songUrl = snapshot.canonicalUrl;
            songTitle = snapshot.title;
            songArtist = snapshot.artist;
            songThumbUrl = snapshot.thumbUrl;
        }

        // Until payment exists, a gift only goes live when this dev flag is on.
        const goLive = process.env.ALLOW_UNPAID_SEAL === "true";
        const now = new Date();
        const expiresAt =
            goLive && tier.linkDays ? new Date(now.getTime() + tier.linkDays * 86_400_000) : null;

        const editToken = randomBytes(24).toString("hex");
        const editTokenHash = createHash("sha256").update(editToken).digest("hex");

        for (let attempt = 0; attempt < 3; attempt++) {
            const slug = makeSlug();
            try {
                await prisma.gift.create({
                    data: {
                        slug,
                        editTokenHash,
                        status: goLive ? "sealed" : "draft",
                        tier: tierId,
                        recipientName,
                        relationship,
                        birthdayDate,
                        tone,
                        memory1,
                        memory2,
                        memory3,
                        theme,
                        letter,
                        lang,
                        aiRegenerationsUsed: aiUsed,
                        scheduledFor,
                        showNameInPreview,
                        songProvider,
                        songKind,
                        songId,
                        songUrl,
                        songTitle,
                        songArtist,
                        songThumbUrl,
                        sealedAt: goLive ? now : null,
                        expiresAt,
                    },
                });
                return NextResponse.json({ slug, editToken, live: goLive }, { status: 201 });
            } catch (e) {
                if (isUniqueViolation(e)) continue; // slug collision: try another
                throw e;
            }
        }
        return bad("Could not create a link, please try again", 500);
    } catch (e) {
        console.error("POST /api/gifts failed", e);
        return bad("Something went wrong", 500);
    }
}