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

// export const runtime = "nodejs"; // Prisma needs the Node runtime

const makeSlug = customAlphabet("abcdefghjkmnpqrstuvwxyz23456789", 10);
const TONES = ["romantic", "best-friend", "family", "funny"];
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

        // Text fields (limits come from the pricing config)
        const recipientName = text(body.recipientName, 60);
        const relationship = text(body.relationship, 40);
        const memory1 = text(body.memory1, MEMORY_MAX_CHARS);
        const memory2 = text(body.memory2, MEMORY_MAX_CHARS);
        const memory3 = text(body.memory3, MEMORY_MAX_CHARS);
        const letter = text(body.letter, LETTER_MAX_CHARS);
        if (
            recipientName === null || relationship === null || memory1 === null ||
            memory2 === null || memory3 === null || letter === null
        ) {
            return bad("A field is too long or invalid");
        }
        if (!recipientName) return bad("Recipient name is required");

        // Tone, theme
        const tone = typeof body.tone === "string" && TONES.includes(body.tone) ? body.tone : null;
        const theme = typeof body.theme === "string" ? body.theme : "warm-letters";
        if (!Object.prototype.hasOwnProperty.call(THEMES, theme)) return bad("Unknown theme");
        if (tier.themes === 1 && THEMES[theme as ThemeId].minTier === "premium") {
            return bad("This theme is not part of your plan", 403);
        }

        // Dates
        const birthdayDate = isoDate(body.birthdayDate);
        const scheduledFor = isoDate(body.scheduledDate);
        if (birthdayDate === undefined || scheduledFor === undefined) return bad("Invalid date");
        if (scheduledFor && !tier.scheduled) {
            return bad("Scheduled delivery is not part of your plan", 403);
        }

        const aiUsed = Math.min(
            AI_MAX_REGENERATIONS,
            Math.max(0, Math.floor(Number(body.aiRegenerationsUsed) || 0))
        );
        const showNameInPreview = body.showNameInPreview !== false;
        const lang = /[\u0900-\u097F]/.test(`${recipientName}${letter}`) ? "hi" : "en";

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