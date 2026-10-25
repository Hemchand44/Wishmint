import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
    TIERS,
    type TierId,
    CAPTION_MAX_CHARS,
    VOICE_MAX_DURATION_SECONDS,
} from "@/lib/config/pricing";
import { editTokenMatches, giftMediaPrefix } from "@/lib/cloudinary";

const MAX_BODY_CHARS = 40_000;

function bad(error: string, status = 400) {
    return NextResponse.json({ error }, { status });
}

function intIn(v: unknown, min: number, max: number): number | null {
    return typeof v === "number" && Number.isInteger(v) && v >= min && v <= max ? v : null;
}

/** Saves what the browser uploaded. Only files under this gift's own folder are accepted. */
export async function POST(
    request: Request,
    { params }: { params: Promise<{ slug: string }> }
) {
    try {
        const { slug } = await params;

        const raw = await request.text();
        if (raw.length > MAX_BODY_CHARS) return bad("Request too large", 413);
        let body: Record<string, unknown>;
        try {
            body = JSON.parse(raw) as Record<string, unknown>;
        } catch {
            return bad("Invalid JSON");
        }

        const gift = await prisma.gift.findUnique({
            where: { slug },
            select: {
                id: true,
                editTokenHash: true,
                tier: true,
                voicePublicId: true,
                photos: { select: { publicId: true } },
            },
        });
        if (!gift || !editTokenMatches(gift.editTokenHash, body.editToken)) {
            return bad("Not allowed", 403);
        }
        if (!Object.prototype.hasOwnProperty.call(TIERS, gift.tier)) return bad("Unknown plan", 500);
        const tier = TIERS[gift.tier as TierId];

        const photoPrefix = giftMediaPrefix(gift.id, "photos");
        const voicePrefix = giftMediaPrefix(gift.id, "voice");
        const idTail = /^[a-z0-9]{8,32}$/;

        // ── Photos ───────────────────────────────────────────────
        const incoming = Array.isArray(body.photos) ? body.photos : [];
        if (incoming.length > tier.photos) return bad("Too many photos", 403);

        const known = new Set(gift.photos.map((p) => p.publicId));
        const photoRows: {
            publicId: string;
            width: number;
            height: number;
            bytes: number;
            caption: string;
        }[] = [];

        for (const item of incoming) {
            const p = item as Record<string, unknown>;
            const publicId = typeof p.publicId === "string" ? p.publicId : "";
            if (!publicId.startsWith(photoPrefix) || !idTail.test(publicId.slice(photoPrefix.length))) {
                return bad("Invalid file");
            }
            if (known.has(publicId)) continue; // already saved, ignore repeats
            const width = intIn(p.width, 1, 20000);
            const height = intIn(p.height, 1, 20000);
            const bytes = intIn(p.bytes, 0, 50 * 1024 * 1024);
            const caption = typeof p.caption === "string" ? p.caption.trim() : "";
            if (width === null || height === null || bytes === null || caption.length > CAPTION_MAX_CHARS) {
                return bad("Invalid photo details");
            }
            known.add(publicId);
            photoRows.push({ publicId, width, height, bytes, caption });
        }
        if (gift.photos.length + photoRows.length > tier.photos) {
            return bad("Photo limit reached for this plan", 403);
        }

        // ── Voice note ───────────────────────────────────────────
        let voice: { publicId: string; durationSeconds: number } | null = null;
        if (body.voice !== undefined && body.voice !== null) {
            const v = body.voice as Record<string, unknown>;
            const publicId = typeof v.publicId === "string" ? v.publicId : "";
            const durationSeconds = intIn(v.durationSeconds, 1, VOICE_MAX_DURATION_SECONDS + 5);
            if (!tier.voice) return bad("A voice note is not part of this plan", 403);
            if (gift.voicePublicId) return bad("This gift already has a voice note", 409);
            if (
                !publicId.startsWith(voicePrefix) ||
                !idTail.test(publicId.slice(voicePrefix.length)) ||
                durationSeconds === null
            ) {
                return bad("Invalid voice note");
            }
            voice = { publicId, durationSeconds };
        }

        // ── Save ─────────────────────────────────────────────────
        const start = gift.photos.length;
        await prisma.$transaction([
            prisma.photo.createMany({
                data: photoRows.map((r, i) => ({ giftId: gift.id, position: start + i, ...r })),
            }),
            ...(voice
                ? [
                    prisma.gift.update({
                        where: { id: gift.id },
                        data: {
                            voicePublicId: voice.publicId,
                            voiceDurationSeconds: voice.durationSeconds,
                        },
                    }),
                ]
                : []),
        ]);

        return NextResponse.json({ savedPhotos: photoRows.length, savedVoice: voice !== null });
    } catch (e) {
        console.error("POST /api/gifts/[slug]/media failed", e);
        return bad("Something went wrong", 500);
    }
}