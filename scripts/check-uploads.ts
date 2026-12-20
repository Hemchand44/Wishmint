// scripts/check-uploads.ts
// Offline tests for upload safety, media verification, draft editing, and pending storage.
// Run with: npx tsx --test scripts/check-uploads.ts

import test from "node:test";
import assert from "node:assert/strict";
import { createHash, createHmac } from "node:crypto";
import {
    handleCreateGift,
    handleUpdateGift,
    handleSignUpload,
    handleSaveGiftMedia,
    type GiftRouteDbClient,
    type GiftRouteDbTx,
    type GiftRouteDeps,
} from "../src/lib/giftRoutes";
import {
    handleCreateOrder,
    handleVerifyPayment,
    type PaymentRouteDeps,
} from "../src/lib/paymentRoutes";
import type { PaymentDbClient, PaymentDbTx } from "../src/lib/payments";
import type { CloudinaryConfig, VerifiedCloudinaryAsset } from "../src/lib/cloudinary";
import type { RazorpayConfig } from "../src/lib/razorpay";
import { PHOTO_MAX_BYTES } from "../src/lib/config/pricing";
import { uploadGiftMedia } from "../src/lib/studio/uploadMedia";
import { payForGift } from "../src/lib/studio/payment";
import {
    PENDING_GIFT_KEY,
    PENDING_GIFT_TTL_MS,
    savePendingGift,
    loadPendingGift,
    clearPendingGift,
    type StorageLike,
} from "../src/lib/studio/pendingGift";
import {
    DRAFT_STORAGE_KEY,
    loadDraftFromStorage,
    saveDraftToStorage,
    clearDraftFromStorage,
} from "../src/lib/studio/DraftContext";
import { EMPTY_DRAFT } from "../src/lib/studio/draftTypes";
import type { RateLimiter } from "../src/lib/rateLimit";

const noopRateLimiter: RateLimiter = {
    consume: async (rule) => ({
        allowed: true,
        limit: rule.limit,
        remaining: rule.limit,
        retryAfterSeconds: 0,
        resetAt: new Date(Date.now() + rule.windowMs),
    }),
};

interface GiftRow {
    id: string;
    slug: string;
    editTokenHash: string;
    tier: string;
    status: string;
    voicePublicId: string | null;
    voiceDurationSeconds: number | null;
    recipientName: string;
    letter: string;
    sealedAt: Date | null;
    expiresAt: Date | null;
    [key: string]: unknown;
}

interface PhotoRow {
    id: string;
    giftId: string;
    publicId: string | null;
    externalUrl: string | null;
    width: number;
    height: number;
    bytes: number;
    caption: string;
    position: number;
}

interface PaymentRow {
    id: string;
    giftId: string;
    razorpayOrderId: string;
    razorpayPaymentId: string | null;
    amount: number;
    currency: string;
    status: string;
    createdAt: Date;
    paidAt: Date | null;
}

const CLOUDINARY_CFG: CloudinaryConfig = {
    cloudName: "demo-cloud",
    apiKey: "cld_key_123",
    apiSecret: "cld_secret_456",
};

const RAZORPAY_CFG: RazorpayConfig = {
    keyId: "rzp_test_mock",
    keySecret: "rzp_secret_123",
};

function signCheckout(orderId: string, paymentId: string): string {
    return createHmac("sha256", RAZORPAY_CFG.keySecret)
        .update(`${orderId}|${paymentId}`)
        .digest("hex");
}

function sha256(v: string): string {
    return createHash("sha256").update(v).digest("hex");
}

function jsonRequest(url: string, method: string, body: unknown): Request {
    return new Request(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
    });
}

function validGiftPayload(overrides?: Record<string, unknown>) {
    return {
        tier: "standard",
        recipientName: "Aanya",
        relationship: "Best friend",
        birthdayDate: "1998-05-12",
        tone: "best-friend",
        memory1: "Midnight chai on the terrace",
        memory2: "Your contagious laugh",
        memory3: "Goa sunset",
        theme: "warm-letters",
        letter: "Happy birthday! Wishing you endless joy.",
        creatorPhone: "9876543210",
        creatorEmail: "",
        aiRegenerationsUsed: 0,
        scheduledDate: null,
        showNameInPreview: true,
        ...overrides,
    };
}

function createUnifiedMockDb() {
    const gifts = new Map<string, GiftRow>();
    const photos = new Map<string, PhotoRow>();
    const payments = new Map<string, PaymentRow>();
    let giftSeq = 0;
    let photoSeq = 0;
    let paySeq = 0;

    function cloneGift(g: GiftRow): GiftRow {
        return {
            ...g,
            sealedAt: g.sealedAt ? new Date(g.sealedAt.getTime()) : null,
            expiresAt: g.expiresAt ? new Date(g.expiresAt.getTime()) : null,
        };
    }

    function giftRelations(giftId: string) {
        const giftPhotos = [...photos.values()]
            .filter((p) => p.giftId === giftId)
            .sort((a, b) => a.position - b.position)
            .map((p) => ({ ...p }));
        const giftPayments = [...payments.values()]
            .filter((p) => p.giftId === giftId)
            .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
            .map((p) => ({
                ...p,
                createdAt: new Date(p.createdAt.getTime()),
                paidAt: p.paidAt ? new Date(p.paidAt.getTime()) : null,
            }));
        return { giftPhotos, giftPayments };
    }

    const giftTx: GiftRouteDbTx = {
        photo: {
            createMany: async ({ data }) => {
                for (const row of data) {
                    const id = `photo_${++photoSeq}`;
                    photos.set(id, { id, externalUrl: null, ...row });
                }
                return { count: data.length };
            },
            updateMany: async ({ where, data }) => {
                let count = 0;
                for (const [id, p] of photos.entries()) {
                    if (p.giftId === where.giftId && p.publicId === where.publicId) {
                        photos.set(id, { ...p, ...data });
                        count++;
                    }
                }
                return { count };
            },
            deleteMany: async ({ where }) => {
                let count = 0;
                for (const [id, p] of photos.entries()) {
                    if (p.giftId !== where.giftId) continue;
                    if (where.id?.notIn && where.id.notIn.includes(id)) continue;
                    photos.delete(id);
                    count++;
                }
                return { count };
            },
        },
        gift: {
            update: async ({ where, data }) => {
                const g = gifts.get(where.id);
                if (!g) throw new Error("Missing gift");
                const next = { ...g, ...data };
                gifts.set(where.id, next);
                return cloneGift(next);
            },
        },
    };

    const giftDb: GiftRouteDbClient = {
        ...giftTx,
        gift: {
            ...giftTx.gift,
            create: async ({ data }) => {
                const slug = String(data.slug);
                for (const g of gifts.values()) {
                    if (g.slug === slug) {
                        const err = new Error("Unique slug") as Error & { code: string };
                        err.code = "P2002";
                        throw err;
                    }
                }
                const id = `gift_${++giftSeq}`;
                const row: GiftRow = {
                    id,
                    slug,
                    editTokenHash: String(data.editTokenHash),
                    tier: String(data.tier ?? "standard"),
                    status: String(data.status ?? "draft"),
                    voicePublicId: null,
                    voiceDurationSeconds: null,
                    recipientName: String(data.recipientName ?? ""),
                    letter: String(data.letter ?? ""),
                    sealedAt: (data.sealedAt as Date | null) ?? null,
                    expiresAt: (data.expiresAt as Date | null) ?? null,
                    ...data,
                };
                gifts.set(id, row);
                return cloneGift(row);
            },
            findUnique: async ({ where }) => {
                const g = [...gifts.values()].find((item) => item.slug === where.slug);
                if (!g) return null;
                const { giftPhotos, giftPayments } = giftRelations(g.id);
                return {
                    ...cloneGift(g),
                    photos: giftPhotos,
                    payments: giftPayments,
                    _count: { photos: giftPhotos.length },
                };
            },
        },
        $transaction: async <T>(fn: (tx: GiftRouteDbTx) => Promise<T>) => fn(giftTx),
    };

    const paymentTx: PaymentDbTx = {
        payment: {
            findUnique: async ({ where }) => {
                const p = [...payments.values()].find(
                    (item) => item.razorpayOrderId === where.razorpayOrderId
                );
                if (!p) return null;
                const g = gifts.get(p.giftId);
                if (!g) return null;
                return {
                    ...p,
                    gift: {
                        id: g.id,
                        slug: g.slug,
                        tier: g.tier,
                        status: g.status,
                        sealedAt: g.sealedAt,
                    },
                };
            },
            updateMany: async ({ where, data }) => {
                let count = 0;
                for (const [id, p] of payments.entries()) {
                    if (where.id && p.id !== where.id) continue;
                    if (where.razorpayOrderId && p.razorpayOrderId !== where.razorpayOrderId) continue;
                    if (typeof where.status === "string" && p.status !== where.status) continue;
                    if (
                        typeof where.status === "object" &&
                        where.status?.not !== undefined &&
                        p.status === where.status.not
                    ) {
                        continue;
                    }
                    payments.set(id, { ...p, ...data });
                    count++;
                }
                return { count };
            },
        },
        gift: {
            updateMany: async ({ where, data }) => {
                let count = 0;
                for (const [id, g] of gifts.entries()) {
                    if (g.id === where.id && g.status !== where.status.not) {
                        gifts.set(id, { ...g, ...data });
                        count++;
                    }
                }
                return { count };
            },
        },
    };

    const paymentDb: PaymentDbClient = {
        ...paymentTx,
        gift: {
            ...paymentTx.gift,
            findUnique: async ({ where }) => {
                const g = [...gifts.values()].find((item) => item.slug === where.slug);
                if (!g) return null;
                const { giftPhotos, giftPayments } = giftRelations(g.id);
                return {
                    ...cloneGift(g),
                    photos: giftPhotos,
                    payments: giftPayments,
                };
            },
        },
        payment: {
            ...paymentTx.payment,
            create: async ({ data }) => {
                for (const existing of payments.values()) {
                    if (existing.razorpayOrderId === data.razorpayOrderId) {
                        const err = new Error("Unique order") as Error & { code: string };
                        err.code = "P2002";
                        throw err;
                    }
                }
                const id = `pay_${++paySeq}`;
                const row: PaymentRow = {
                    id,
                    giftId: data.giftId,
                    razorpayOrderId: data.razorpayOrderId,
                    razorpayPaymentId: null,
                    amount: data.amount,
                    currency: data.currency,
                    status: data.status,
                    createdAt: data.createdAt ?? new Date(1_700_000_000_000 + paySeq * 1000),
                    paidAt: null,
                };
                payments.set(id, row);
                return row;
            },
            deleteMany: async ({ where }) => {
                let count = 0;
                for (const [id, p] of payments.entries()) {
                    if (where.id && p.id !== where.id) continue;
                    if (where.razorpayOrderId && p.razorpayOrderId !== where.razorpayOrderId) continue;
                    if (where.status && p.status !== where.status) continue;
                    if (where.createdAt?.lte && p.createdAt.getTime() > where.createdAt.lte.getTime()) {
                        continue;
                    }
                    payments.delete(id);
                    count++;
                }
                return { count };
            },
        },
        $transaction: async <T>(fn: (tx: PaymentDbTx) => Promise<T>) => fn(paymentTx),
    };

    return {
        giftDb,
        paymentDb,
        getGiftCount: () => gifts.size,
        getGiftBySlug: (slug: string) => [...gifts.values()].find((g) => g.slug === slug)!,
        getGiftPhotos: (giftId: string) =>
            [...photos.values()]
                .filter((p) => p.giftId === giftId)
                .sort((a, b) => a.position - b.position),
        getGiftPayments: (giftId: string) =>
            [...payments.values()].filter((p) => p.giftId === giftId),
    };
}

test("1 & 2. Cloudinary upload failure blocks Checkout and retry reuses the same draft", async () => {
    const mock = createUnifiedMockDb();
    const cloudinaryAssets = new Map<string, VerifiedCloudinaryAsset>();
    let orderCreateCalls = 0;

    const giftDeps: GiftRouteDeps = {
        db: mock.giftDb,
        rateLimiter: noopRateLimiter,
        getCloudinaryConfig: () => CLOUDINARY_CFG,
        verifyCloudinaryAsset: async (_cfg, publicId) => cloudinaryAssets.get(publicId) ?? null,
        allowUnpaidSeal: () => false,
    };

    const paymentDeps: PaymentRouteDeps = {
        db: mock.paymentDb,
        rateLimiter: noopRateLimiter,
        getRazorpayConfig: () => RAZORPAY_CFG,
        createOrder: async (_cfg, input) => ({
            id: `order_${++orderCreateCalls}`,
            amount: input.amountPaise,
            currency: "INR",
        }),
        fetchOrderPayments: async () => [],
    };

    // Create draft gift once
    const createRes = await handleCreateGift(
        jsonRequest("http://localhost/api/gifts", "POST", validGiftPayload()),
        giftDeps
    );
    assert.equal(createRes.status, 201);
    const { slug, editToken } = (await createRes.json()) as {
        slug: string;
        editToken: string;
    };

    let failSecondPhotoUpload = true;
    const cloudinaryUploadCalls: string[] = [];

    const makeUploadFetch = (): typeof fetch =>
        (async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = typeof input === "string" ? input : input.toString();
            if (url === "/api/uploads/sign") {
                return handleSignUpload(new Request(`http://localhost${url}`, init), giftDeps);
            }
            if (url.startsWith("https://api.cloudinary.com/")) {
                const form = init?.body as FormData;
                const publicId = String(form.get("public_id"));
                cloudinaryUploadCalls.push(publicId);
                if (failSecondPhotoUpload && cloudinaryUploadCalls.length === 2) {
                    return new Response(JSON.stringify({ error: "Network error" }), { status: 500 });
                }
                const asset: VerifiedCloudinaryAsset = {
                    publicId,
                    resourceType: "image",
                    format: "jpeg",
                    bytes: 120_000,
                    width: 1200,
                    height: 900,
                };
                cloudinaryAssets.set(publicId, asset);
                return new Response(
                    JSON.stringify({
                        public_id: publicId,
                        width: asset.width,
                        height: asset.height,
                        bytes: asset.bytes,
                    }),
                    { status: 200 }
                );
            }
            if (url === `/api/gifts/${slug}/media`) {
                return handleSaveGiftMedia(
                    new Request(`http://localhost${url}`, init),
                    slug,
                    giftDeps
                );
            }
            throw new Error(`Unexpected URL: ${url}`);
        }) as typeof fetch;

    const draftPhotos = [
        { id: "p1", objectUrl: "blob:1", caption: "First", tilt: 0, developed: true },
        { id: "p2", objectUrl: "blob:2", caption: "Second", tilt: 1, developed: true },
    ];

    // Attempt 1: 2nd photo fails at Cloudinary
    const attempt1 = await uploadGiftMedia({
        slug,
        editToken,
        photos: draftPhotos,
        voice: null,
        fetchFn: makeUploadFetch(),
        preparePhotoFn: async () => new Blob([new Uint8Array(1024)], { type: "image/jpeg" }),
    });

    assert.equal(attempt1.failedPhotos, 1);
    assert.equal(attempt1.totalPhotos, 0);
    // DB must have 0 photos and 0 payment orders — Checkout is blocked
    const giftRow = mock.getGiftBySlug(slug);
    assert.equal(mock.getGiftPhotos(giftRow.id).length, 0);
    assert.equal(orderCreateCalls, 0);

    // Attempt 2: Retry using existing gift & cached photo #1 (no duplicate gift, no re-upload of p1)
    failSecondPhotoUpload = false;
    const updateRes = await handleUpdateGift(
        jsonRequest(`http://localhost/api/gifts/${slug}`, "PATCH", {
            editToken,
            ...validGiftPayload(),
        }),
        slug,
        giftDeps
    );
    assert.equal(updateRes.status, 200);

    const attempt2 = await uploadGiftMedia({
        slug,
        editToken,
        photos: draftPhotos,
        voice: null,
        existingPhotosById: attempt1.uploadedPhotosById,
        sync: true,
        fetchFn: makeUploadFetch(),
        preparePhotoFn: async () => new Blob([new Uint8Array(1024)], { type: "image/jpeg" }),
    });

    assert.equal(attempt2.failedPhotos, 0);
    assert.equal(attempt2.totalPhotos, 2);
    assert.equal(cloudinaryUploadCalls.length, 3); // 2 from attempt1 + only 1 retry upload!
    assert.equal(mock.getGiftCount(), 1);
    assert.equal(mock.getGiftPhotos(giftRow.id).length, 2);

    // Now payment order succeeds for the verified 2-photo gift
    const orderRes = await handleCreateOrder(
        jsonRequest("http://localhost/api/payments/order", "POST", { slug, editToken }),
        paymentDeps
    );
    assert.equal(orderRes.status, 200);
    assert.equal(orderCreateCalls, 1);
});

test("3. Zero-photo gift cannot create a payment order", async () => {
    const mock = createUnifiedMockDb();
    let orderCreateCalls = 0;

    const giftDeps: GiftRouteDeps = {
        db: mock.giftDb,
        rateLimiter: noopRateLimiter,
        allowUnpaidSeal: () => false,
    };
    const paymentDeps: PaymentRouteDeps = {
        db: mock.paymentDb,
        rateLimiter: noopRateLimiter,
        getRazorpayConfig: () => RAZORPAY_CFG,
        createOrder: async () => {
            orderCreateCalls++;
            return { id: "order_never", amount: 4900, currency: "INR" };
        },
    };

    const createRes = await handleCreateGift(
        jsonRequest("http://localhost/api/gifts", "POST", validGiftPayload()),
        giftDeps
    );
    const { slug, editToken } = (await createRes.json()) as {
        slug: string;
        editToken: string;
    };

    const orderRes = await handleCreateOrder(
        jsonRequest("http://localhost/api/payments/order", "POST", { slug, editToken }),
        paymentDeps
    );
    assert.equal(orderRes.status, 400);
    const body = (await orderRes.json()) as { code?: string };
    assert.equal(body.code, "NO_PHOTOS");
    assert.equal(orderCreateCalls, 0);
});

test("4. Invalid, unverified, oversized, disallowed-format, or foreign gift media is rejected", async () => {
    const mock = createUnifiedMockDb();
    const cloudinaryAssets = new Map<string, VerifiedCloudinaryAsset>();

    const giftDeps: GiftRouteDeps = {
        db: mock.giftDb,
        rateLimiter: noopRateLimiter,
        getCloudinaryConfig: () => CLOUDINARY_CFG,
        verifyCloudinaryAsset: async (_cfg, publicId) => cloudinaryAssets.get(publicId) ?? null,
        allowUnpaidSeal: () => false,
    };

    const resA = await handleCreateGift(
        jsonRequest("http://localhost/api/gifts", "POST", validGiftPayload()),
        giftDeps
    );
    const giftA = (await resA.json()) as { slug: string; editToken: string };
    const rowA = mock.getGiftBySlug(giftA.slug);

    const resB = await handleCreateGift(
        jsonRequest("http://localhost/api/gifts", "POST", validGiftPayload()),
        giftDeps
    );
    const giftB = (await resB.json()) as { slug: string; editToken: string };
    const rowB = mock.getGiftBySlug(giftB.slug);

    // 4a. Foreign gift asset rejected
    const foreignPublicId = `birthday-film/gifts/${rowB.id}/photos/abcd1234efgh`;
    cloudinaryAssets.set(foreignPublicId, {
        publicId: foreignPublicId,
        resourceType: "image",
        format: "jpeg",
        bytes: 50_000,
        width: 800,
        height: 600,
    });
    const foreignRes = await handleSaveGiftMedia(
        jsonRequest(`http://localhost/api/gifts/${giftA.slug}/media`, "POST", {
            editToken: giftA.editToken,
            photos: [{ publicId: foreignPublicId, width: 800, height: 600, bytes: 50_000, caption: "" }],
        }),
        giftA.slug,
        giftDeps
    );
    assert.equal(foreignRes.status, 400);

    // 4b. Asset never uploaded to Cloudinary (404 lookup) rejected
    const ghostPublicId = `birthday-film/gifts/${rowA.id}/photos/ghost12345678`;
    const ghostRes = await handleSaveGiftMedia(
        jsonRequest(`http://localhost/api/gifts/${giftA.slug}/media`, "POST", {
            editToken: giftA.editToken,
            photos: [{ publicId: ghostPublicId, width: 800, height: 600, bytes: 50_000, caption: "" }],
        }),
        giftA.slug,
        giftDeps
    );
    assert.equal(ghostRes.status, 400);

    // 4c. Disallowed format on Cloudinary (svg) or oversized (> PHOTO_MAX_BYTES) rejected
    const svgPublicId = `birthday-film/gifts/${rowA.id}/photos/svgbad123456`;
    cloudinaryAssets.set(svgPublicId, {
        publicId: svgPublicId,
        resourceType: "image",
        format: "svg",
        bytes: 1024,
        width: 500,
        height: 500,
    });
    const svgRes = await handleSaveGiftMedia(
        jsonRequest(`http://localhost/api/gifts/${giftA.slug}/media`, "POST", {
            editToken: giftA.editToken,
            photos: [{ publicId: svgPublicId, width: 500, height: 500, bytes: 1024, caption: "" }],
        }),
        giftA.slug,
        giftDeps
    );
    assert.equal(svgRes.status, 400);

    const bigPublicId = `birthday-film/gifts/${rowA.id}/photos/huge12345678`;
    cloudinaryAssets.set(bigPublicId, {
        publicId: bigPublicId,
        resourceType: "image",
        format: "jpeg",
        bytes: PHOTO_MAX_BYTES + 1,
        width: 2000,
        height: 2000,
    });
    const bigRes = await handleSaveGiftMedia(
        jsonRequest(`http://localhost/api/gifts/${giftA.slug}/media`, "POST", {
            editToken: giftA.editToken,
            photos: [{ publicId: bigPublicId, width: 2000, height: 2000, bytes: 5000, caption: "" }],
        }),
        giftA.slug,
        giftDeps
    );
    assert.equal(bigRes.status, 400);

    // 4d. /api/uploads/sign rejects oversized/unsupported MIME pre-flight
    const signOversized = await handleSignUpload(
        jsonRequest("http://localhost/api/uploads/sign", "POST", {
            slug: giftA.slug,
            editToken: giftA.editToken,
            kind: "photo",
            bytes: PHOTO_MAX_BYTES + 10,
            mimeType: "image/jpeg",
        }),
        giftDeps
    );
    assert.equal(signOversized.status, 400);

    const signBadMime = await handleSignUpload(
        jsonRequest("http://localhost/api/uploads/sign", "POST", {
            slug: giftA.slug,
            editToken: giftA.editToken,
            kind: "photo",
            bytes: 1000,
            mimeType: "application/javascript",
        }),
        giftDeps
    );
    assert.equal(signBadMime.status, 400);
});

test("5. Editing an unpaid draft updates the same gift and reuses existing unpaid order", async () => {
    const mock = createUnifiedMockDb();
    const cloudinaryAssets = new Map<string, VerifiedCloudinaryAsset>();
    let orderSeq = 0;

    const giftDeps: GiftRouteDeps = {
        db: mock.giftDb,
        rateLimiter: noopRateLimiter,
        getCloudinaryConfig: () => CLOUDINARY_CFG,
        verifyCloudinaryAsset: async (_cfg, publicId) => cloudinaryAssets.get(publicId) ?? null,
        allowUnpaidSeal: () => false,
    };
    const paymentDeps: PaymentRouteDeps = {
        db: mock.paymentDb,
        rateLimiter: noopRateLimiter,
        getRazorpayConfig: () => RAZORPAY_CFG,
        createOrder: async (_cfg, input) => ({
            id: `order_edit_${++orderSeq}`,
            amount: input.amountPaise,
            currency: "INR",
        }),
        fetchOrderPayments: async () => [],
    };

    const createRes = await handleCreateGift(
        jsonRequest("http://localhost/api/gifts", "POST", validGiftPayload()),
        giftDeps
    );
    const { slug, editToken } = (await createRes.json()) as {
        slug: string;
        editToken: string;
    };
    const giftRow = mock.getGiftBySlug(slug);
    const initialTokenHash = sha256(editToken);

    const photo1 = `birthday-film/gifts/${giftRow.id}/photos/first1234567`;
    cloudinaryAssets.set(photo1, {
        publicId: photo1,
        resourceType: "image",
        format: "jpeg",
        bytes: 40_000,
        width: 1000,
        height: 800,
    });
    await handleSaveGiftMedia(
        jsonRequest(`http://localhost/api/gifts/${slug}/media`, "POST", {
            editToken,
            photos: [{ publicId: photo1, width: 1000, height: 800, bytes: 40_000, caption: "Old" }],
        }),
        slug,
        giftDeps
    );

    // Buyer creates order 1 then cancels Checkout and clicks "Edit my gift"
    const order1Res = await handleCreateOrder(
        jsonRequest("http://localhost/api/payments/order", "POST", { slug, editToken }),
        paymentDeps
    );
    assert.equal(order1Res.status, 200);
    const order1 = (await order1Res.json()) as { orderId: string };

    // Update letter & photo caption on same draft using same editToken
    const patchRes = await handleUpdateGift(
        jsonRequest(`http://localhost/api/gifts/${slug}`, "PATCH", {
            editToken,
            ...validGiftPayload({ letter: "Updated heartfelt letter!" }),
        }),
        slug,
        giftDeps
    );
    assert.equal(patchRes.status, 200);

    const syncRes = await handleSaveGiftMedia(
        jsonRequest(`http://localhost/api/gifts/${slug}/media`, "POST", {
            editToken,
            sync: true,
            photos: [{ publicId: photo1, width: 1000, height: 800, bytes: 40_000, caption: "Updated" }],
        }),
        slug,
        giftDeps
    );
    assert.equal(syncRes.status, 200);

    // Re-requesting order reuses order1 without calling Razorpay Orders API again
    const order2Res = await handleCreateOrder(
        jsonRequest("http://localhost/api/payments/order", "POST", { slug, editToken }),
        paymentDeps
    );
    assert.equal(order2Res.status, 200);
    const order2 = (await order2Res.json()) as { orderId: string };

    assert.equal(mock.getGiftCount(), 1);
    assert.equal(orderSeq, 1);
    assert.equal(order2.orderId, order1.orderId);
    assert.equal(mock.getGiftBySlug(slug).letter, "Updated heartfelt letter!");
    assert.equal(mock.getGiftBySlug(slug).editTokenHash, initialTokenHash);
    assert.equal(mock.getGiftPhotos(giftRow.id)[0].caption, "Updated");
});

test("6. Editing or uploading to an already-paid gift is blocked (409) and never charges again", async () => {
    const mock = createUnifiedMockDb();
    const cloudinaryAssets = new Map<string, VerifiedCloudinaryAsset>();
    let orderSeq = 0;

    const giftDeps: GiftRouteDeps = {
        db: mock.giftDb,
        rateLimiter: noopRateLimiter,
        getCloudinaryConfig: () => CLOUDINARY_CFG,
        verifyCloudinaryAsset: async (_cfg, publicId) => cloudinaryAssets.get(publicId) ?? null,
        allowUnpaidSeal: () => false,
    };
    const paymentDeps: PaymentRouteDeps = {
        db: mock.paymentDb,
        rateLimiter: noopRateLimiter,
        getRazorpayConfig: () => RAZORPAY_CFG,
        createOrder: async (_cfg, input) => ({
            id: `order_paid_${++orderSeq}`,
            amount: input.amountPaise,
            currency: "INR",
        }),
        fetchOrderPayments: async () => [],
    };

    const createRes = await handleCreateGift(
        jsonRequest("http://localhost/api/gifts", "POST", validGiftPayload()),
        giftDeps
    );
    const { slug, editToken } = (await createRes.json()) as {
        slug: string;
        editToken: string;
    };
    const giftRow = mock.getGiftBySlug(slug);
    const photo1 = `birthday-film/gifts/${giftRow.id}/photos/sealed123456`;
    cloudinaryAssets.set(photo1, {
        publicId: photo1,
        resourceType: "image",
        format: "jpeg",
        bytes: 40_000,
        width: 1000,
        height: 800,
    });
    await handleSaveGiftMedia(
        jsonRequest(`http://localhost/api/gifts/${slug}/media`, "POST", {
            editToken,
            photos: [{ publicId: photo1, width: 1000, height: 800, bytes: 40_000, caption: "Sealed" }],
        }),
        slug,
        giftDeps
    );

    const orderRes = await handleCreateOrder(
        jsonRequest("http://localhost/api/payments/order", "POST", { slug, editToken }),
        paymentDeps
    );
    const { orderId } = (await orderRes.json()) as { orderId: string };
    await handleVerifyPayment(
        jsonRequest("http://localhost/api/payments/verify", "POST", {
            slug,
            razorpay_order_id: orderId,
            razorpay_payment_id: "pay_sealed_1",
            razorpay_signature: signCheckout(orderId, "pay_sealed_1"),
        }),
        paymentDeps
    );

    // PATCH, media save, upload sign, and order creation must all return 409 without mutating or charging
    const patchSealed = await handleUpdateGift(
        jsonRequest(`http://localhost/api/gifts/${slug}`, "PATCH", {
            editToken,
            ...validGiftPayload({ letter: "Attempted silent edit after payment" }),
        }),
        slug,
        giftDeps
    );
    assert.equal(patchSealed.status, 409);
    assert.equal(mock.getGiftBySlug(slug).letter, "Happy birthday! Wishing you endless joy.");

    const signSealed = await handleSignUpload(
        jsonRequest("http://localhost/api/uploads/sign", "POST", {
            slug,
            editToken,
            kind: "photo",
        }),
        giftDeps
    );
    assert.equal(signSealed.status, 409);

    const mediaSealed = await handleSaveGiftMedia(
        jsonRequest(`http://localhost/api/gifts/${slug}/media`, "POST", {
            editToken,
            photos: [{ publicId: photo1, width: 1000, height: 800, bytes: 40_000, caption: "Tampered" }],
        }),
        slug,
        giftDeps
    );
    assert.equal(mediaSealed.status, 409);

    // Frontend payForGift handles 409 without creating another order or opening Checkout
    const prevWindow = (globalThis as { window?: unknown }).window;
    (globalThis as { window: { Razorpay: unknown } }).window = {
        Razorpay: class UnexpectedRazorpay {
            open() {
                assert.fail("Razorpay Checkout must not open for an already-paid gift");
            }
        },
    };
    try {
        const outcome = await payForGift(slug, editToken, {
            loadScriptFn: async () => true,
            recoverDelayMs: 0,
            fetchFn: (async (input: RequestInfo | URL, init?: RequestInit) => {
                const url = typeof input === "string" ? input : input.toString();
                const req = new Request(`http://localhost${url}`, init);
                if (url === "/api/payments/order") return handleCreateOrder(req, paymentDeps);
                if (url === "/api/payments/status") {
                    return new Response(
                        JSON.stringify({ live: true, status: "paid", slug, url: `/p/${slug}` }),
                        { status: 200 }
                    );
                }
                throw new Error(`Unexpected URL: ${url}`);
            }) as typeof fetch,
        });
        assert.deepEqual(outcome, { status: "paid", url: `/p/${slug}` });
        assert.equal(orderSeq, 1);
    } finally {
        if (prevWindow === undefined) {
            delete (globalThis as { window?: unknown }).window;
        } else {
            (globalThis as { window?: unknown }).window = prevWindow;
        }
    }
});

test("7. Invalid, malformed, expired, or inaccessible local pending state is handled safely", () => {
    const store = new Map<string, string>();
    const storage: StorageLike = {
        getItem: (k) => store.get(k) ?? null,
        setItem: (k, v) => {
            store.set(k, v);
        },
        removeItem: (k) => {
            store.delete(k);
        },
    };

    const now = 1_700_000_000_000;
    const validToken = "0123456789abcdef0123456789abcdef";

    // Valid round-trip
    savePendingGift(
        { slug: "validslug1", editToken: validToken, warn: false, editing: false },
        storage,
        now
    );
    const loaded = loadPendingGift(storage, now + 1000);
    assert.equal(loaded?.slug, "validslug1");
    assert.equal(loaded?.editToken, validToken);

    // Expired TTL (> 24h) is purged automatically
    const expired = loadPendingGift(storage, now + PENDING_GIFT_TTL_MS + 1);
    assert.equal(expired, null);
    assert.equal(store.has(PENDING_GIFT_KEY), false);

    // Malformed JSON purged safely
    store.set(PENDING_GIFT_KEY, "{not-valid-json");
    assert.equal(loadPendingGift(storage, now), null);
    assert.equal(store.has(PENDING_GIFT_KEY), false);

    // Malformed slug or short/unsafe token purged safely
    store.set(
        PENDING_GIFT_KEY,
        JSON.stringify({ slug: "../bad", editToken: validToken, warn: false, editing: false, savedAt: now })
    );
    assert.equal(loadPendingGift(storage, now), null);
    assert.equal(store.has(PENDING_GIFT_KEY), false);

    store.set(
        PENDING_GIFT_KEY,
        JSON.stringify({ slug: "validslug1", editToken: "short", warn: false, editing: false, savedAt: now })
    );
    assert.equal(loadPendingGift(storage, now), null);
    assert.equal(store.has(PENDING_GIFT_KEY), false);

    // Throwing storage (private browsing / blocked localStorage) does not throw
    const brokenStorage: StorageLike = {
        getItem: () => {
            throw new Error("SecurityError");
        },
        setItem: () => {
            throw new Error("QuotaExceededError");
        },
        removeItem: () => {
            throw new Error("SecurityError");
        },
    };
    savePendingGift(
        { slug: "validslug1", editToken: validToken, warn: false, editing: false },
        brokenStorage,
        now
    );
    assert.equal(loadPendingGift(brokenStorage, now), null);
    clearPendingGift(brokenStorage);
});

test("10. Creator contact fields require valid mobile and allow optional normalized email", async () => {
    const mock = createUnifiedMockDb();
    const deps: GiftRouteDeps = {
        db: mock.giftDb,
        rateLimiter: noopRateLimiter,
        allowUnpaidSeal: () => false,
    };

    // Missing phone -> 400
    const missingPhone = await handleCreateGift(
        jsonRequest("http://localhost/api/gifts", "POST", validGiftPayload({ creatorPhone: "" })),
        deps
    );
    assert.equal(missingPhone.status, 400);

    // Invalid phone -> 400
    const badPhone = await handleCreateGift(
        jsonRequest("http://localhost/api/gifts", "POST", validGiftPayload({ creatorPhone: "12345" })),
        deps
    );
    assert.equal(badPhone.status, 400);

    // Invalid email when provided -> 400
    const badEmail = await handleCreateGift(
        jsonRequest("http://localhost/api/gifts", "POST", validGiftPayload({ creatorEmail: "not-an-email" })),
        deps
    );
    assert.equal(badEmail.status, 400);

    // 10-digit mobile with spaces + blank email -> normalized +91... and email stored as null
    const okRes = await handleCreateGift(
        jsonRequest(
            "http://localhost/api/gifts",
            "POST",
            validGiftPayload({ creatorPhone: "98765 43210", creatorEmail: "   " })
        ),
        deps
    );
    assert.equal(okRes.status, 201);
    const created = (await okRes.json()) as { slug: string; editToken: string };
    const stored = mock.getGiftBySlug(created.slug);
    assert.equal(stored.creatorPhone, "+919876543210");
    assert.equal(stored.creatorEmail, null);

    // PATCH updates contact fields and lowercases optional email
    const patchRes = await handleUpdateGift(
        jsonRequest(`http://localhost/api/gifts/${created.slug}`, "PATCH", {
            editToken: created.editToken,
            ...validGiftPayload({
                creatorPhone: "09811122333",
                creatorEmail: "  Alex@Example.COM ",
            }),
        }),
        created.slug,
        deps
    );
    assert.equal(patchRes.status, 200);
    const updated = mock.getGiftBySlug(created.slug);
    assert.equal(updated.creatorPhone, "+919811122333");
    assert.equal(updated.creatorEmail, "alex@example.com");
});

test("11. Persisted Studio draft saves entered fields and clears completely after payment", () => {
    const store = new Map<string, string>();
    const storage: StorageLike = {
        getItem: (k) => store.get(k) ?? null,
        setItem: (k, v) => {
            store.set(k, v);
        },
        removeItem: (k) => {
            store.delete(k);
        },
    };

    const filledDraft = {
        ...EMPTY_DRAFT,
        recipientName: "Aanya",
        relationship: "Best friend",
        creatorPhone: "9876543210",
        creatorEmail: "aanya@example.com",
        letter: "Happy birthday!",
    };

    saveDraftToStorage(filledDraft, storage);
    assert.equal(store.has(DRAFT_STORAGE_KEY), true);
    const loaded = loadDraftFromStorage(storage);
    assert.equal(loaded?.recipientName, "Aanya");
    assert.equal(loaded?.creatorPhone, "9876543210");
    assert.equal(loaded?.creatorEmail, "aanya@example.com");

    // Saving EMPTY_DRAFT or calling clearDraftFromStorage removes persisted entry
    clearDraftFromStorage(storage);
    assert.equal(store.has(DRAFT_STORAGE_KEY), false);
    assert.equal(loadDraftFromStorage(storage), null);

    saveDraftToStorage(filledDraft, storage);
    assert.equal(store.has(DRAFT_STORAGE_KEY), true);
    saveDraftToStorage(EMPTY_DRAFT, storage);
    assert.equal(store.has(DRAFT_STORAGE_KEY), false);
});
