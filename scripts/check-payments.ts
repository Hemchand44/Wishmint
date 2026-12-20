// scripts/check-payments.ts
// Offline payment recovery, idempotency, and concurrency test suite.
// Run with: npx tsx --test scripts/check-payments.ts

import test from "node:test";
import assert from "node:assert/strict";
import { createHash, createHmac } from "node:crypto";
import {
    handleCreateOrder,
    handleVerifyPayment,
    handlePaymentWebhook,
    handlePaymentStatus,
    type PaymentRouteDeps,
} from "../src/lib/paymentRoutes";
import type { PaymentDbClient, PaymentDbTx } from "../src/lib/payments";
import { ORDER_CLAIM_TTL_MS } from "../src/lib/payments";
import {
    RAZORPAY_CREATE_ORDER_TIMEOUT_MS,
    RAZORPAY_FETCH_PAYMENTS_TIMEOUT_MS,
    RazorpayNetworkError,
    RazorpayTimeoutError,
    createRazorpayOrder,
    fetchRazorpayOrderPayments,
    type RazorpayConfig,
    type RazorpayOrderPayment,
} from "../src/lib/razorpay";
import { payForGift, type PayPhase } from "../src/lib/studio/payment";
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
    creatorPhone: string | null;
    creatorEmail: string | null;
    sealedAt: Date | null;
    expiresAt: Date | null;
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

const TEST_CFG: RazorpayConfig = {
    keyId: "rzp_test_mock_key",
    keySecret: "test_key_secret_123",
};
const TEST_WEBHOOK_SECRET = "test_webhook_secret_456";
const VALID_EDIT_TOKEN = "edit_token_0123456789abcdef";

function sha256(v: string): string {
    return createHash("sha256").update(v).digest("hex");
}

function signCheckout(orderId: string, paymentId: string): string {
    return createHmac("sha256", TEST_CFG.keySecret).update(`${orderId}|${paymentId}`).digest("hex");
}

function signWebhook(rawBody: string): string {
    return createHmac("sha256", TEST_WEBHOOK_SECRET).update(rawBody).digest("hex");
}

function jsonRequest(url: string, body: unknown, headers?: Record<string, string>): Request {
    return new Request(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...headers },
        body: JSON.stringify(body),
    });
}

function createMockDb(
    initialSlug = "test-gift-slug",
    initialContact?: { creatorPhone?: string | null; creatorEmail?: string | null }
) {
    const gifts = new Map<string, GiftRow>();
    const payments = new Map<string, PaymentRow>();
    let seq = 0;

    gifts.set("gift_1", {
        id: "gift_1",
        slug: initialSlug,
        editTokenHash: sha256(VALID_EDIT_TOKEN),
        tier: "standard",
        status: "draft",
        creatorPhone: initialContact?.creatorPhone ?? null,
        creatorEmail: initialContact?.creatorEmail ?? null,
        sealedAt: null,
        expiresAt: null,
    });

    function cloneGift(g: GiftRow): GiftRow {
        return {
            ...g,
            sealedAt: g.sealedAt ? new Date(g.sealedAt.getTime()) : null,
            expiresAt: g.expiresAt ? new Date(g.expiresAt.getTime()) : null,
        };
    }

    function clonePayment(p: PaymentRow): PaymentRow {
        return {
            ...p,
            createdAt: new Date(p.createdAt.getTime()),
            paidAt: p.paidAt ? new Date(p.paidAt.getTime()) : null,
        };
    }

    let txChain: Promise<void> = Promise.resolve();

    function makeTx(gMap: Map<string, GiftRow>, pMap: Map<string, PaymentRow>): PaymentDbTx {
        return {
            payment: {
                findUnique: async ({ where }) => {
                    const row = [...pMap.values()].find(
                        (p) => p.razorpayOrderId === where.razorpayOrderId
                    );
                    if (!row) return null;
                    const gift = gMap.get(row.giftId);
                    if (!gift) return null;
                    return { ...clonePayment(row), gift: cloneGift(gift) };
                },
                updateMany: async ({ where, data }) => {
                    let count = 0;
                    for (const [id, p] of pMap.entries()) {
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
                        if (data.razorpayPaymentId) {
                            for (const [otherId, other] of pMap.entries()) {
                                if (otherId !== id && other.razorpayPaymentId === data.razorpayPaymentId) {
                                    const err = new Error("Unique violation") as Error & { code: string };
                                    err.code = "P2002";
                                    throw err;
                                }
                            }
                        }
                        pMap.set(id, { ...p, ...data });
                        count++;
                    }
                    return { count };
                },
            },
            gift: {
                updateMany: async ({ where, data }) => {
                    let count = 0;
                    for (const [id, g] of gMap.entries()) {
                        if (where.id && g.id !== where.id) continue;
                        if (where.status?.not !== undefined && g.status === where.status.not) continue;
                        gMap.set(id, { ...g, ...data });
                        count++;
                    }
                    return { count };
                },
            },
        };
    }

    const topTx = makeTx(gifts, payments);

    const db: PaymentDbClient = {
        gift: {
            ...topTx.gift,
            findUnique: async ({ where }) => {
                const gift = [...gifts.values()].find((g) => g.slug === where.slug);
                if (!gift) return null;
                const giftPayments = [...payments.values()]
                    .filter((p) => p.giftId === gift.id)
                    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
                    .map(clonePayment);
                return {
                    ...cloneGift(gift),
                    photos: [
                        {
                            id: "photo_seed_1",
                            publicId: `birthday-film/gifts/${gift.id}/photos/abcd1234efgh`,
                            externalUrl: null,
                        },
                    ],
                    payments: giftPayments,
                };
            },
        },
        payment: {
            ...topTx.payment,
            create: async ({ data }) => {
                for (const existing of payments.values()) {
                    if (existing.razorpayOrderId === data.razorpayOrderId) {
                        const err = new Error("Unique order") as Error & { code: string };
                        err.code = "P2002";
                        throw err;
                    }
                }
                const id = `pay_row_${++seq}`;
                const row: PaymentRow = {
                    id,
                    giftId: data.giftId,
                    razorpayOrderId: data.razorpayOrderId,
                    razorpayPaymentId: null,
                    amount: data.amount,
                    currency: data.currency,
                    status: data.status,
                    createdAt: data.createdAt ?? new Date(1_700_000_000_000 + seq * 1000),
                    paidAt: null,
                };
                payments.set(id, row);
                return clonePayment(row);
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
        $transaction: async <T>(fn: (tx: PaymentDbTx) => Promise<T>): Promise<T> => {
            const run = txChain.then(async () => {
                const gSnapshot = new Map([...gifts.entries()].map(([k, v]) => [k, cloneGift(v)]));
                const pSnapshot = new Map([...payments.entries()].map(([k, v]) => [k, clonePayment(v)]));
                const result = await fn(makeTx(gSnapshot, pSnapshot));
                gifts.clear();
                for (const [k, v] of gSnapshot.entries()) gifts.set(k, v);
                payments.clear();
                for (const [k, v] of pSnapshot.entries()) payments.set(k, v);
                return result;
            });
            txChain = run.then(
                () => undefined,
                () => undefined
            );
            return run;
        },
    };

    return {
        db,
        getGift: (slug = initialSlug) => [...gifts.values()].find((g) => g.slug === slug)!,
        getPayments: () => [...payments.values()],
    };
}

function makeRouteFetcher(
    deps: PaymentRouteDeps,
    overrides?: {
        onVerify?: () => Promise<Response>;
    }
): typeof fetch {
    return (async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = typeof input === "string" ? input : input.toString();
        const req = new Request(`http://localhost${url}`, init);
        if (url === "/api/payments/order") return handleCreateOrder(req, deps);
        if (url === "/api/payments/verify") {
            if (overrides?.onVerify) return overrides.onVerify();
            return handleVerifyPayment(req, deps);
        }
        if (url === "/api/payments/status") return handlePaymentStatus(req, deps);
        throw new Error(`Unexpected fetch URL: ${url}`);
    }) as typeof fetch;
}

function withMockWindowRazorpay(
    onOpen: (opts: {
        order_id: string;
        prefill?: { contact?: string; email?: string };
        handler: (r: {
            razorpay_payment_id: string;
            razorpay_order_id: string;
            razorpay_signature: string;
        }) => void;
        modal?: { ondismiss?: () => void };
    }) => void
) {
    const prevWindow = (globalThis as { window?: unknown }).window;
    (globalThis as { window: { Razorpay: unknown } }).window = {
        Razorpay: class MockRazorpay {
            private opts: Parameters<typeof onOpen>[0];
            constructor(opts: Parameters<typeof onOpen>[0]) {
                this.opts = opts;
            }
            open() {
                onOpen(this.opts);
            }
        },
    };
    return () => {
        if (prevWindow === undefined) {
            delete (globalThis as { window?: unknown }).window;
        } else {
            (globalThis as { window?: unknown }).window = prevWindow;
        }
    };
}

test("1. Webhook succeeds while frontend /verify fails -> frontend recovers live status", async () => {
    const mock = createMockDb("saloni-slug");
    let orderSeq = 0;
    const razorpayPaymentsByOrder = new Map<string, RazorpayOrderPayment[]>();

    const deps: PaymentRouteDeps = {
        db: mock.db,
        rateLimiter: noopRateLimiter,
        getRazorpayConfig: () => TEST_CFG,
        getWebhookSecret: () => TEST_WEBHOOK_SECRET,
        createOrder: async (_cfg, input) => ({
            id: `order_${++orderSeq}`,
            amount: input.amountPaise,
            currency: "INR",
        }),
        fetchOrderPayments: async (_cfg, orderId) => razorpayPaymentsByOrder.get(orderId) ?? [],
        now: () => new Date("2026-12-09T10:00:00.000Z"),
    };

    const phases: PayPhase[] = [];
    const restoreWindow = withMockWindowRazorpay((opts) => {
        void (async () => {
            // Simulate webhook landing before or right as frontend calls /verify
            const webhookBody = JSON.stringify({
                event: "payment.captured",
                payload: {
                    payment: {
                        entity: {
                            id: "pay_webhook_1",
                            order_id: opts.order_id,
                            status: "captured",
                        },
                    },
                },
            });
            const whRes = await handlePaymentWebhook(
                new Request("http://localhost/api/payments/webhook", {
                    method: "POST",
                    headers: { "x-razorpay-signature": signWebhook(webhookBody) },
                    body: webhookBody,
                }),
                deps
            );
            assert.equal(whRes.status, 200);

            opts.handler({
                razorpay_order_id: opts.order_id,
                razorpay_payment_id: "pay_webhook_1",
                razorpay_signature: signCheckout(opts.order_id, "pay_webhook_1"),
            });
        })();
    });

    try {
        const outcome = await payForGift("saloni-slug", VALID_EDIT_TOKEN, {
            onPhase: (p) => phases.push(p),
            loadScriptFn: async () => true,
            recoverDelayMs: 0,
            fetchFn: makeRouteFetcher(deps, {
                onVerify: async () => {
                    throw new Error("Simulated network timeout on /verify");
                },
            }),
        });

        assert.deepEqual(outcome, { status: "paid", url: "/p/saloni-slug" });
        assert.equal(phases.includes("confirming"), true);
        assert.equal(phases.includes("checking"), true);
        assert.equal(orderSeq, 1);
        assert.equal(mock.getGift("saloni-slug").status, "sealed");
    } finally {
        restoreWindow();
    }
});

test("1b. Verify fails and webhook delayed -> /api/payments/status reconciles via Razorpay API", async () => {
    const mock = createMockDb("reconcile-slug");
    let orderSeq = 0;

    const deps: PaymentRouteDeps = {
        db: mock.db,
        rateLimiter: noopRateLimiter,
        getRazorpayConfig: () => TEST_CFG,
        createOrder: async (_cfg, input) => ({
            id: `order_${++orderSeq}`,
            amount: input.amountPaise,
            currency: "INR",
        }),
        fetchOrderPayments: async (_cfg, orderId) => [
            { id: "pay_rzp_api_1", order_id: orderId, status: "captured", captured: true },
        ],
        now: () => new Date("2026-12-09T10:05:00.000Z"),
    };

    const restoreWindow = withMockWindowRazorpay((opts) => {
        opts.handler({
            razorpay_order_id: opts.order_id,
            razorpay_payment_id: "pay_rzp_api_1",
            razorpay_signature: signCheckout(opts.order_id, "pay_rzp_api_1"),
        });
    });

    try {
        const outcome = await payForGift("reconcile-slug", VALID_EDIT_TOKEN, {
            loadScriptFn: async () => true,
            recoverDelayMs: 0,
            fetchFn: makeRouteFetcher(deps, {
                onVerify: async () => new Response(JSON.stringify({ error: "Gateway timeout" }), { status: 500 }),
            }),
        });

        assert.deepEqual(outcome, { status: "paid", url: "/p/reconcile-slug" });
        assert.equal(mock.getGift("reconcile-slug").status, "sealed");
        assert.equal(mock.getPayments()[0].status, "paid");
        assert.equal(mock.getPayments()[0].razorpayPaymentId, "pay_rzp_api_1");
    } finally {
        restoreWindow();
    }
});

test("2. Buyer retries after successful payment -> 409 handled, no duplicate order, link recovered", async () => {
    const mock = createMockDb("retry-paid-slug");
    let createOrderCalls = 0;

    const deps: PaymentRouteDeps = {
        db: mock.db,
        rateLimiter: noopRateLimiter,
        getRazorpayConfig: () => TEST_CFG,
        createOrder: async (_cfg, input) => ({
            id: `order_${++createOrderCalls}`,
            amount: input.amountPaise,
            currency: "INR",
        }),
        fetchOrderPayments: async () => [],
        now: () => new Date("2026-12-09T10:10:00.000Z"),
    };

    // First complete a legitimate payment
    const orderRes = await handleCreateOrder(
        jsonRequest("http://localhost/api/payments/order", {
            slug: "retry-paid-slug",
            editToken: VALID_EDIT_TOKEN,
        }),
        deps
    );
    assert.equal(orderRes.status, 200);
    const { orderId } = (await orderRes.json()) as { orderId: string };
    const verifyRes = await handleVerifyPayment(
        jsonRequest("http://localhost/api/payments/verify", {
            slug: "retry-paid-slug",
            razorpay_order_id: orderId,
            razorpay_payment_id: "pay_first_1",
            razorpay_signature: signCheckout(orderId, "pay_first_1"),
        }),
        deps
    );
    assert.equal(verifyRes.status, 200);
    assert.equal(createOrderCalls, 1);

    // Buyer retries paying via payForGift
    const phases: PayPhase[] = [];
    const restoreWindow = withMockWindowRazorpay(() => {
        assert.fail("Razorpay Checkout must not open for an already-paid gift");
    });

    try {
        const retryOutcome = await payForGift("retry-paid-slug", VALID_EDIT_TOKEN, {
            onPhase: (p) => phases.push(p),
            loadScriptFn: async () => true,
            recoverDelayMs: 0,
            fetchFn: makeRouteFetcher(deps),
        });

        assert.deepEqual(retryOutcome, { status: "paid", url: "/p/retry-paid-slug" });
        assert.equal(phases.includes("checking"), true);
        assert.equal(createOrderCalls, 1);
        assert.equal(mock.getPayments().length, 1);
    } finally {
        restoreWindow();
    }
});

test("3. /api/payments/order returns 409 for already-paid gift and enforces edit-token auth", async () => {
    const mock = createMockDb("paid-409-slug");
    let createOrderCalls = 0;

    const deps: PaymentRouteDeps = {
        db: mock.db,
        rateLimiter: noopRateLimiter,
        getRazorpayConfig: () => TEST_CFG,
        createOrder: async (_cfg, input) => ({
            id: `order_${++createOrderCalls}`,
            amount: input.amountPaise,
            currency: "INR",
        }),
        fetchOrderPayments: async () => [],
    };

    const first = await handleCreateOrder(
        jsonRequest("http://localhost/api/payments/order", {
            slug: "paid-409-slug",
            editToken: VALID_EDIT_TOKEN,
        }),
        deps
    );
    const { orderId } = (await first.json()) as { orderId: string };
    await handleVerifyPayment(
        jsonRequest("http://localhost/api/payments/verify", {
            slug: "paid-409-slug",
            razorpay_order_id: orderId,
            razorpay_payment_id: "pay_409_1",
            razorpay_signature: signCheckout(orderId, "pay_409_1"),
        }),
        deps
    );

    // Unauthorized token rejected
    const unauthOrder = await handleCreateOrder(
        jsonRequest("http://localhost/api/payments/order", {
            slug: "paid-409-slug",
            editToken: "wrong_token_0123456789abcdef",
        }),
        deps
    );
    assert.equal(unauthOrder.status, 403);

    const unauthStatus = await handlePaymentStatus(
        jsonRequest("http://localhost/api/payments/status", {
            slug: "paid-409-slug",
            editToken: "wrong_token_0123456789abcdef",
        }),
        deps
    );
    assert.equal(unauthStatus.status, 403);

    // Authorized call returns 409 without creating another order
    const conflictRes = await handleCreateOrder(
        jsonRequest("http://localhost/api/payments/order", {
            slug: "paid-409-slug",
            editToken: VALID_EDIT_TOKEN,
        }),
        deps
    );
    assert.equal(conflictRes.status, 409);
    const conflictJson = (await conflictRes.json()) as { code?: string; live?: boolean };
    assert.equal(conflictJson.code, "ALREADY_PAID");
    assert.equal(conflictJson.live, true);
    assert.equal(createOrderCalls, 1);
});

test("4. Duplicate webhooks and late payment.failed preserve original timestamps and paid state", async () => {
    const mock = createMockDb("dup-webhook-slug");
    let currentNow = new Date("2026-12-09T11:00:00.000Z");

    const deps: PaymentRouteDeps = {
        db: mock.db,
        rateLimiter: noopRateLimiter,
        getRazorpayConfig: () => TEST_CFG,
        getWebhookSecret: () => TEST_WEBHOOK_SECRET,
        createOrder: async () => ({ id: "order_dup_1", amount: 4900, currency: "INR" }),
        fetchOrderPayments: async () => [],
        now: () => currentNow,
    };

    await handleCreateOrder(
        jsonRequest("http://localhost/api/payments/order", {
            slug: "dup-webhook-slug",
            editToken: VALID_EDIT_TOKEN,
        }),
        deps
    );

    const payloadPaid = JSON.stringify({
        event: "order.paid",
        payload: {
            payment: {
                entity: { id: "pay_dup_1", order_id: "order_dup_1", status: "captured" },
            },
        },
    });
    const res1 = await handlePaymentWebhook(
        new Request("http://localhost/api/payments/webhook", {
            method: "POST",
            headers: { "x-razorpay-signature": signWebhook(payloadPaid) },
            body: payloadPaid,
        }),
        deps
    );
    assert.equal(res1.status, 200);

    const firstPaidAt = mock.getPayments()[0].paidAt!.toISOString();
    const firstSealedAt = mock.getGift("dup-webhook-slug").sealedAt!.toISOString();
    const firstExpiresAt = mock.getGift("dup-webhook-slug").expiresAt!.toISOString();

    // Advance time by 1 hour and send duplicate payment.captured + late payment.failed
    currentNow = new Date("2026-12-09T12:00:00.000Z");

    const payloadCaptured = JSON.stringify({
        event: "payment.captured",
        payload: {
            payment: {
                entity: { id: "pay_dup_1", order_id: "order_dup_1", status: "captured" },
            },
        },
    });
    const res2 = await handlePaymentWebhook(
        new Request("http://localhost/api/payments/webhook", {
            method: "POST",
            headers: { "x-razorpay-signature": signWebhook(payloadCaptured) },
            body: payloadCaptured,
        }),
        deps
    );
    assert.equal(res2.status, 200);

    const payloadFailed = JSON.stringify({
        event: "payment.failed",
        payload: {
            payment: {
                entity: { id: "pay_earlier_attempt", order_id: "order_dup_1", status: "failed" },
            },
        },
    });
    const res3 = await handlePaymentWebhook(
        new Request("http://localhost/api/payments/webhook", {
            method: "POST",
            headers: { "x-razorpay-signature": signWebhook(payloadFailed) },
            body: payloadFailed,
        }),
        deps
    );
    assert.equal(res3.status, 200);

    assert.equal(mock.getPayments().length, 1);
    assert.equal(mock.getPayments()[0].status, "paid");
    assert.equal(mock.getGift("dup-webhook-slug").status, "sealed");
    assert.equal(mock.getPayments()[0].paidAt!.toISOString(), firstPaidAt);
    assert.equal(mock.getGift("dup-webhook-slug").sealedAt!.toISOString(), firstSealedAt);
    assert.equal(mock.getGift("dup-webhook-slug").expiresAt!.toISOString(), firstExpiresAt);
});

test("5. Concurrent verify and webhook requests settle atomically without duplicate updates", async () => {
    const mock = createMockDb("race-slug");
    let callIdx = 0;

    const deps: PaymentRouteDeps = {
        db: mock.db,
        rateLimiter: noopRateLimiter,
        getRazorpayConfig: () => TEST_CFG,
        getWebhookSecret: () => TEST_WEBHOOK_SECRET,
        createOrder: async () => ({ id: "order_race_1", amount: 4900, currency: "INR" }),
        fetchOrderPayments: async () => [],
        now: () => new Date(1_700_000_000_000 + ++callIdx * 60_000),
    };

    await handleCreateOrder(
        jsonRequest("http://localhost/api/payments/order", {
            slug: "race-slug",
            editToken: VALID_EDIT_TOKEN,
        }),
        deps
    );

    const webhookBody = JSON.stringify({
        event: "payment.captured",
        payload: {
            payment: {
                entity: { id: "pay_race_1", order_id: "order_race_1", status: "captured" },
            },
        },
    });

    const [verifyRes, webhookRes] = await Promise.all([
        handleVerifyPayment(
            jsonRequest("http://localhost/api/payments/verify", {
                slug: "race-slug",
                razorpay_order_id: "order_race_1",
                razorpay_payment_id: "pay_race_1",
                razorpay_signature: signCheckout("order_race_1", "pay_race_1"),
            }),
            deps
        ),
        handlePaymentWebhook(
            new Request("http://localhost/api/payments/webhook", {
                method: "POST",
                headers: { "x-razorpay-signature": signWebhook(webhookBody) },
                body: webhookBody,
            }),
            deps
        ),
    ]);

    assert.equal(verifyRes.status, 200);
    assert.equal(webhookRes.status, 200);
    assert.equal(mock.getPayments().length, 1);
    assert.equal(mock.getPayments()[0].status, "paid");
    assert.equal(mock.getGift("race-slug").status, "sealed");
    assert.equal(
        mock.getPayments()[0].paidAt!.getTime(),
        mock.getGift("race-slug").sealedAt!.getTime()
    );
});

test("6. Payment genuinely fails and can be retried safely to completion", async () => {
    const mock = createMockDb("fail-retry-slug");
    let orderSeq = 0;
    const razorpayPaymentsByOrder = new Map<string, RazorpayOrderPayment[]>();

    const deps: PaymentRouteDeps = {
        db: mock.db,
        rateLimiter: noopRateLimiter,
        getRazorpayConfig: () => TEST_CFG,
        getWebhookSecret: () => TEST_WEBHOOK_SECRET,
        createOrder: async (_cfg, input) => ({
            id: `order_fail_${++orderSeq}`,
            amount: input.amountPaise,
            currency: "INR",
        }),
        fetchOrderPayments: async (_cfg, orderId) => razorpayPaymentsByOrder.get(orderId) ?? [],
        now: () => new Date("2026-12-09T13:00:00.000Z"),
    };

    // Attempt 1: Razorpay Checkout handler fires /verify error AND Razorpay reports payment failed
    const restoreFail = withMockWindowRazorpay((opts) => {
        razorpayPaymentsByOrder.set(opts.order_id, [
            { id: "pay_failed_1", order_id: opts.order_id, status: "failed" },
        ]);
        opts.handler({
            razorpay_order_id: opts.order_id,
            razorpay_payment_id: "pay_failed_1",
            razorpay_signature: "bad_signature",
        });
    });

    try {
        const failedOutcome = await payForGift("fail-retry-slug", VALID_EDIT_TOKEN, {
            loadScriptFn: async () => true,
            recoverDelayMs: 0,
            fetchFn: makeRouteFetcher(deps),
        });
        assert.equal(failedOutcome.status, "error");
        assert.equal(mock.getGift("fail-retry-slug").status, "draft");
        assert.equal(mock.getPayments()[0].status, "failed");
    } finally {
        restoreFail();
    }

    // Attempt 2: Buyer retries safely -> creates order 2, succeeds, and seals gift
    const restoreSuccess = withMockWindowRazorpay((opts) => {
        razorpayPaymentsByOrder.set(opts.order_id, [
            { id: "pay_retry_ok", order_id: opts.order_id, status: "captured", captured: true },
        ]);
        opts.handler({
            razorpay_order_id: opts.order_id,
            razorpay_payment_id: "pay_retry_ok",
            razorpay_signature: signCheckout(opts.order_id, "pay_retry_ok"),
        });
    });

    try {
        const retryOutcome = await payForGift("fail-retry-slug", VALID_EDIT_TOKEN, {
            loadScriptFn: async () => true,
            recoverDelayMs: 0,
            fetchFn: makeRouteFetcher(deps),
        });
        assert.deepEqual(retryOutcome, { status: "paid", url: "/p/fail-retry-slug" });
        assert.equal(orderSeq, 2);
        assert.equal(mock.getGift("fail-retry-slug").status, "sealed");
        assert.equal(mock.getPayments()[1].status, "paid");
    } finally {
        restoreSuccess();
    }
});

test("7. Concurrent POST /api/payments/order calls create strictly one Razorpay order", async () => {
    const mock = createMockDb("concurrent-order-slug");
    let createOrderCalls = 0;

    const deps: PaymentRouteDeps = {
        db: mock.db,
        rateLimiter: noopRateLimiter,
        getRazorpayConfig: () => TEST_CFG,
        claimPollAttempts: 10,
        claimPollIntervalMs: 10,
        createOrder: async (_cfg, input) => {
            createOrderCalls++;
            // Simulate realistic external Razorpay HTTP latency while DB transaction is NOT held
            await new Promise((r) => setTimeout(r, 35));
            return {
                id: `order_concurrent_${createOrderCalls}`,
                amount: input.amountPaise,
                currency: "INR",
            };
        },
        fetchOrderPayments: async () => [],
        now: () => new Date("2026-12-09T14:00:00.000Z"),
    };

    // Simulate 4 simultaneous requests from different serverless instances for the same gift
    const responses = await Promise.all(
        Array.from({ length: 4 }, () =>
            handleCreateOrder(
                jsonRequest("http://localhost/api/payments/order", {
                    slug: "concurrent-order-slug",
                    editToken: VALID_EDIT_TOKEN,
                }),
                deps
            )
        )
    );

    const payloads = (await Promise.all(responses.map((r) => r.json()))) as Array<{
        orderId?: string;
        amount?: number;
    }>;

    for (const r of responses) {
        assert.equal(r.status, 200);
    }
    assert.equal(createOrderCalls, 1);
    assert.equal(mock.getPayments().length, 1);
    assert.equal(mock.getPayments()[0].status, "created");
    for (const p of payloads) {
        assert.equal(p.orderId, "order_concurrent_1");
        assert.equal(p.amount, 4900);
    }
});

test("8. Concurrent order failure releases claim cleanly so retry creates a new order", async () => {
    const mock = createMockDb("claim-release-slug");
    let attempt = 0;

    const deps: PaymentRouteDeps = {
        db: mock.db,
        rateLimiter: noopRateLimiter,
        getRazorpayConfig: () => TEST_CFG,
        claimPollAttempts: 6,
        claimPollIntervalMs: 15,
        createOrder: async (_cfg, input) => {
            attempt++;
            await new Promise((r) => setTimeout(r, 25));
            if (attempt === 1) {
                throw new Error("Simulated Razorpay 502 error");
            }
            return {
                id: `order_recovered_${attempt}`,
                amount: input.amountPaise,
                currency: "INR",
            };
        },
        fetchOrderPayments: async () => [],
        now: () => new Date("2026-12-09T14:10:00.000Z"),
    };

    const [firstRes, secondRes] = await Promise.all([
        handleCreateOrder(
            jsonRequest("http://localhost/api/payments/order", {
                slug: "claim-release-slug",
                editToken: VALID_EDIT_TOKEN,
            }),
            deps
        ),
        handleCreateOrder(
            jsonRequest("http://localhost/api/payments/order", {
                slug: "claim-release-slug",
                editToken: VALID_EDIT_TOKEN,
            }),
            deps
        ),
    ]);

    const statuses = [firstRes.status, secondRes.status].sort();
    assert.deepEqual(statuses, [200, 500]);
    assert.equal(attempt, 2);
    assert.equal(mock.getPayments().length, 1);
    assert.equal(mock.getPayments()[0].status, "created");
    assert.equal(mock.getPayments()[0].razorpayOrderId, "order_recovered_2");
});

test("9. Stale creating claim past TTL is cleared automatically on retry", async () => {
    const mock = createMockDb("stale-claim-slug");
    const t0 = new Date("2026-12-09T15:00:00.000Z");
    const gift = mock.getGift("stale-claim-slug");

    // Seed an abandoned "creating" placeholder left by a crashed lambda >30s ago
    await mock.db.payment.create({
        data: {
            giftId: gift.id,
            razorpayOrderId: `creating:${gift.id}:4900:INR`,
            amount: 4900,
            currency: "INR",
            status: "creating",
            createdAt: t0,
        },
    });

    let createOrderCalls = 0;
    const deps: PaymentRouteDeps = {
        db: mock.db,
        rateLimiter: noopRateLimiter,
        getRazorpayConfig: () => TEST_CFG,
        createOrder: async (_cfg, input) => {
            createOrderCalls++;
            return { id: "order_after_stale", amount: input.amountPaise, currency: "INR" };
        },
        fetchOrderPayments: async () => [],
        now: () => new Date(t0.getTime() + ORDER_CLAIM_TTL_MS + 1000),
    };

    const res = await handleCreateOrder(
        jsonRequest("http://localhost/api/payments/order", {
            slug: "stale-claim-slug",
            editToken: VALID_EDIT_TOKEN,
        }),
        deps
    );
    assert.equal(res.status, 200);
    const json = (await res.json()) as { orderId?: string };
    assert.equal(json.orderId, "order_after_stale");
    assert.equal(createOrderCalls, 1);
    assert.equal(mock.getPayments().length, 1);
    assert.equal(mock.getPayments()[0].status, "created");
});

test("10. Stale Request A (>TTL) cannot insert order_A, overwrite claim/order_B, or return order_A", async () => {
    const t0 = new Date("2026-12-09T16:00:00.000Z");

    // 10a. Request B evicts stale claim A and commits order_B before Request A receives order_A
    {
        const mock = createMockDb("lost-claim-order-b-slug");
        let now = t0;
        let callIndex = 0;
        let resolveOrderA!: (val: { id: string; amount: number; currency: string }) => void;
        let markRequestAInFlight!: () => void;
        const requestAInFlight = new Promise<void>((r) => {
            markRequestAInFlight = r;
        });

        const deps: PaymentRouteDeps = {
            db: mock.db,
            rateLimiter: noopRateLimiter,
            getRazorpayConfig: () => TEST_CFG,
            claimPollAttempts: 3,
            claimPollIntervalMs: 5,
            now: () => now,
            fetchOrderPayments: async () => [],
            createOrder: async (_cfg, input) => {
                callIndex++;
                if (callIndex === 1) {
                    markRequestAInFlight();
                    return await new Promise((resolve) => {
                        resolveOrderA = resolve;
                    });
                }
                return { id: "order_B", amount: input.amountPaise, currency: "INR" };
            },
        };

        const reqAPromise = handleCreateOrder(
            jsonRequest("http://localhost/api/payments/order", {
                slug: "lost-claim-order-b-slug",
                editToken: VALID_EDIT_TOKEN,
            }),
            deps
        );

        await requestAInFlight;
        assert.equal(mock.getPayments().length, 1);
        assert.equal(mock.getPayments()[0].status, "creating");

        // Advance past ORDER_CLAIM_TTL_MS so Request B evicts Request A's stale claim
        now = new Date(t0.getTime() + ORDER_CLAIM_TTL_MS + 1000);

        const resB = await handleCreateOrder(
            jsonRequest("http://localhost/api/payments/order", {
                slug: "lost-claim-order-b-slug",
                editToken: VALID_EDIT_TOKEN,
            }),
            deps
        );
        assert.equal(resB.status, 200);
        const bodyB = (await resB.json()) as { orderId?: string };
        assert.equal(bodyB.orderId, "order_B");

        // Request A finally receives order_A from Razorpay
        resolveOrderA({ id: "order_A", amount: 4900, currency: "INR" });
        const resA = await reqAPromise;
        assert.equal(resA.status, 200);
        const bodyA = (await resA.json()) as { orderId?: string };

        assert.equal(bodyA.orderId, "order_B");
        assert.notEqual(bodyA.orderId, "order_A");
        const activeCreated = mock.getPayments().filter((p) => p.status === "created");
        assert.equal(activeCreated.length, 1);
        assert.equal(activeCreated[0].razorpayOrderId, "order_B");
        assert.equal(
            mock.getPayments().some((p) => p.razorpayOrderId === "order_A"),
            false
        );
    }

    // 10b. Request B holds claim B still in "creating" when Request A resolves order_A -> safe 503, no overwrite
    {
        const mock = createMockDb("lost-claim-503-slug");
        let now = t0;
        let callIndex = 0;
        let resolveOrderA!: (val: { id: string; amount: number; currency: string }) => void;
        let resolveOrderB!: (val: { id: string; amount: number; currency: string }) => void;
        let markAStarted!: () => void;
        let markBStarted!: () => void;
        const aStarted = new Promise<void>((r) => {
            markAStarted = r;
        });
        const bStarted = new Promise<void>((r) => {
            markBStarted = r;
        });

        const deps: PaymentRouteDeps = {
            db: mock.db,
            rateLimiter: noopRateLimiter,
            getRazorpayConfig: () => TEST_CFG,
            claimPollAttempts: 2,
            claimPollIntervalMs: 5,
            now: () => now,
            fetchOrderPayments: async () => [],
            createOrder: async () => {
                callIndex++;
                if (callIndex === 1) {
                    markAStarted();
                    return await new Promise((resolve) => {
                        resolveOrderA = resolve;
                    });
                }
                markBStarted();
                return await new Promise((resolve) => {
                    resolveOrderB = resolve;
                });
            },
        };

        const reqAPromise = handleCreateOrder(
            jsonRequest("http://localhost/api/payments/order", {
                slug: "lost-claim-503-slug",
                editToken: VALID_EDIT_TOKEN,
            }),
            deps
        );
        await aStarted;

        now = new Date(t0.getTime() + ORDER_CLAIM_TTL_MS + 1000);
        const reqBPromise = handleCreateOrder(
            jsonRequest("http://localhost/api/payments/order", {
                slug: "lost-claim-503-slug",
                editToken: VALID_EDIT_TOKEN,
            }),
            deps
        );
        await bStarted;

        // Request A resolves while Request B still owns the "creating" claim
        resolveOrderA({ id: "order_A", amount: 4900, currency: "INR" });
        const resA = await reqAPromise;
        assert.equal(resA.status, 503);
        assert.equal(resA.headers.get("Retry-After"), "2");
        const errA = (await resA.json()) as { code?: string };
        assert.equal(errA.code, "ORDER_IN_PROGRESS");

        // Request B's creating row was not overwritten; Request B finishes cleanly with order_B
        resolveOrderB({ id: "order_B", amount: 4900, currency: "INR" });
        const resB = await reqBPromise;
        assert.equal(resB.status, 200);
        const bodyB = (await resB.json()) as { orderId?: string };
        assert.equal(bodyB.orderId, "order_B");
        assert.equal(mock.getPayments().length, 1);
        assert.equal(mock.getPayments()[0].razorpayOrderId, "order_B");
        assert.equal(
            mock.getPayments().some((p) => p.razorpayOrderId === "order_A"),
            false
        );
    }

    // 10c. Request B commits order_B and pays/seals gift before Request A finishes -> 409 ALREADY_PAID
    {
        const mock = createMockDb("lost-claim-paid-slug");
        let now = t0;
        let callIndex = 0;
        let resolveOrderA!: (val: { id: string; amount: number; currency: string }) => void;
        let markAStarted!: () => void;
        const aStarted = new Promise<void>((r) => {
            markAStarted = r;
        });

        const deps: PaymentRouteDeps = {
            db: mock.db,
            rateLimiter: noopRateLimiter,
            getRazorpayConfig: () => TEST_CFG,
            claimPollAttempts: 2,
            claimPollIntervalMs: 5,
            now: () => now,
            fetchOrderPayments: async () => [],
            createOrder: async (_cfg, input) => {
                callIndex++;
                if (callIndex === 1) {
                    markAStarted();
                    return await new Promise((resolve) => {
                        resolveOrderA = resolve;
                    });
                }
                return { id: "order_B", amount: input.amountPaise, currency: "INR" };
            },
        };

        const reqAPromise = handleCreateOrder(
            jsonRequest("http://localhost/api/payments/order", {
                slug: "lost-claim-paid-slug",
                editToken: VALID_EDIT_TOKEN,
            }),
            deps
        );
        await aStarted;

        now = new Date(t0.getTime() + ORDER_CLAIM_TTL_MS + 1000);
        const resB = await handleCreateOrder(
            jsonRequest("http://localhost/api/payments/order", {
                slug: "lost-claim-paid-slug",
                editToken: VALID_EDIT_TOKEN,
            }),
            deps
        );
        assert.equal(resB.status, 200);

        const verifyRes = await handleVerifyPayment(
            jsonRequest("http://localhost/api/payments/verify", {
                slug: "lost-claim-paid-slug",
                razorpay_order_id: "order_B",
                razorpay_payment_id: "pay_B_1",
                razorpay_signature: signCheckout("order_B", "pay_B_1"),
            }),
            deps
        );
        assert.equal(verifyRes.status, 200);

        resolveOrderA({ id: "order_A", amount: 4900, currency: "INR" });
        const resA = await reqAPromise;
        assert.equal(resA.status, 409);
        const bodyA = (await resA.json()) as { code?: string };
        assert.equal(bodyA.code, "ALREADY_PAID");
        assert.equal(mock.getPayments().length, 1);
        assert.equal(mock.getPayments()[0].razorpayOrderId, "order_B");
        assert.equal(mock.getPayments()[0].status, "paid");
    }
});

test("11. Ambiguous Razorpay timeout reconciles via receipt lookup without duplicate orders", async () => {
    // 11a. createOrder times out, but receipt lookup finds the order Razorpay actually created
    {
        const mock = createMockDb("timeout-recover-slug");
        const gift = mock.getGift("timeout-recover-slug");
        await mock.db.payment.create({
            data: {
                giftId: gift.id,
                razorpayOrderId: "order_prior_failed",
                amount: 4900,
                currency: "INR",
                status: "failed",
            },
        });

        let createCalls = 0;
        const deps: PaymentRouteDeps = {
            db: mock.db,
            rateLimiter: noopRateLimiter,
            getRazorpayConfig: () => TEST_CFG,
            fetchOrderPayments: async () => [],
            createOrder: async () => {
                createCalls++;
                throw new RazorpayTimeoutError("Razorpay order creation timed out");
            },
            fetchOrdersByReceipt: async (_cfg, receipt) => {
                assert.equal(receipt, "bf_timeout-recover-slug");
                return [
                    {
                        id: "order_recovered_timeout",
                        amount: 4900,
                        currency: "INR",
                        status: "created",
                        notes: { giftId: gift.id },
                    },
                    {
                        id: "order_prior_failed",
                        amount: 4900,
                        currency: "INR",
                        status: "attempted",
                    },
                ];
            },
            now: () => new Date("2026-12-09T17:00:00.000Z"),
        };

        const res = await handleCreateOrder(
            jsonRequest("http://localhost/api/payments/order", {
                slug: "timeout-recover-slug",
                editToken: VALID_EDIT_TOKEN,
            }),
            deps
        );
        assert.equal(res.status, 200);
        const body = (await res.json()) as { orderId?: string };
        assert.equal(body.orderId, "order_recovered_timeout");
        assert.equal(createCalls, 1);
        assert.equal(mock.getPayments().filter((p) => p.status === "created").length, 1);
    }

    // 11b. Ambiguous network error + failing receipt lookup returns 503 ORDER_UNCONFIRMED, then retries cleanly
    {
        const mock = createMockDb("timeout-uncertain-slug");
        let createCalls = 0;
        let lookupCalls = 0;
        const deps: PaymentRouteDeps = {
            db: mock.db,
            rateLimiter: noopRateLimiter,
            getRazorpayConfig: () => TEST_CFG,
            fetchOrderPayments: async () => [],
            createOrder: async () => {
                createCalls++;
                throw new RazorpayNetworkError("Razorpay order request failed");
            },
            fetchOrdersByReceipt: async () => {
                lookupCalls++;
                if (lookupCalls === 1) {
                    throw new RazorpayTimeoutError("Razorpay order lookup timed out");
                }
                return [
                    {
                        id: "order_delayed_by_razorpay",
                        amount: 4900,
                        currency: "INR",
                        status: "created",
                    },
                ];
            },
            now: () => new Date("2026-12-09T17:10:00.000Z"),
        };

        const firstRes = await handleCreateOrder(
            jsonRequest("http://localhost/api/payments/order", {
                slug: "timeout-uncertain-slug",
                editToken: VALID_EDIT_TOKEN,
            }),
            deps
        );
        assert.equal(firstRes.status, 503);
        assert.equal(firstRes.headers.get("Retry-After"), "2");
        const firstBody = (await firstRes.json()) as { code?: string; error?: string };
        assert.equal(firstBody.code, "ORDER_UNCONFIRMED");
        assert.equal(firstBody.error?.includes(TEST_CFG.keySecret), false);
        assert.equal(mock.getPayments().length, 1);
        assert.equal(mock.getPayments()[0].status, "uncertain");

        // Second request reconciles uncertain claim via receipt lookup WITHOUT calling createOrder again
        const secondRes = await handleCreateOrder(
            jsonRequest("http://localhost/api/payments/order", {
                slug: "timeout-uncertain-slug",
                editToken: VALID_EDIT_TOKEN,
            }),
            deps
        );
        assert.equal(secondRes.status, 200);
        const secondBody = (await secondRes.json()) as { orderId?: string };
        assert.equal(secondBody.orderId, "order_delayed_by_razorpay");
        assert.equal(createCalls, 1);
        assert.equal(lookupCalls, 2);
        assert.equal(mock.getPayments().length, 1);
        assert.equal(mock.getPayments()[0].status, "created");
    }

    // 11c. createRazorpayOrder timeout confirmed absent via receipt lookup releases claim cleanly -> 503 ORDER_TIMEOUT
    {
        const mock = createMockDb("timeout-absent-slug");
        const deps: PaymentRouteDeps = {
            db: mock.db,
            rateLimiter: noopRateLimiter,
            getRazorpayConfig: () => TEST_CFG,
            fetchOrderPayments: async () => [],
            createOrder: async () => {
                throw new RazorpayTimeoutError("Razorpay order creation timed out");
            },
            fetchOrdersByReceipt: async () => [],
            now: () => new Date("2026-12-09T17:20:00.000Z"),
        };

        const res = await handleCreateOrder(
            jsonRequest("http://localhost/api/payments/order", {
                slug: "timeout-absent-slug",
                editToken: VALID_EDIT_TOKEN,
            }),
            deps
        );
        assert.equal(res.status, 503);
        assert.equal(res.headers.get("Retry-After"), "2");
        const body = (await res.json()) as { code?: string };
        assert.equal(body.code, "ORDER_TIMEOUT");
        assert.equal(mock.getPayments().length, 0);
    }
});

test("12. Razorpay HTTP client attaches bounded AbortSignal timeouts and omits credentials on error", async () => {
    const origFetch = globalThis.fetch;
    const seenSignals: Array<AbortSignal | null | undefined> = [];

    globalThis.fetch = (async (_url, init) => {
        seenSignals.push(init?.signal);
        const timeoutErr = new Error("Aborted due to timeout");
        timeoutErr.name = "TimeoutError";
        throw timeoutErr;
    }) as typeof fetch;

    try {
        assert.equal(RAZORPAY_CREATE_ORDER_TIMEOUT_MS, 15_000);
        assert.equal(RAZORPAY_FETCH_PAYMENTS_TIMEOUT_MS, 10_000);
        assert.equal(ORDER_CLAIM_TTL_MS, 45_000);

        await assert.rejects(
            () =>
                createRazorpayOrder(TEST_CFG, {
                    amountPaise: 4900,
                    receipt: "bf_timeout_test",
                    notes: { giftId: "gift_1" },
                }),
            (err: unknown) => {
                assert.ok(err instanceof RazorpayTimeoutError);
                assert.equal(err.message.includes(TEST_CFG.keySecret), false);
                assert.equal(err.message.includes(TEST_CFG.keyId), false);
                return true;
            }
        );

        await assert.rejects(
            () => fetchRazorpayOrderPayments(TEST_CFG, "order_timeout_test"),
            (err: unknown) => {
                assert.ok(err instanceof RazorpayTimeoutError);
                assert.equal(err.message.includes(TEST_CFG.keySecret), false);
                return true;
            }
        );

        assert.equal(seenSignals.length, 2);
        assert.ok(seenSignals[0] instanceof AbortSignal);
        assert.ok(seenSignals[1] instanceof AbortSignal);
    } finally {
        globalThis.fetch = origFetch;
    }
});

test("13. Creator contact prefill is returned by /api/payments/order and passed to Razorpay Checkout", async () => {
    // 13a. Phone + optional email stored on gift -> both prefilled in /api/payments/order & Razorpay options
    {
        const mock = createMockDb("prefill-both-slug", {
            creatorPhone: "+919876543210",
            creatorEmail: "creator@example.com",
        });
        const deps: PaymentRouteDeps = {
            db: mock.db,
            rateLimiter: noopRateLimiter,
            getRazorpayConfig: () => TEST_CFG,
            createOrder: async (_cfg, input) => ({
                id: "order_prefill_both",
                amount: input.amountPaise,
                currency: "INR",
            }),
            fetchOrderPayments: async () => [],
        };

        const orderRes = await handleCreateOrder(
            jsonRequest("http://localhost/api/payments/order", {
                slug: "prefill-both-slug",
                editToken: VALID_EDIT_TOKEN,
            }),
            deps
        );
        assert.equal(orderRes.status, 200);
        const orderBody = (await orderRes.json()) as {
            prefill?: { contact?: string; email?: string };
        };
        assert.deepEqual(orderBody.prefill, {
            contact: "+919876543210",
            email: "creator@example.com",
        });

        let seenPrefill: { contact?: string; email?: string } | undefined;
        const restoreWindow = withMockWindowRazorpay((opts) => {
            seenPrefill = opts.prefill;
            opts.modal?.ondismiss?.();
        });
        try {
            const outcome = await payForGift("prefill-both-slug", VALID_EDIT_TOKEN, {
                loadScriptFn: async () => true,
                recoverDelayMs: 0,
                fetchFn: makeRouteFetcher(deps),
            });
            assert.equal(outcome.status, "cancelled");
            assert.deepEqual(seenPrefill, {
                contact: "+919876543210",
                email: "creator@example.com",
            });
        } finally {
            restoreWindow();
        }
    }

    // 13b. Phone only (optional email null) -> prefill omits blank email and merges client fallback if passed
    {
        const mock = createMockDb("prefill-phone-only", {
            creatorPhone: "+919111222333",
            creatorEmail: null,
        });
        const deps: PaymentRouteDeps = {
            db: mock.db,
            rateLimiter: noopRateLimiter,
            getRazorpayConfig: () => TEST_CFG,
            createOrder: async (_cfg, input) => ({
                id: "order_prefill_phone",
                amount: input.amountPaise,
                currency: "INR",
            }),
            fetchOrderPayments: async () => [],
        };

        const orderRes = await handleCreateOrder(
            jsonRequest("http://localhost/api/payments/order", {
                slug: "prefill-phone-only",
                editToken: VALID_EDIT_TOKEN,
            }),
            deps
        );
        assert.equal(orderRes.status, 200);
        const orderBody = (await orderRes.json()) as {
            prefill?: { contact?: string; email?: string };
        };
        assert.deepEqual(orderBody.prefill, { contact: "+919111222333" });

        let seenPrefill: { contact?: string; email?: string } | undefined;
        const restoreWindow = withMockWindowRazorpay((opts) => {
            seenPrefill = opts.prefill;
            opts.modal?.ondismiss?.();
        });
        try {
            const outcome = await payForGift("prefill-phone-only", VALID_EDIT_TOKEN, {
                loadScriptFn: async () => true,
                recoverDelayMs: 0,
                fetchFn: makeRouteFetcher(deps),
                prefill: { contact: "9876543210", email: "  fallback@example.com " },
            });
            assert.equal(outcome.status, "cancelled");
            assert.deepEqual(seenPrefill, {
                contact: "+919111222333",
                email: "fallback@example.com",
            });
        } finally {
            restoreWindow();
        }
    }
});
