import { NextResponse } from "next/server";
import { customAlphabet } from "nanoid";
import { prisma } from "@/lib/prisma";
import { TIERS, type TierId } from "@/lib/config/pricing";
import {
    getCloudinaryConfig,
    signUploadParams,
    editTokenMatches,
    giftMediaPrefix,
} from "@/lib/cloudinary";

const makeId = customAlphabet("abcdefghjkmnpqrstuvwxyz23456789", 16);

function bad(error: string, status = 400) {
    return NextResponse.json({ error }, { status });
}

// TODO before launch: rate limit this route (per IP and per gift).
export async function POST(request: Request) {
    try {
        const cfg = getCloudinaryConfig();
        if (!cfg) return bad("Uploads are not configured", 503);

        let body: Record<string, unknown>;
        try {
            body = (await request.json()) as Record<string, unknown>;
        } catch {
            return bad("Invalid JSON");
        }

        const slug = typeof body.slug === "string" ? body.slug : "";
        const kind = body.kind === "photo" || body.kind === "voice" ? body.kind : null;
        if (!slug || slug.length > 40 || !kind) return bad("Invalid request");

        const gift = await prisma.gift.findUnique({
            where: { slug },
            select: {
                id: true,
                editTokenHash: true,
                tier: true,
                voicePublicId: true,
                _count: { select: { photos: true } },
            },
        });
        if (!gift || !editTokenMatches(gift.editTokenHash, body.editToken)) {
            return bad("Not allowed", 403);
        }
        if (!Object.prototype.hasOwnProperty.call(TIERS, gift.tier)) return bad("Unknown plan", 500);
        const tier = TIERS[gift.tier as TierId];

        // Limits come from the pricing config, enforced here and not only in the UI
        if (kind === "photo" && gift._count.photos >= tier.photos) {
            return bad("Photo limit reached for this plan", 403);
        }
        if (kind === "voice") {
            if (!tier.voice) return bad("A voice note is not part of this plan", 403);
            if (gift.voicePublicId) return bad("This gift already has a voice note", 409);
        }

        const publicId = `${giftMediaPrefix(gift.id, kind === "photo" ? "photos" : "voice")}${makeId()}`;
        const timestamp = Math.floor(Date.now() / 1000);
        const signature = signUploadParams({ public_id: publicId, timestamp }, cfg.apiSecret);
        const resourceType = kind === "photo" ? "image" : "video"; // Cloudinary stores audio as "video"

        return NextResponse.json({
            cloudName: cfg.cloudName,
            apiKey: cfg.apiKey,
            timestamp,
            signature,
            publicId,
            resourceType,
            uploadUrl: `https://api.cloudinary.com/v1_1/${cfg.cloudName}/${resourceType}/upload`,
        });
    } catch (e) {
        console.error("POST /api/uploads/sign failed", e);
        return bad("Something went wrong", 500);
    }
}