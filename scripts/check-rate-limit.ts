// scripts/check-rate-limit.ts
// Offline tests for shared atomic rate limiting across sensitive WishMint APIs.
// Run with: npx tsx --test scripts/check-rate-limit.ts

import test from "node:test";
import assert from "node:assert/strict";
import { createHash, createHmac } from "node:crypto";
import {
    createRateLimiter,
    extractClientIp,
    RATE_LIMITS,
    type RateLimitStore,
} from "../src/lib/rateLimit";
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
    handlePaymentWebhook,
    handlePaymentStatus,
    type PaymentRouteDeps,
} from "../src/lib/paymentRoutes";
import type { PaymentDbClient, PaymentDbTx } from "../src/lib/payments";
import type { CloudinaryConfig } from "../src/lib/cloudinary";
import type { RazorpayConfig } from "../src/lib/razorpay";

const CLOUDINARY_CFG: CloudinaryConfig = {
    cloudName: "demo-cloud",
    apiKey: "cld_key_123",
    apiSecret: "cld_secret_456",
};

const RAZORPAY_CFG: RazorpayConfig = {
    keyId: "rzp_test_mock",
    keySecret: "rzp_secret_123",
};

const WEBHOOK_SECRET = "webhook_secret_789";

function sha256(v: string): string {
    return createHash("sha256").update(v).digest("hex");
}

function signCheckout(orderId: string, paymentId: string): string {
    return createHmac("sha256", RAZORPAY_CFG.keySecret)
        .update(`${orderId}|${paymentId}`)
        .digest("hex");
}

function signWebhook(rawBody: string): string {
    return createHmac("sha256", WEBHOOK_SECRET).update(rawBody).digest("hex");
}

function validGiftPayload() {
    return {
        tier: "standard",
        recipientName: "Aanya",
        relationship: "Friend",
        birthdayDate: "1999-03-14",
        tone: "best-friend",
        memory1: "Chai on the terrace",
        memory2: "Endless laughter",
        memory3: "",
        theme: "warm-letters",
        letter: "Happy birthday!",
        creatorPhone: "9876543210",
        creatorEmail: "",
        aiRegenerationsUsed: 0,
        scheduledDate: null,
        showNameInPreview: true,
    };
}

/**
 * Simulates PostgreSQL's atomic INSERT ... ON CONFLICT DO UPDATE row lock
 * across concurrent serverless instances.
 */
function createAtomicMockStore(): RateLimitStore & { size: () => number } {
    const rows = new Map<string, { count: number; resetAt: Date }>();
    let lock: Promise<void> = Promise.resolve();

    return {
        size: () => rows.size,
        increment: async (key: string, nextResetAt: Date, now: Date) => {
            const op = lock.then(async () => {
                // Yield briefly to simulate async DB I/O while holding row lock
                await Promise.resolve();
                const existing = rows.get(key);
                if (!existing || existing.resetAt.getTime() <= now.getTime()) {
                    const fresh = { count: 1, resetAt: nextResetAt };
                    rows.set(key, fresh);
                    return { ...fresh };
                }
                const updated = { count: existing.count + 1, resetAt: existing.resetAt };
                rows.set(key, updated);
                return { ...updated };
            });
            lock = op.then(
                () => undefined,
                () => undefined
            );
            return op;
        },
    };
}

function createSimpleMockDbs() {
    const gifts = new Map<
        string,
        {
            id: string;
            slug: string;
            editTokenHash: string;
            tier: string;
            status: string;
            voicePublicId: string | null;
            sealedAt: Date | null;
            expiresAt: Date | null;
            photos: Array<{ id: string; publicId: string | null; externalUrl: string | null }>;
        }
    >();
    const payments = new Map<
        string,
        {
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
    >();
    let gSeq = 0;
    let pSeq = 0;

    function seedGift(slug: string, token: string, withPhoto = true) {
        const id = `gift_${++gSeq}`;
        gifts.set(id, {
            id,
            slug,
            editTokenHash: sha256(token),
            tier: "standard",
            status: "draft",
            voicePublicId: null,
            sealedAt: null,
            expiresAt: null,
            photos: withPhoto
                ? [{ id: `ph_${gSeq}`, publicId: `birthday-film/gifts/${id}/photos/photo12345`, externalUrl: null }]
                : [],
        });
        return id;
    }

    const giftTx: GiftRouteDbTx = {
        photo: {
            createMany: async () => ({ count: 0 }),
            updateMany: async () => ({ count: 0 }),
            deleteMany: async () => ({ count: 0 }),
        },
        gift: {
            update: async () => ({}),
        },
    };

    const giftDb: GiftRouteDbClient = {
        ...giftTx,
        gift: {
            ...giftTx.gift,
            create: async ({ data }) => {
                const id = `gift_${++gSeq}`;
                gifts.set(id, {
                    id,
                    slug: String(data.slug),
                    editTokenHash: String(data.editTokenHash),
                    tier: "standard",
                    status: "draft",
                    voicePublicId: null,
                    sealedAt: null,
                    expiresAt: null,
                    photos: [],
                });
                return { id };
            },
            findUnique: async ({ where }) => {
                const g = [...gifts.values()].find((item) => item.slug === where.slug);
                if (!g) return null;
                const gPayments = [...payments.values()].filter((p) => p.giftId === g.id);
                return {
                    ...g,
                    payments: gPayments,
                    _count: { photos: g.photos.length },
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
                return { ...p, gift: { ...g } };
            },
            updateMany: async ({ where, data }) => {
                let count = 0;
                for (const [id, p] of payments.entries()) {
                    if (where.id && p.id !== where.id) continue;
                    if (where.razorpayOrderId && p.razorpayOrderId !== where.razorpayOrderId) continue;
                    if (typeof where.status === "object" && p.status === where.status.not) continue;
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
                const gPayments = [...payments.values()].filter((p) => p.giftId === g.id);
                return { ...g, payments: gPayments };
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
                const id = `pay_${++pSeq}`;
                const row = {
                    id,
                    giftId: data.giftId,
                    razorpayOrderId: data.razorpayOrderId,
                    razorpayPaymentId: null,
                    amount: data.amount,
                    currency: data.currency,
                    status: data.status,
                    createdAt: data.createdAt ?? new Date(),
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
        seedGift,
        getGift: (slug: string) => [...gifts.values()].find((g) => g.slug === slug)!,
        giftDb,
        paymentDb,
    };
}

test("1 & 2. Requests within limit succeed and exceeding returns HTTP 429 with Retry-After", async () => {
    const store = createAtomicMockStore();
    const now = new Date("2026-12-09T12:00:00.000Z");
    const limiter = createRateLimiter(store, { now: () => now });
    const dbs = createSimpleMockDbs();
    const giftDeps: GiftRouteDeps = { db: dbs.giftDb, rateLimiter: limiter, allowUnpaidSeal: () => false };

    // POST /api/gifts burst limit is 5 per 10m
    for (let i = 0; i < RATE_LIMITS.giftsCreateIpBurst.limit; i++) {
        const res = await handleCreateGift(
            new Request("http://localhost/api/gifts", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-vercel-forwarded-for": "203.0.113.10",
                    // Spoofed arbitrary headers must be ignored
                    "x-client-ip": `198.51.100.${i}`,
                    "true-client-ip": `198.51.100.${i}`,
                },
                body: JSON.stringify(validGiftPayload()),
            }),
            giftDeps
        );
        assert.equal(res.status, 201);
    }

    // 6th request from same IP hits 429 even with spoofed headers
    const blocked = await handleCreateGift(
        new Request("http://localhost/api/gifts", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-vercel-forwarded-for": "203.0.113.10",
                "x-client-ip": "192.0.2.99",
            },
            body: JSON.stringify(validGiftPayload()),
        }),
        giftDeps
    );
    assert.equal(blocked.status, 429);
    const retryAfter = Number(blocked.headers.get("Retry-After"));
    assert.ok(retryAfter > 0 && retryAfter <= 600);
    assert.equal(blocked.headers.get("X-RateLimit-Remaining"), "0");
    const body = (await blocked.json()) as { code?: string; retryAfter?: number };
    assert.equal(body.code, "RATE_LIMITED");
    assert.equal(body.retryAfter, retryAfter);

    // Arbitrary client headers are never trusted as identity
    const spoofedReq = new Request("http://localhost/api/gifts", {
        method: "POST",
        headers: { "x-client-ip": "1.2.3.4", "true-client-ip": "5.6.7.8" },
    });
    assert.equal(extractClientIp(spoofedReq), "unknown");
});

test("3. Independent rate limits per IP and per authenticated gift identity", async () => {
    const store = createAtomicMockStore();
    const limiter = createRateLimiter(store, { now: () => new Date("2026-12-09T12:00:00.000Z") });
    const dbs = createSimpleMockDbs();
    const tokenA = "token_gift_a_0123456789abcdef";
    const tokenB = "token_gift_b_0123456789abcdef";
    dbs.seedGift("gift-a-slug", tokenA);
    dbs.seedGift("gift-b-slug", tokenB);

    const paymentDeps: PaymentRouteDeps = {
        db: dbs.paymentDb,
        rateLimiter: limiter,
        getRazorpayConfig: () => RAZORPAY_CFG,
        createOrder: async () => ({ id: "order_shared_test", amount: 4900, currency: "INR" }),
        fetchOrderPayments: async () => [],
    };

    // Exhaust Gift A's per-gift limit (10) from rotating IPs
    for (let i = 0; i < RATE_LIMITS.paymentsOrderGift.limit; i++) {
        const res = await handleCreateOrder(
            new Request("http://localhost/api/payments/order", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-real-ip": `203.0.113.${i + 1}`,
                },
                body: JSON.stringify({ slug: "gift-a-slug", editToken: tokenA }),
            }),
            paymentDeps
        );
        assert.equal(res.status, 200);
    }

    const giftABlocked = await handleCreateOrder(
        new Request("http://localhost/api/payments/order", {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-real-ip": "203.0.113.200" },
            body: JSON.stringify({ slug: "gift-a-slug", editToken: tokenA }),
        }),
        paymentDeps
    );
    assert.equal(giftABlocked.status, 429);

    // Gift B from a distinct IP is completely unaffected
    const giftBAllowed = await handleCreateOrder(
        new Request("http://localhost/api/payments/order", {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-real-ip": "203.0.113.201" },
            body: JSON.stringify({ slug: "gift-b-slug", editToken: tokenB }),
        }),
        paymentDeps
    );
    assert.equal(giftBAllowed.status, 200);
});

test("4. Expired rate-limit window resets cleanly", async () => {
    const store = createAtomicMockStore();
    let currentNow = new Date("2026-12-09T12:00:00.000Z");
    const limiter = createRateLimiter(store, { now: () => currentNow });
    const dbs = createSimpleMockDbs();
    const token = "token_expiry_0123456789abcdef";
    dbs.seedGift("expiry-slug", token);

    const giftDeps: GiftRouteDeps = { db: dbs.giftDb, rateLimiter: limiter };

    for (let i = 0; i < RATE_LIMITS.giftsUpdateGift.limit; i++) {
        const res = await handleUpdateGift(
            new Request(`http://localhost/api/gifts/expiry-slug`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json", "x-real-ip": `198.51.100.${i % 3}` },
                body: JSON.stringify({ editToken: token, ...validGiftPayload() }),
            }),
            "expiry-slug",
            giftDeps
        );
        assert.equal(res.status, 200);
    }

    const limited = await handleUpdateGift(
        new Request(`http://localhost/api/gifts/expiry-slug`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json", "x-real-ip": "198.51.100.5" },
            body: JSON.stringify({ editToken: token, ...validGiftPayload() }),
        }),
        "expiry-slug",
        giftDeps
    );
    assert.equal(limited.status, 429);

    // Advance past 10-minute window
    currentNow = new Date(currentNow.getTime() + 10 * 60_000 + 1000);

    const afterExpiry = await handleUpdateGift(
        new Request(`http://localhost/api/gifts/expiry-slug`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json", "x-real-ip": "198.51.100.5" },
            body: JSON.stringify({ editToken: token, ...validGiftPayload() }),
        }),
        "expiry-slug",
        giftDeps
    );
    assert.equal(afterExpiry.status, 200);
});

test("5. Concurrent requests enforce exact limit without race conditions", async () => {
    const store = createAtomicMockStore();
    const limiter = createRateLimiter(store, { now: () => new Date("2026-12-09T12:00:00.000Z") });
    const dbs = createSimpleMockDbs();
    const giftDeps: GiftRouteDeps = { db: dbs.giftDb, rateLimiter: limiter, allowUnpaidSeal: () => false };

    // 10 simultaneous requests against burst limit of 5
    const responses = await Promise.all(
        Array.from({ length: 10 }, () =>
            handleCreateGift(
                new Request("http://localhost/api/gifts", {
                    method: "POST",
                    headers: { "Content-Type": "application/json", "x-real-ip": "203.0.113.55" },
                    body: JSON.stringify(validGiftPayload()),
                }),
                giftDeps
            )
        )
    );

    const okCount = responses.filter((r) => r.status === 201).length;
    const limitedCount = responses.filter((r) => r.status === 429).length;
    assert.equal(okCount, 5);
    assert.equal(limitedCount, 5);
});

test("6. Legitimate full upload, payment retries, and webhooks are never blocked", async () => {
    const store = createAtomicMockStore();
    const limiter = createRateLimiter(store, { now: () => new Date("2026-12-09T12:00:00.000Z") });
    const dbs = createSimpleMockDbs();
    const token = "token_legit_0123456789abcdef";
    dbs.seedGift("legit-slug", token);

    const giftDeps: GiftRouteDeps = {
        db: dbs.giftDb,
        rateLimiter: limiter,
        getCloudinaryConfig: () => CLOUDINARY_CFG,
    };
    const paymentDeps: PaymentRouteDeps = {
        db: dbs.paymentDb,
        rateLimiter: limiter,
        getRazorpayConfig: () => RAZORPAY_CFG,
        getWebhookSecret: () => WEBHOOK_SECRET,
        createOrder: async () => ({ id: "order_legit_1", amount: 4900, currency: "INR" }),
        fetchOrderPayments: async () => [],
    };

    // 25 photos + 1 voice sign request from same IP/gift succeed
    for (let i = 0; i < 25; i++) {
        const res = await handleSignUpload(
            new Request("http://localhost/api/uploads/sign", {
                method: "POST",
                headers: { "Content-Type": "application/json", "x-real-ip": "203.0.113.77" },
                body: JSON.stringify({ slug: "legit-slug", editToken: token, kind: "photo" }),
            }),
            giftDeps
        );
        assert.equal(res.status, 200);
    }
    const voiceSign = await handleSignUpload(
        new Request("http://localhost/api/uploads/sign", {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-real-ip": "203.0.113.77" },
            body: JSON.stringify({ slug: "legit-slug", editToken: token, kind: "voice" }),
        }),
        giftDeps
    );
    assert.equal(voiceSign.status, 200);

    // Buyer retries order creation + checks status multiple times cleanly
    for (let i = 0; i < 3; i++) {
        const oRes = await handleCreateOrder(
            new Request("http://localhost/api/payments/order", {
                method: "POST",
                headers: { "Content-Type": "application/json", "x-real-ip": "203.0.113.77" },
                body: JSON.stringify({ slug: "legit-slug", editToken: token }),
            }),
            paymentDeps
        );
        assert.equal(oRes.status, 200);

        const sRes = await handlePaymentStatus(
            new Request("http://localhost/api/payments/status", {
                method: "POST",
                headers: { "Content-Type": "application/json", "x-real-ip": "203.0.113.77" },
                body: JSON.stringify({ slug: "legit-slug", editToken: token }),
            }),
            paymentDeps
        );
        assert.equal(sRes.status, 200);
    }

    // Even if IP exhausts /verify limit, Razorpay webhook still delivers and seals the gift
    for (let i = 0; i < RATE_LIMITS.paymentsVerifyIp.limit; i++) {
        await handleVerifyPayment(
            new Request("http://localhost/api/payments/verify", {
                method: "POST",
                headers: { "Content-Type": "application/json", "x-real-ip": "203.0.113.77" },
                body: JSON.stringify({
                    slug: "legit-slug",
                    razorpay_order_id: "order_legit_1",
                    razorpay_payment_id: "pay_bad",
                    razorpay_signature: "wrong_sig",
                }),
            }),
            paymentDeps
        );
    }
    const verifyLimited = await handleVerifyPayment(
        new Request("http://localhost/api/payments/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-real-ip": "203.0.113.77" },
            body: JSON.stringify({
                slug: "legit-slug",
                razorpay_order_id: "order_legit_1",
                razorpay_payment_id: "pay_ok",
                razorpay_signature: signCheckout("order_legit_1", "pay_ok"),
            }),
        }),
        paymentDeps
    );
    assert.equal(verifyLimited.status, 429);

    const whBody = JSON.stringify({
        event: "payment.captured",
        payload: {
            payment: { entity: { id: "pay_wh_ok", order_id: "order_legit_1", status: "captured" } },
        },
    });
    const whRes = await handlePaymentWebhook(
        new Request("http://localhost/api/payments/webhook", {
            method: "POST",
            headers: {
                "x-razorpay-signature": signWebhook(whBody),
                // Even from the throttled IP, webhooks are exempt from browser/IP limits
                "x-real-ip": "203.0.113.77",
            },
            body: whBody,
        }),
        paymentDeps
    );
    assert.equal(whRes.status, 200);
    assert.equal(dbs.getGift("legit-slug").status, "sealed");
});

test("7. Rate limiter storage failure degrades safely without blocking checkout or leaking secrets", async () => {
    const failingStore: RateLimitStore = {
        increment: async () => {
            throw new Error("Simulated Postgres failure");
        },
    };
    const dbs = createSimpleMockDbs();
    const token = "secret_token_never_logged_1234";
    dbs.seedGift("resilient-slug", token);

    const logs: unknown[] = [];
    const origError = console.error;
    console.error = (...args: unknown[]) => {
        logs.push(args);
    };

    try {
        // Default fail-open limiter keeps checkout & verification working during limiter outage
        const failOpenLimiter = createRateLimiter(failingStore);
        const paymentDeps: PaymentRouteDeps = {
            db: dbs.paymentDb,
            rateLimiter: failOpenLimiter,
            getRazorpayConfig: () => RAZORPAY_CFG,
            createOrder: async () => ({ id: "order_resilient_1", amount: 4900, currency: "INR" }),
            fetchOrderPayments: async () => [],
        };

        const orderRes = await handleCreateOrder(
            new Request("http://localhost/api/payments/order", {
                method: "POST",
                headers: { "Content-Type": "application/json", "x-real-ip": "203.0.113.88" },
                body: JSON.stringify({ slug: "resilient-slug", editToken: token }),
            }),
            paymentDeps
        );
        assert.equal(orderRes.status, 200);

        const logText = JSON.stringify(logs);
        assert.equal(logText.includes(token), false);
        assert.equal(logText.includes("203.0.113.88"), false);
        assert.equal(logText.includes("resilient-slug"), false);

        // Optional fail-closed mode returns 429 with valid Retry-After
        const failClosedLimiter = createRateLimiter(failingStore, { failClosed: true });
        const deniedDecision = await failClosedLimiter.consume(
            RATE_LIMITS.paymentsOrderIp,
            "203.0.113.88"
        );
        assert.equal(deniedDecision.allowed, false);
        assert.ok(deniedDecision.retryAfterSeconds > 0);
    } finally {
        console.error = origError;
    }
});

test("8. POST /api/gifts/[slug]/media enforces IP and post-auth gift rate limits cleanly", async () => {
    const store = createAtomicMockStore();
    const limiter = createRateLimiter(store, { now: () => new Date("2026-12-09T12:00:00.000Z") });
    const dbs = createSimpleMockDbs();
    const tokenA = "token_media_a_0123456789abcdef";
    const tokenB = "token_media_b_0123456789abcdef";
    const giftAId = dbs.seedGift("media-a-slug", tokenA, false);
    const giftBId = dbs.seedGift("media-b-slug", tokenB, false);

    const giftDeps: GiftRouteDeps = {
        db: dbs.giftDb,
        rateLimiter: limiter,
        getCloudinaryConfig: () => CLOUDINARY_CFG,
        verifyCloudinaryAsset: async (_cfg, publicId) => ({
            publicId,
            resourceType: "image",
            format: "jpeg",
            bytes: 40_000,
            width: 1000,
            height: 800,
        }),
    };

    // Unauthorized requests get 403 and must NEVER consume Gift A's authenticated bucket
    for (let i = 0; i < 10; i++) {
        const unauth = await handleSaveGiftMedia(
            new Request("http://localhost/api/gifts/media-a-slug/media", {
                method: "POST",
                headers: { "Content-Type": "application/json", "x-real-ip": `198.51.100.${i}` },
                body: JSON.stringify({ editToken: "wrong_token_0123456789abcdef", photos: [] }),
            }),
            "media-a-slug",
            giftDeps
        );
        assert.equal(unauth.status, 403);
    }

    // Legitimate Gift A owner still has full authenticated media quota (25 requests)
    const validPhotoA = `birthday-film/gifts/${giftAId}/photos/abcd1234efgh`;
    for (let i = 0; i < RATE_LIMITS.giftsMediaGift.limit; i++) {
        const ok = await handleSaveGiftMedia(
            new Request("http://localhost/api/gifts/media-a-slug/media", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-real-ip": `203.0.113.${(i % 20) + 1}`,
                },
                body: JSON.stringify({
                    editToken: tokenA,
                    sync: true,
                    photos: [{ publicId: validPhotoA, width: 1000, height: 800, bytes: 40_000, caption: `c${i}` }],
                }),
            }),
            "media-a-slug",
            giftDeps
        );
        assert.equal(ok.status, 200);
    }

    // 26th authenticated call on Gift A returns 429 with Retry-After
    const giftABlocked = await handleSaveGiftMedia(
        new Request("http://localhost/api/gifts/media-a-slug/media", {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-real-ip": "203.0.113.250" },
            body: JSON.stringify({
                editToken: tokenA,
                sync: true,
                photos: [{ publicId: validPhotoA, width: 1000, height: 800, bytes: 40_000, caption: "over" }],
            }),
        }),
        "media-a-slug",
        giftDeps
    );
    assert.equal(giftABlocked.status, 429);
    assert.ok(Number(giftABlocked.headers.get("Retry-After")) > 0);
    assert.equal(giftABlocked.headers.get("X-RateLimit-Remaining"), "0");

    // Gift B from a fresh IP is completely independent and succeeds
    const validPhotoB = `birthday-film/gifts/${giftBId}/photos/ijkl1234mnop`;
    const giftBOk = await handleSaveGiftMedia(
        new Request("http://localhost/api/gifts/media-b-slug/media", {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-real-ip": "203.0.113.251" },
            body: JSON.stringify({
                editToken: tokenB,
                sync: true,
                photos: [{ publicId: validPhotoB, width: 1000, height: 800, bytes: 40_000, caption: "ok" }],
            }),
        }),
        "media-b-slug",
        giftDeps
    );
    assert.equal(giftBOk.status, 200);

    // IP limit (40) also stops brute-force unauthorized requests from one IP
    for (let i = 0; i < RATE_LIMITS.giftsMediaIp.limit; i++) {
        await handleSaveGiftMedia(
            new Request("http://localhost/api/gifts/media-b-slug/media", {
                method: "POST",
                headers: { "Content-Type": "application/json", "x-real-ip": "192.0.2.77" },
                body: JSON.stringify({ editToken: "bad_token_0123456789abcdef", photos: [] }),
            }),
            "media-b-slug",
            giftDeps
        );
    }
    const ipBlocked = await handleSaveGiftMedia(
        new Request("http://localhost/api/gifts/media-b-slug/media", {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-real-ip": "192.0.2.77" },
            body: JSON.stringify({ editToken: tokenB, photos: [] }),
        }),
        "media-b-slug",
        giftDeps
    );
    assert.equal(ipBlocked.status, 429);
    assert.ok(Number(ipBlocked.headers.get("Retry-After")) > 0);
});
