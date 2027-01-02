import { NextResponse } from "next/server";
import { createHash, randomBytes } from "node:crypto";
import { customAlphabet } from "nanoid";
import { prisma } from "@/lib/prisma";
import {
    TIERS,
    type TierId,
    DEFAULT_TIER_ID,
    MEMORY_MAX_CHARS,
    LETTER_MAX_CHARS,
    AI_MAX_REGENERATIONS,
    CAPTION_MAX_CHARS,
    VOICE_MAX_DURATION_SECONDS,
    PHOTO_MAX_BYTES,
    VOICE_MAX_BYTES,
} from "@/lib/config/pricing";
import { THEMES, type ThemeId } from "@/lib/config/themes";
import { OCCASIONS, asOccasion, isFreeOccasion, type OccasionId } from "@/lib/config/occasions";
import {
    validateRecipientName,
    validateRelationship,
    validateBirthdayDate,
    validateAnniversaryDate,
    validateOccasion,
    validateTone,
    validateMemory1,
    validateMemory2,
    validateMemory3,
    validateTheme,
    validateLetter,
    validateScheduledDate,
    normalizeCreatorPhone,
    validateCreatorPhone,
    normalizeCreatorEmail,
    validateCreatorEmail,
} from "@/lib/studio/giftValidation";
import {
    ALLOWED_PHOTO_FORMATS,
    ALLOWED_VOICE_FORMATS,
    editTokenMatches,
    getCloudinaryConfig,
    giftMediaPrefix,
    signUploadParams,
    verifyCloudinaryAsset,
    type CloudinaryConfig,
    type VerifiedCloudinaryAsset,
} from "@/lib/cloudinary";
import {
    RATE_LIMITS,
    defaultRateLimiter,
    extractClientIp,
    giftAuthIdentity,
    rateLimitExceededResponse,
    type RateLimiter,
} from "@/lib/rateLimit";

const makeSlug = customAlphabet("abcdefghjkmnpqrstuvwxyz23456789", 10);
const makeMediaId = customAlphabet("abcdefghjkmnpqrstuvwxyz23456789", 16);
const MAX_GIFT_BODY_CHARS = 20_000;
const MAX_MEDIA_BODY_CHARS = 40_000;
const ID_TAIL_PATTERN = /^[a-z0-9]{8,32}$/;

type Body = Record<string, unknown>;

export interface GiftRouteDbTx {
    photo: {
        createMany: (args: {
            data: Array<{
                giftId: string;
                position: number;
                publicId: string;
                width: number;
                height: number;
                bytes: number;
                caption: string;
            }>;
        }) => Promise<unknown>;
        updateMany: (args: {
            where: { giftId: string; publicId: string };
            data: { position?: number; caption?: string };
        }) => Promise<unknown>;
        deleteMany: (args: {
            where: { giftId: string; id?: { notIn: string[] } };
        }) => Promise<unknown>;
    };
    gift: {
        update: (args: {
            where: { id: string };
            data: Record<string, unknown>;
        }) => Promise<unknown>;
    };
}

export interface GiftRouteDbClient extends GiftRouteDbTx {
    gift: GiftRouteDbTx["gift"] & {
        create: (args: { data: Record<string, unknown> }) => Promise<unknown>;
        findUnique: (args: {
            where: { slug: string };
            select?: unknown;
        }) => Promise<{
            id: string;
            slug: string;
            editTokenHash: string;
            tier: string;
            status: string;
            voicePublicId: string | null;
            voiceDurationSeconds?: number | null;
            occasion?: string | null;
            photos?: Array<{ id: string; publicId: string | null; caption?: string }>;
            payments?: Array<{ status: string }>;
            _count?: { photos: number };
        } | null>;
    };
    $transaction: <T>(fn: (tx: GiftRouteDbTx) => Promise<T>) => Promise<T>;
}

export interface GiftRouteDeps {
    db?: GiftRouteDbClient;
    getCloudinaryConfig?: () => CloudinaryConfig | null;
    verifyCloudinaryAsset?: (
        cfg: CloudinaryConfig,
        publicId: string,
        resourceType: "image" | "video"
    ) => Promise<VerifiedCloudinaryAsset | null>;
    allowUnpaidSeal?: () => boolean;
    rateLimiter?: RateLimiter;
    now?: () => Date;
}

function defaultDb(): GiftRouteDbClient {
    return prisma as unknown as GiftRouteDbClient;
}

function bad(error: string, status = 400, extra?: Record<string, unknown>) {
    return NextResponse.json({ error, ...extra }, { status });
}

function text(v: unknown, max: number): string | null {
    if (v === undefined || v === null || v === "") return "";
    if (typeof v !== "string") return null;
    const s = v.trim();
    return s.length <= max ? s : null;
}

function isoDate(v: unknown): Date | null | undefined {
    if (v === undefined || v === null || v === "") return null;
    if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return undefined;
    const d = new Date(`${v}T00:00:00.000Z`);
    return Number.isNaN(d.getTime()) ? undefined : d;
}

function isMissingColumn(e: unknown): boolean {
    const code = (e as { code?: string } | null)?.code;
    return code === "P2021" || code === "P2022";
}

function isUniqueViolation(e: unknown): boolean {
    return typeof e === "object" && e !== null && (e as { code?: string }).code === "P2002";
}

function intIn(v: unknown, min: number, max: number): number | null {
    return typeof v === "number" && Number.isInteger(v) && v >= min && v <= max ? v : null;
}

interface ValidatedGiftFields {
    recipientName: string;
    relationship: string;
    birthdayDate: Date | null;
    anniversaryDate: Date | null;
    occasion: OccasionId;
    tone: string;
    memory1: string;
    memory2: string;
    memory3: string;
    theme: string;
    letter: string;
    lang: "hi" | "en";
    aiRegenerationsUsed: number;
    scheduledFor: Date | null;
    showNameInPreview: boolean;
    creatorPhone: string;
    creatorEmail: string | null;
    secretMessage: string;
    promiseOptions: string;
}

function parseAndValidateGiftFields(
    body: Body,
    tier: (typeof TIERS)[TierId]
): { ok: true; data: ValidatedGiftFields } | { ok: false; response: NextResponse } {
    const nameError = validateRecipientName(body.recipientName);
    if (nameError) return { ok: false, response: bad(nameError) };
    const recipientName = text(body.recipientName, 60);
    if (!recipientName) return { ok: false, response: bad("Recipient name is required") };

    const relError = validateRelationship(body.relationship);
    if (relError) return { ok: false, response: bad(relError) };
    const relationship = text(body.relationship, 40);
    if (!relationship) return { ok: false, response: bad("Relationship is required") };

    const occasionError = validateOccasion(body.occasion);
    if (occasionError) return { ok: false, response: bad(occasionError) };
    const occasion = asOccasion(body.occasion);

    // Birthday date is required only for the birthday occasion.
    // Anniversary date is optional. Sorry/valentine ask for no date.
    let birthdayDate: Date | null = null;
    if (OCCASIONS[occasion].hasBirthdayDate) {
        const birthdayError = validateBirthdayDate(body.birthdayDate);
        if (birthdayError) return { ok: false, response: bad(birthdayError) };
        birthdayDate = isoDate(body.birthdayDate) ?? null;
        if (!birthdayDate) return { ok: false, response: bad("Birthday date is required") };
    }
    let anniversaryDate: Date | null = null;
    if (OCCASIONS[occasion].dateField === "anniversary") {
        const anniversaryError = validateAnniversaryDate(body.anniversaryDate);
        if (anniversaryError) return { ok: false, response: bad(anniversaryError) };
        anniversaryDate = isoDate(body.anniversaryDate) ?? null;
    }

    const letterError = validateLetter(body.letter);
    if (letterError) return { ok: false, response: bad(letterError) };
    const letter = text(body.letter, LETTER_MAX_CHARS);
    if (!letter) return { ok: false, response: bad("Letter text is required") };

    const mem1Error = validateMemory1(body.memory1);
    if (mem1Error) return { ok: false, response: bad(mem1Error) };
    const memory1 = text(body.memory1, MEMORY_MAX_CHARS);
    if (!memory1) return { ok: false, response: bad("First memory is required") };

    const mem2Error = validateMemory2(body.memory2);
    if (mem2Error) return { ok: false, response: bad(mem2Error) };
    const memory2 = text(body.memory2, MEMORY_MAX_CHARS);
    if (!memory2) return { ok: false, response: bad("Second memory is required") };

    const mem3Error = validateMemory3(body.memory3);
    if (mem3Error) return { ok: false, response: bad(mem3Error) };
    const memory3 = text(body.memory3, MEMORY_MAX_CHARS);
    if (memory3 === null) {
        return { ok: false, response: bad("A memory field is too long or invalid") };
    }

    const toneError = validateTone(body.tone);
    if (toneError) return { ok: false, response: bad(toneError) };
    const tone = body.tone as string;

    const themeError = validateTheme(body.theme);
    if (themeError) return { ok: false, response: bad(themeError) };
    const theme = body.theme as string;
    if (tier.themes === 1 && THEMES[theme as ThemeId].minTier === "premium") {
        return { ok: false, response: bad("This theme is not part of your plan", 403) };
    }

    const isScheduled =
        OCCASIONS[occasion].hasBirthdayDate &&
        body.scheduledDate !== undefined &&
        body.scheduledDate !== null &&
        body.scheduledDate !== "";
    if (isScheduled && !tier.scheduled) {
        return { ok: false, response: bad("Scheduled delivery is not part of your plan", 403) };
    }
    const scheduleError = validateScheduledDate(body.scheduledDate, isScheduled);
    if (scheduleError) return { ok: false, response: bad(scheduleError) };
    const scheduledFor = isScheduled ? isoDate(body.scheduledDate) : null;
    if (isScheduled && !scheduledFor) {
        return { ok: false, response: bad("Invalid scheduled date") };
    }

    const aiRegenerationsUsed = Math.min(
        AI_MAX_REGENERATIONS,
        Math.max(0, Math.floor(Number(body.aiRegenerationsUsed) || 0))
    );
    const showNameInPreview = body.showNameInPreview !== false;

    const phoneError = validateCreatorPhone(body.creatorPhone);
    if (phoneError) return { ok: false, response: bad(phoneError) };
    const creatorPhone = normalizeCreatorPhone(body.creatorPhone);
    if (!creatorPhone) return { ok: false, response: bad("Valid mobile number is required") };

    const emailError = validateCreatorEmail(body.creatorEmail);
    if (emailError) return { ok: false, response: bad(emailError) };
    const creatorEmail = normalizeCreatorEmail(body.creatorEmail);
    if (creatorEmail === undefined) return { ok: false, response: bad("Invalid email address") };

    // Optional film-activity fields (scratch secret + promise wheel).
    const secretMessage = text(body.secretMessage, 240);
    if (secretMessage === null) {
        return { ok: false, response: bad("Secret message is too long") };
    }
    let promiseList: string[] = [];
    if (Array.isArray(body.promiseOptions)) {
        promiseList = body.promiseOptions.filter(
            (v): v is string => typeof v === "string"
        );
    } else if (typeof body.promiseOptions === "string") {
        promiseList = body.promiseOptions.split(/\r?\n|,/);
    } else if (body.promiseOptions !== undefined && body.promiseOptions !== null) {
        return { ok: false, response: bad("Invalid promise options") };
    }
    promiseList = promiseList
        .map((s) => s.trim().slice(0, 40))
        .filter(Boolean)
        .slice(0, 6);
    const promiseOptions = promiseList.length >= 2 ? JSON.stringify(promiseList) : "";

    const lang = /[\u0900-\u097F]/.test(`${recipientName}${letter}`) ? "hi" : "en";

    return {
        ok: true,
        data: {
            recipientName,
            relationship,
            birthdayDate,
            anniversaryDate,
            occasion,
            tone,
            memory1,
            memory2,
            memory3,
            theme,
            letter,
            lang,
            aiRegenerationsUsed,
            scheduledFor: scheduledFor ?? null,
            showNameInPreview,
            creatorPhone,
            creatorEmail,
            secretMessage,
            promiseOptions,
        },
    };
}

export async function handleCreateGift(request: Request, deps?: GiftRouteDeps) {
    try {
        const limiter = deps?.rateLimiter ?? defaultRateLimiter;
        const ip = extractClientIp(request);
        const burst = await limiter.consume(RATE_LIMITS.giftsCreateIpBurst, ip);
        if (!burst.allowed) return rateLimitExceededResponse(burst);
        const daily = await limiter.consume(RATE_LIMITS.giftsCreateIpDaily, ip);
        if (!daily.allowed) return rateLimitExceededResponse(daily);

        const raw = await request.text();
        if (raw.length > MAX_GIFT_BODY_CHARS) return bad("Request too large", 413);

        let body: Body;
        try {
            body = JSON.parse(raw) as Body;
        } catch {
            return bad("Invalid JSON");
        }

        const tierId: TierId = DEFAULT_TIER_ID;
        const tier = TIERS[tierId];
        const validated = parseAndValidateGiftFields(body, tier);
        if (!validated.ok) return validated.response;

        const goLive = deps?.allowUnpaidSeal
            ? deps.allowUnpaidSeal()
            : process.env.ALLOW_UNPAID_SEAL === "true";
        const now = deps?.now?.() ?? new Date();
        const expiresAt =
            goLive && tier.linkDays ? new Date(now.getTime() + tier.linkDays * 86_400_000) : null;

        const editToken = randomBytes(24).toString("hex");
        const editTokenHash = createHash("sha256").update(editToken).digest("hex");
        const db = deps?.db ?? defaultDb();

        for (let attempt = 0; attempt < 3; attempt++) {
            const slug = makeSlug();
            try {
                const createData = {
                    slug,
                    editTokenHash,
                    status: goLive ? "sealed" : "draft",
                    tier: tierId,
                    ...validated.data,
                    sealedAt: goLive ? now : null,
                    expiresAt,
                };
                try {
                    await db.gift.create({ data: createData });
                } catch (e) {
                    if (!isMissingColumn(e)) throw e;
                    // Activity columns not migrated yet — create without them.
                    const { secretMessage: _s, promiseOptions: _p, occasion: _o, anniversaryDate: _a, ...legacy } = createData;
                    void _s; void _p; void _o;
                    await db.gift.create({ data: legacy });
                }
                return NextResponse.json({ slug, editToken, live: goLive }, { status: 201 });
            } catch (e) {
                if (isUniqueViolation(e)) continue;
                throw e;
            }
        }
        return bad("Could not create a link, please try again", 500);
    } catch (e) {
        console.error("POST /api/gifts failed", e);
        return bad("Something went wrong", 500);
    }
}

export async function handleUpdateGift(
    request: Request,
    slug: string,
    deps?: GiftRouteDeps
) {
    try {
        const limiter = deps?.rateLimiter ?? defaultRateLimiter;
        const ip = extractClientIp(request);
        const ipLimit = await limiter.consume(RATE_LIMITS.giftsUpdateIp, ip);
        if (!ipLimit.allowed) return rateLimitExceededResponse(ipLimit);

        if (!slug || slug.length > 40) return bad("Invalid request");
        const raw = await request.text();
        if (raw.length > MAX_GIFT_BODY_CHARS) return bad("Request too large", 413);

        let body: Body;
        try {
            body = JSON.parse(raw) as Body;
        } catch {
            return bad("Invalid JSON");
        }

        const db = deps?.db ?? defaultDb();
        const gift = await db.gift.findUnique({
            where: { slug },
            select: {
                id: true,
                slug: true,
                editTokenHash: true,
                tier: true,
                status: true,
                payments: { select: { status: true } },
            },
        });
        if (!gift || !editTokenMatches(gift.editTokenHash, body.editToken)) {
            return bad("Not allowed", 403);
        }
        const giftLimit = await limiter.consume(
            RATE_LIMITS.giftsUpdateGift,
            giftAuthIdentity(gift.id, gift.editTokenHash)
        );
        if (!giftLimit.allowed) return rateLimitExceededResponse(giftLimit);
        if (
            gift.status === "sealed" ||
            gift.payments?.some((p) => p.status === "paid")
        ) {
            return bad(
                "This gift is already sealed and cannot be modified.",
                409,
                { code: "ALREADY_SEALED", live: true, slug: gift.slug }
            );
        }
        if (!Object.prototype.hasOwnProperty.call(TIERS, gift.tier)) {
            return bad("Unknown plan", 500);
        }

        const tier = TIERS[gift.tier as TierId];
        const validated = parseAndValidateGiftFields(body, tier);
        if (!validated.ok) return validated.response;

        try {
            await db.gift.update({
                where: { id: gift.id },
                data: { ...validated.data },
            });
        } catch (e) {
            if (!isMissingColumn(e)) throw e;
            const { secretMessage: _s, promiseOptions: _p, occasion: _o, anniversaryDate: _a, ...legacy } = validated.data;
            void _s; void _p; void _o;
            await db.gift.update({ where: { id: gift.id }, data: legacy });
        }

        return NextResponse.json({ slug: gift.slug, live: false });
    } catch (e) {
        console.error("PATCH /api/gifts/[slug] failed", e);
        return bad("Something went wrong", 500);
    }
}


/**
 * Seals a FREE-occasion film (Valentine) without payment, after media
 * upload. Paid occasions are refused here — they seal only through a
 * verified payment, so birthday/sorry can never slip through free.
 */
export async function handleSealFreeGift(
    request: Request,
    slug: string,
    deps?: GiftRouteDeps
) {
    try {
        const limiter = deps?.rateLimiter ?? defaultRateLimiter;
        const ip = extractClientIp(request);
        const ipLimit = await limiter.consume(RATE_LIMITS.giftsUpdateIp, ip);
        if (!ipLimit.allowed) return rateLimitExceededResponse(ipLimit);
        if (!slug || slug.length > 40) return bad("Invalid request");
        let body: Body;
        try {
            body = JSON.parse(await request.text()) as Body;
        } catch {
            return bad("Invalid JSON");
        }
        const db = deps?.db ?? defaultDb();
        const gift = await db.gift.findUnique({
            where: { slug },
            select: {
                id: true,
                slug: true,
                editTokenHash: true,
                tier: true,
                status: true,
                occasion: true,
                _count: { select: { photos: true } },
            },
        });
        if (!gift || !editTokenMatches(gift.editTokenHash, body.editToken)) {
            return bad("Not allowed", 403);
        }
        const giftLimit = await limiter.consume(
            RATE_LIMITS.giftsUpdateGift,
            giftAuthIdentity(gift.id, gift.editTokenHash)
        );
        if (!giftLimit.allowed) return rateLimitExceededResponse(giftLimit);
        if (gift.status === "sealed") {
            return NextResponse.json({ slug: gift.slug, live: true, free: true });
        }
        if (!isFreeOccasion(asOccasion(gift.occasion))) {
            return bad("Payment is required for this film.", 402, {
                code: "PAYMENT_REQUIRED",
            });
        }
        const photoCount = gift._count?.photos ?? gift.photos?.length ?? 0;
        if (photoCount < 1) {
            return bad("Please add at least one photo before sealing.", 400, {
                code: "PHOTO_REQUIRED",
            });
        }
        const tierId = (gift.tier in TIERS ? gift.tier : DEFAULT_TIER_ID) as TierId;
        const tier = TIERS[tierId];
        const now = deps?.now?.() ?? new Date();
        const expiresAt = tier.linkDays
            ? new Date(now.getTime() + tier.linkDays * 86_400_000)
            : null;
        await db.gift.update({
            where: { id: gift.id },
            data: { status: "sealed", sealedAt: now, expiresAt },
        });
        return NextResponse.json({ slug: gift.slug, live: true, free: true });
    } catch (e) {
        console.error("POST /api/gifts/[slug]/seal failed", e);
        return bad("Something went wrong", 500);
    }
}

export async function handleSignUpload(request: Request, deps?: GiftRouteDeps) {
    try {
        const limiter = deps?.rateLimiter ?? defaultRateLimiter;
        const ip = extractClientIp(request);
        const ipLimit = await limiter.consume(RATE_LIMITS.uploadsSignIp, ip);
        if (!ipLimit.allowed) return rateLimitExceededResponse(ipLimit);

        const cfg = (deps?.getCloudinaryConfig ?? getCloudinaryConfig)();
        if (!cfg) return bad("Uploads are not configured", 503);

        let body: Body;
        try {
            body = (await request.json()) as Body;
        } catch {
            return bad("Invalid JSON");
        }

        const slug = typeof body.slug === "string" ? body.slug : "";
        const kind = body.kind === "photo" || body.kind === "voice" ? body.kind : null;
        if (!slug || slug.length > 40 || !kind) return bad("Invalid request");

        // Optional pre-flight validation of declared file size and MIME type
        if (body.bytes !== undefined) {
            const maxBytes = kind === "photo" ? PHOTO_MAX_BYTES : VOICE_MAX_BYTES;
            if (intIn(body.bytes, 1, maxBytes) === null) {
                return bad(
                    kind === "photo"
                        ? "Photo exceeds the maximum allowed size."
                        : "Voice note exceeds the maximum allowed size.",
                    400
                );
            }
        }
        if (body.mimeType !== undefined) {
            const mime = typeof body.mimeType === "string" ? body.mimeType.toLowerCase() : "";
            const expectedPrefix = kind === "photo" ? "image/" : "audio/";
            if (!mime.startsWith(expectedPrefix) && !(kind === "voice" && mime === "video/webm")) {
                return bad("Unsupported file format.", 400);
            }
        }

        const db = deps?.db ?? defaultDb();
        const gift = await db.gift.findUnique({
            where: { slug },
            select: {
                id: true,
                slug: true,
                editTokenHash: true,
                tier: true,
                status: true,
                voicePublicId: true,
                _count: { select: { photos: true } },
            },
        });
        if (!gift || !editTokenMatches(gift.editTokenHash, body.editToken)) {
            return bad("Not allowed", 403);
        }
        const giftLimit = await limiter.consume(
            RATE_LIMITS.uploadsSignGift,
            giftAuthIdentity(gift.id, gift.editTokenHash)
        );
        if (!giftLimit.allowed) return rateLimitExceededResponse(giftLimit);
        if (gift.status === "sealed") {
            return bad("This gift is already sealed", 409, { code: "ALREADY_SEALED" });
        }
        if (!Object.prototype.hasOwnProperty.call(TIERS, gift.tier)) return bad("Unknown plan", 500);
        const tier = TIERS[gift.tier as TierId];

        const photoCount = gift._count?.photos ?? gift.photos?.length ?? 0;
        if (kind === "photo" && photoCount >= tier.photos) {
            return bad("Photo limit reached for this plan", 403);
        }
        if (kind === "voice") {
            if (!tier.voice) return bad("A voice note is not part of this plan", 403);
            if (gift.voicePublicId && body.replaceVoice !== true) {
                return bad("This gift already has a voice note", 409);
            }
        }

        const publicId = `${giftMediaPrefix(gift.id, kind === "photo" ? "photos" : "voice")}${makeMediaId()}`;
        const timestamp = Math.floor((deps?.now?.() ?? new Date()).getTime() / 1000);
        const signature = signUploadParams({ public_id: publicId, timestamp }, cfg.apiSecret);
        const resourceType = kind === "photo" ? "image" : "video";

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

export async function handleSaveGiftMedia(
    request: Request,
    slug: string,
    deps?: GiftRouteDeps
) {
    try {
        const limiter = deps?.rateLimiter ?? defaultRateLimiter;
        const ip = extractClientIp(request);
        const ipLimit = await limiter.consume(RATE_LIMITS.giftsMediaIp, ip);
        if (!ipLimit.allowed) return rateLimitExceededResponse(ipLimit);

        const cfg = (deps?.getCloudinaryConfig ?? getCloudinaryConfig)();
        if (!cfg) return bad("Uploads are not configured", 503);

        const raw = await request.text();
        if (raw.length > MAX_MEDIA_BODY_CHARS) return bad("Request too large", 413);
        let body: Body;
        try {
            body = JSON.parse(raw) as Body;
        } catch {
            return bad("Invalid JSON");
        }

        const db = deps?.db ?? defaultDb();
        const gift = await db.gift.findUnique({
            where: { slug },
            select: {
                id: true,
                slug: true,
                editTokenHash: true,
                tier: true,
                status: true,
                voicePublicId: true,
                photos: { select: { id: true, publicId: true, caption: true } },
            },
        });
        if (!gift || !editTokenMatches(gift.editTokenHash, body.editToken)) {
            return bad("Not allowed", 403);
        }
        const giftLimit = await limiter.consume(
            RATE_LIMITS.giftsMediaGift,
            giftAuthIdentity(gift.id, gift.editTokenHash)
        );
        if (!giftLimit.allowed) return rateLimitExceededResponse(giftLimit);
        if (gift.status === "sealed") {
            return bad("This gift is already sealed", 409, { code: "ALREADY_SEALED" });
        }
        if (!Object.prototype.hasOwnProperty.call(TIERS, gift.tier)) return bad("Unknown plan", 500);
        const tier = TIERS[gift.tier as TierId];

        const sync = body.sync === true;
        const photoPrefix = giftMediaPrefix(gift.id, "photos");
        const voicePrefix = giftMediaPrefix(gift.id, "voice");
        const existingByPublicId = new Map(
            (gift.photos ?? [])
                .filter((p): p is { id: string; publicId: string; caption?: string } => Boolean(p.publicId))
                .map((p) => [p.publicId, p])
        );

        const incoming = Array.isArray(body.photos) ? body.photos : [];
        if (incoming.length > tier.photos) return bad("Too many photos", 403);

        const verifyAsset = deps?.verifyCloudinaryAsset ?? verifyCloudinaryAsset;
        const seenInPayload = new Set<string>();

        const newPhotoRows: Array<{
            publicId: string;
            width: number;
            height: number;
            bytes: number;
            caption: string;
            position: number;
        }> = [];
        const existingPhotoUpdates: Array<{ publicId: string; position: number; caption: string }> = [];
        const keptDbIds: string[] = [];

        for (let i = 0; i < incoming.length; i++) {
            const p = incoming[i] as Body;
            const publicId = typeof p.publicId === "string" ? p.publicId : "";
            if (!publicId.startsWith(photoPrefix) || !ID_TAIL_PATTERN.test(publicId.slice(photoPrefix.length))) {
                return bad("Invalid file");
            }
            if (seenInPayload.has(publicId)) continue;
            seenInPayload.add(publicId);

            const caption = typeof p.caption === "string" ? p.caption.trim() : "";
            if (caption.length > CAPTION_MAX_CHARS) {
                return bad("Invalid photo details");
            }

            const existing = existingByPublicId.get(publicId);
            if (existing) {
                keptDbIds.push(existing.id);
                if (sync) {
                    existingPhotoUpdates.push({ publicId, position: i, caption });
                }
                continue;
            }

            const width = intIn(p.width, 1, 20000);
            const height = intIn(p.height, 1, 20000);
            const bytes = intIn(p.bytes, 1, PHOTO_MAX_BYTES);
            if (width === null || height === null || bytes === null) {
                return bad("Invalid photo details");
            }

            let asset: VerifiedCloudinaryAsset | null;
            try {
                asset = await verifyAsset(cfg, publicId, "image");
            } catch (e) {
                console.error("Cloudinary photo verification failed", e);
                return bad("Could not verify uploaded photo. Please try again.", 503);
            }
            if (!asset) {
                return bad("Uploaded photo could not be verified");
            }
            if (
                !ALLOWED_PHOTO_FORMATS.has(asset.format) ||
                asset.bytes < 1 ||
                asset.bytes > PHOTO_MAX_BYTES ||
                (asset.width !== undefined && (asset.width < 1 || asset.width > 20000)) ||
                (asset.height !== undefined && (asset.height < 1 || asset.height > 20000))
            ) {
                return bad("Invalid photo format or size");
            }

            newPhotoRows.push({
                publicId,
                width: asset.width ?? width,
                height: asset.height ?? height,
                bytes: asset.bytes,
                caption,
                position: sync ? i : (gift.photos?.length ?? 0) + newPhotoRows.length,
            });
        }

        const resultingCount = sync
            ? keptDbIds.length + newPhotoRows.length
            : (gift.photos?.length ?? 0) + newPhotoRows.length;
        if (resultingCount > tier.photos) {
            return bad("Photo limit reached for this plan", 403);
        }

        // ── Voice note ───────────────────────────────────────────
        let voiceUpdate: { publicId: string | null; durationSeconds: number | null } | null = null;
        if (body.voice !== undefined && body.voice !== null) {
            const v = body.voice as Body;
            const publicId = typeof v.publicId === "string" ? v.publicId : "";
            const durationSeconds = intIn(v.durationSeconds, 1, VOICE_MAX_DURATION_SECONDS + 5);
            if (!tier.voice) return bad("A voice note is not part of this plan", 403);
            if (
                !publicId.startsWith(voicePrefix) ||
                !ID_TAIL_PATTERN.test(publicId.slice(voicePrefix.length)) ||
                durationSeconds === null
            ) {
                return bad("Invalid voice note");
            }
            if (publicId !== gift.voicePublicId) {
                if (gift.voicePublicId && !sync) {
                    return bad("This gift already has a voice note", 409);
                }
                let asset: VerifiedCloudinaryAsset | null;
                try {
                    asset = await verifyAsset(cfg, publicId, "video");
                } catch (e) {
                    console.error("Cloudinary voice verification failed", e);
                    return bad("Could not verify uploaded voice note. Please try again.", 503);
                }
                if (!asset) {
                    return bad("Uploaded voice note could not be verified");
                }
                if (
                    !ALLOWED_VOICE_FORMATS.has(asset.format) ||
                    asset.bytes < 1 ||
                    asset.bytes > VOICE_MAX_BYTES
                ) {
                    return bad("Invalid voice note format or size");
                }
                voiceUpdate = { publicId, durationSeconds };
            }
        } else if (sync && body.voice === null && gift.voicePublicId) {
            voiceUpdate = { publicId: null, durationSeconds: null };
        }

        await db.$transaction(async (tx) => {
            if (sync) {
                await tx.photo.deleteMany({
                    where: { giftId: gift.id, id: { notIn: keptDbIds } },
                });
                for (const upd of existingPhotoUpdates) {
                    await tx.photo.updateMany({
                        where: { giftId: gift.id, publicId: upd.publicId },
                        data: { position: upd.position, caption: upd.caption },
                    });
                }
            }
            if (newPhotoRows.length > 0) {
                await tx.photo.createMany({
                    data: newPhotoRows.map((r) => ({ giftId: gift.id, ...r })),
                });
            }
            if (voiceUpdate) {
                await tx.gift.update({
                    where: { id: gift.id },
                    data: {
                        voicePublicId: voiceUpdate.publicId,
                        voiceDurationSeconds: voiceUpdate.durationSeconds,
                    },
                });
            }
        });

        return NextResponse.json({
            savedPhotos: newPhotoRows.length,
            totalPhotos: resultingCount,
            savedVoice: voiceUpdate !== null && voiceUpdate.publicId !== null,
        });
    } catch (e) {
        console.error("POST /api/gifts/[slug]/media failed", e);
        return bad("Something went wrong", 500);
    }
}
