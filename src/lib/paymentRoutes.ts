import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { TIERS, type TierId } from "@/lib/config/pricing";
import { asOccasion, isFreeOccasion } from "@/lib/config/occasions";
import { editTokenMatches, giftMediaPrefix } from "@/lib/cloudinary";
import {
    getRazorpayConfig,
    createRazorpayOrder,
    fetchRazorpayOrdersByReceipt,
    isAmbiguousRazorpayError,
    verifyPaymentSignature,
    verifyWebhookSignature,
    type RazorpayConfig,
    type RazorpayOrderSummary,
} from "@/lib/razorpay";
import {
    ORDER_CLAIM_TTL_MS,
    buildOrderClaimId,
    isOrderClaimId,
    markOrderPaid,
    markOrderFailed,
    reconcileGiftPayment,
    type GiftWithPaymentsSummary,
    type PaymentDbClient,
    type PaymentDeps,
} from "@/lib/payments";
import {
    RATE_LIMITS,
    defaultRateLimiter,
    extractClientIp,
    giftAuthIdentity,
    rateLimitExceededResponse,
    type RateLimiter,
} from "@/lib/rateLimit";

export interface PaymentRouteDeps extends PaymentDeps {
    getRazorpayConfig?: () => RazorpayConfig | null;
    getWebhookSecret?: () => string | undefined;
    createOrder?: typeof createRazorpayOrder;
    fetchOrdersByReceipt?: typeof fetchRazorpayOrdersByReceipt;
    rateLimiter?: RateLimiter;
    claimPollAttempts?: number;
    claimPollIntervalMs?: number;
}

interface WebhookBody {
    event?: string;
    payload?: {
        payment?: { entity?: { id?: string; order_id?: string; status?: string } };
        order?: { entity?: { id?: string } };
    };
}

function bad(error: string, status = 400, extra?: Record<string, unknown>, headers?: HeadersInit) {
    return NextResponse.json({ error, ...extra }, { status, headers });
}

function defaultDb(): PaymentDbClient {
    return prisma as unknown as PaymentDbClient;
}

function isUniqueConstraintError(err: unknown): boolean {
    return typeof err === "object" && err !== null && (err as { code?: unknown }).code === "P2002";
}

function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

function findReusableCreatedOrder(
    payments: GiftWithPaymentsSummary["payments"] | undefined,
    amountPaise: number,
    currency: string
) {
    return payments?.find(
        (p) =>
            p.status === "created" &&
            !isOrderClaimId(p.razorpayOrderId) &&
            (p.amount === undefined || p.amount === amountPaise) &&
            (p.currency === undefined || p.currency === currency)
    );
}

interface RazorpayPrefill {
    contact?: string;
    email?: string;
}

function buildRazorpayPrefill(gift?: {
    creatorPhone?: string | null;
    creatorEmail?: string | null;
} | null): RazorpayPrefill | undefined {
    const contact =
        typeof gift?.creatorPhone === "string" && gift.creatorPhone.trim()
            ? gift.creatorPhone.trim()
            : undefined;
    const email =
        typeof gift?.creatorEmail === "string" && gift.creatorEmail.trim()
            ? gift.creatorEmail.trim()
            : undefined;
    if (!contact && !email) return undefined;
    return {
        ...(contact ? { contact } : {}),
        ...(email ? { email } : {}),
    };
}

function orderJson(
    cfg: RazorpayConfig,
    orderId: string,
    amount: number,
    currency: string,
    prefill?: RazorpayPrefill
) {
    return NextResponse.json({
        keyId: cfg.keyId, // the Key ID is public by design; the secret never leaves the server
        orderId,
        amount,
        currency,
        description: "WishMint birthday film (launch offer)",
        ...(prefill ? { prefill } : {}),
    });
}

async function fetchGiftForOrder(db: PaymentDbClient, slug: string) {
    return db.gift.findUnique({
        where: { slug },
        select: {
            id: true,
            slug: true,
            editTokenHash: true,
            tier: true,
            status: true,
            creatorPhone: true,
            creatorEmail: true,
            occasion: true,
            photos: { select: { id: true, publicId: true, externalUrl: true } },
            payments: {
                orderBy: { createdAt: "desc" },
                select: {
                    id: true,
                    razorpayOrderId: true,
                    amount: true,
                    currency: true,
                    status: true,
                },
            },
        },
    });
}

async function resolveContendedOrLostClaim(
    db: PaymentDbClient,
    cfg: RazorpayConfig,
    slug: string,
    claimKey: string,
    amountPaise: number,
    currency: string,
    pollAttempts: number,
    pollIntervalMs: number,
    options?: {
        checkImmediately?: boolean;
        allowRetryOnRelease?: boolean;
    }
): Promise<{ response: NextResponse } | { released: true }> {
    const checkImmediately = options?.checkImmediately ?? false;
    const totalChecks = checkImmediately ? pollAttempts + 1 : pollAttempts;

    for (let i = 0; i < totalChecks; i++) {
        if ((!checkImmediately || i > 0) && pollIntervalMs > 0) {
            await sleep(pollIntervalMs);
        }

        const latest = await fetchGiftForOrder(db, slug);
        if (!latest) {
            return { response: bad("Not allowed", 403) };
        }

        if (
            latest.status === "sealed" ||
            latest.payments.some((row) => row.status === "paid")
        ) {
            return {
                response: bad("This gift is already paid for", 409, {
                    code: "ALREADY_PAID",
                    live: true,
                    slug: latest.slug,
                }),
            };
        }

        const committedOrder = findReusableCreatedOrder(
            latest.payments,
            amountPaise,
            currency
        );
        if (committedOrder) {
            return {
                response: orderJson(
                    cfg,
                    committedOrder.razorpayOrderId,
                    committedOrder.amount ?? amountPaise,
                    committedOrder.currency ?? currency,
                    buildRazorpayPrefill(latest)
                ),
            };
        }

        const hasUncertainClaim = latest.payments.some(
            (row) => row.razorpayOrderId === claimKey && row.status === "uncertain"
        );
        if (hasUncertainClaim) {
            return {
                response: bad(
                    "Payment setup could not be confirmed with Razorpay. Please try again in a moment.",
                    503,
                    { code: "ORDER_UNCONFIRMED" },
                    { "Retry-After": "2" }
                ),
            };
        }

        const stillCreating = latest.payments.some(
            (row) => row.razorpayOrderId === claimKey && row.status === "creating"
        );
        if (!stillCreating) {
            if (options?.allowRetryOnRelease) {
                return { released: true };
            }
            break;
        }
    }

    return {
        response: bad(
            "Payment setup is already in progress. Please try again in a moment.",
            503,
            { code: "ORDER_IN_PROGRESS" },
            { "Retry-After": "2" }
        ),
    };
}

function findRecoveredReceiptOrder(
    orders: RazorpayOrderSummary[],
    knownOrderIds: Set<string>,
    giftId: string,
    amountPaise: number,
    currency: string
): RazorpayOrderSummary | undefined {
    return orders.find(
        (item) =>
            !knownOrderIds.has(item.id) &&
            item.amount === amountPaise &&
            item.currency === currency &&
            (!item.notes?.giftId || item.notes.giftId === giftId)
    );
}

async function finalizeClaimedOrder(
    db: PaymentDbClient,
    cfg: RazorpayConfig,
    slug: string,
    claimId: string,
    claimKey: string,
    expectedStatus: "creating" | "uncertain",
    order: { id: string; amount: number; currency: string; status?: string },
    amountPaise: number,
    pollAttempts: number,
    pollIntervalMs: number,
    deps?: PaymentRouteDeps,
    prefill?: RazorpayPrefill
): Promise<NextResponse> {
    const finalized = await db.payment.updateMany({
        where: { id: claimId, status: expectedStatus },
        data: {
            razorpayOrderId: order.id,
            amount: order.amount,
            currency: order.currency,
            status: "created",
        },
    });

    if (finalized.count === 0) {
        const outcome = await resolveContendedOrLostClaim(
            db,
            cfg,
            slug,
            claimKey,
            amountPaise,
            order.currency,
            pollAttempts,
            pollIntervalMs,
            { checkImmediately: true, allowRetryOnRelease: false }
        );
        if ("response" in outcome) return outcome.response;
        return bad(
            "Payment setup is already in progress. Please try again in a moment.",
            503,
            { code: "ORDER_IN_PROGRESS" },
            { "Retry-After": "2" }
        );
    }

    if (order.status === "paid") {
        const reconciled = await reconcileGiftPayment(slug, {
            razorpayConfig: cfg,
            deps,
        });
        if (reconciled.found && reconciled.live) {
            return bad("This gift is already paid for", 409, {
                code: "ALREADY_PAID",
                live: true,
                slug: reconciled.slug,
            });
        }
    }

    return orderJson(cfg, order.id, order.amount, order.currency, prefill);
}

export async function handleCreateOrder(request: Request, deps?: PaymentRouteDeps) {
    try {
        const limiter = deps?.rateLimiter ?? defaultRateLimiter;
        const ip = extractClientIp(request);
        const ipLimit = await limiter.consume(RATE_LIMITS.paymentsOrderIp, ip);
        if (!ipLimit.allowed) return rateLimitExceededResponse(ipLimit);

        const cfg = (deps?.getRazorpayConfig ?? getRazorpayConfig)();
        if (!cfg) return bad("Payments are not configured", 503);

        let body: Record<string, unknown>;
        try {
            body = (await request.json()) as Record<string, unknown>;
        } catch {
            return bad("Invalid JSON");
        }
        const slug = typeof body.slug === "string" ? body.slug : "";
        if (!slug || slug.length > 40) return bad("Invalid request");

        const db = deps?.db ?? defaultDb();
        const gift = await fetchGiftForOrder(db, slug);
        if (!gift || !editTokenMatches(gift.editTokenHash, body.editToken)) {
            return bad("Not allowed", 403);
        }
        const giftLimit = await limiter.consume(
            RATE_LIMITS.paymentsOrderGift,
            giftAuthIdentity(gift.id, gift.editTokenHash)
        );
        if (!giftLimit.allowed) return rateLimitExceededResponse(giftLimit);
        if (gift.status === "sealed") {
            return bad("This gift is already paid for", 409, {
                code: "ALREADY_PAID",
                live: true,
                slug: gift.slug,
            });
        }
        // Free occasions (Valentine) never take payment — refuse the order
        // outright so no Razorpay charge can ever be created for them.
        if (isFreeOccasion(asOccasion(gift.occasion))) {
            return bad("This film is free — no payment is needed.", 400, {
                code: "FREE_OCCASION",
                free: true,
                slug: gift.slug,
            });
        }
        if (!Object.prototype.hasOwnProperty.call(TIERS, gift.tier)) return bad("Unknown plan", 500);

        // Reconcile any existing orders before creating a new one so delayed webhooks never cause a double charge.
        const reconciled = await reconcileGiftPayment(gift.slug, {
            razorpayConfig: cfg,
            deps,
        });
        if (reconciled.found && reconciled.live) {
            return bad("This gift is already paid for", 409, {
                code: "ALREADY_PAID",
                live: true,
                slug: gift.slug,
            });
        }
        if (reconciled.found && reconciled.status === "unconfirmed") {
            return bad(
                "We could not confirm a previous payment attempt. Please check payment status before trying again.",
                503,
                { code: "PAYMENT_UNCONFIRMED" }
            );
        }

        // Enforce at least one server-verified photo belonging to this gift before allowing payment.
        const expectedPhotoPrefix = giftMediaPrefix(gift.id, "photos");
        const validPhotos = (gift.photos ?? []).filter(
            (p) =>
                (typeof p.publicId === "string" && p.publicId.startsWith(expectedPhotoPrefix)) ||
                Boolean(p.externalUrl)
        );
        if (validPhotos.length < 1) {
            return bad("Please upload at least one photo before paying.", 400, {
                code: "NO_PHOTOS",
            });
        }

        const tier = TIERS[gift.tier as TierId];
        const amountPaise = tier.price * 100; // Razorpay amounts are in paise
        const currency = "INR";
        const prefill = buildRazorpayPrefill(gift);

        // Fast path: reuse an existing unpaid "created" order for the same amount/currency.
        const reusableOrder = findReusableCreatedOrder(gift.payments, amountPaise, currency);
        if (reusableOrder) {
            return orderJson(
                cfg,
                reusableOrder.razorpayOrderId,
                reusableOrder.amount ?? amountPaise,
                reusableOrder.currency ?? currency,
                prefill
            );
        }

        // Coordinate concurrent order creation across Vercel instances via a short-lived unique DB claim row.
        // No DB transaction is held open during the external Razorpay API request.
        const claimKey = buildOrderClaimId(gift.id, amountPaise, currency);
        const pollAttempts = deps?.claimPollAttempts ?? 8;
        const pollIntervalMs = deps?.claimPollIntervalMs ?? 150;
        const createOrder = deps?.createOrder ?? createRazorpayOrder;
        const fetchOrdersByReceipt = deps?.fetchOrdersByReceipt ?? fetchRazorpayOrdersByReceipt;
        const receipt = `bf_${slug}`;
        const knownOrderIds = new Set(
            (gift.payments ?? [])
                .filter((p) => !isOrderClaimId(p.razorpayOrderId))
                .map((p) => p.razorpayOrderId)
        );

        // If a previous attempt ended in an ambiguous timeout where receipt lookup also failed,
        // reconcile against Razorpay before allowing a new claim or order to be created.
        const uncertainClaim = (gift.payments ?? []).find(
            (p) => p.razorpayOrderId === claimKey && p.status === "uncertain"
        );
        if (uncertainClaim) {
            let receiptOrders: RazorpayOrderSummary[];
            try {
                receiptOrders = await fetchOrdersByReceipt(cfg, receipt);
            } catch {
                return bad(
                    "Payment setup could not be confirmed with Razorpay. Please try again in a moment.",
                    503,
                    { code: "ORDER_UNCONFIRMED" },
                    { "Retry-After": "2" }
                );
            }

            const recovered = findRecoveredReceiptOrder(
                receiptOrders,
                knownOrderIds,
                gift.id,
                amountPaise,
                currency
            );
            if (recovered) {
                return await finalizeClaimedOrder(
                    db,
                    cfg,
                    slug,
                    uncertainClaim.id,
                    claimKey,
                    "uncertain",
                    recovered,
                    amountPaise,
                    pollAttempts,
                    pollIntervalMs,
                    deps,
                    prefill
                );
            }

            await db.payment.deleteMany({
                where: { id: uncertainClaim.id, status: "uncertain" },
            });
        }

        let claimId: string | null = null;

        for (let attempt = 0; attempt < 2; attempt++) {
            const now = deps?.now?.() ?? new Date();
            const staleBefore = new Date(now.getTime() - ORDER_CLAIM_TTL_MS);
            await db.payment.deleteMany({
                where: {
                    razorpayOrderId: claimKey,
                    status: "creating",
                    createdAt: { lte: staleBefore },
                },
            });

            try {
                const created = (await db.payment.create({
                    data: {
                        giftId: gift.id,
                        razorpayOrderId: claimKey,
                        amount: amountPaise,
                        currency,
                        status: "creating",
                        createdAt: now,
                    },
                })) as { id?: string } | null;
                claimId = created?.id ?? null;
                break;
            } catch (err) {
                if (!isUniqueConstraintError(err)) throw err;

                // Another instance currently holds the claim; wait briefly for its order to commit.
                const outcome = await resolveContendedOrLostClaim(
                    db,
                    cfg,
                    slug,
                    claimKey,
                    amountPaise,
                    currency,
                    pollAttempts,
                    pollIntervalMs,
                    { checkImmediately: false, allowRetryOnRelease: attempt === 0 }
                );
                if ("response" in outcome) {
                    return outcome.response;
                }
            }
        }

        if (!claimId) {
            return bad(
                "Payment setup is already in progress. Please try again in a moment.",
                503,
                { code: "ORDER_IN_PROGRESS" },
                { "Retry-After": "2" }
            );
        }

        try {
            // Re-check once after acquiring the claim in case a peer committed right before our insert.
            const latestBeforeApi = await fetchGiftForOrder(db, slug);
            if (latestBeforeApi) {
                for (const p of latestBeforeApi.payments) {
                    if (!isOrderClaimId(p.razorpayOrderId)) {
                        knownOrderIds.add(p.razorpayOrderId);
                    }
                }
                if (
                    latestBeforeApi.status === "sealed" ||
                    latestBeforeApi.payments.some((row) => row.status === "paid")
                ) {
                    await db.payment.deleteMany({ where: { id: claimId, status: "creating" } });
                    return bad("This gift is already paid for", 409, {
                        code: "ALREADY_PAID",
                        live: true,
                        slug: gift.slug,
                    });
                }
                const committedOrder = findReusableCreatedOrder(
                    latestBeforeApi.payments,
                    amountPaise,
                    currency
                );
                if (committedOrder) {
                    await db.payment.deleteMany({ where: { id: claimId, status: "creating" } });
                    return orderJson(
                        cfg,
                        committedOrder.razorpayOrderId,
                        committedOrder.amount ?? amountPaise,
                        committedOrder.currency ?? currency,
                        buildRazorpayPrefill(latestBeforeApi)
                    );
                }
            }

            let order: { id: string; amount: number; currency: string };
            try {
                order = await createOrder(cfg, {
                    amountPaise,
                    receipt,
                    notes: { giftId: gift.id, slug, tier: tier.id },
                });
            } catch (createErr) {
                if (!isAmbiguousRazorpayError(createErr)) {
                    throw createErr;
                }

                // An ambiguous timeout/network drop does not prove Razorpay did not create an order.
                // Check DB state first in case another owner evicted our stale claim while we waited.
                const latestAfterTimeout = await fetchGiftForOrder(db, slug);
                if (!latestAfterTimeout) {
                    await db.payment.deleteMany({ where: { id: claimId, status: "creating" } });
                    return bad("Not allowed", 403);
                }
                if (
                    latestAfterTimeout.status === "sealed" ||
                    latestAfterTimeout.payments.some((row) => row.status === "paid")
                ) {
                    await db.payment.deleteMany({ where: { id: claimId, status: "creating" } });
                    return bad("This gift is already paid for", 409, {
                        code: "ALREADY_PAID",
                        live: true,
                        slug: latestAfterTimeout.slug,
                    });
                }
                const peerCommittedOrder = findReusableCreatedOrder(
                    latestAfterTimeout.payments,
                    amountPaise,
                    currency
                );
                if (peerCommittedOrder) {
                    await db.payment.deleteMany({ where: { id: claimId, status: "creating" } });
                    return orderJson(
                        cfg,
                        peerCommittedOrder.razorpayOrderId,
                        peerCommittedOrder.amount ?? amountPaise,
                        peerCommittedOrder.currency ?? currency,
                        buildRazorpayPrefill(latestAfterTimeout)
                    );
                }
                const stillOwnsClaim = latestAfterTimeout.payments.some(
                    (row) => row.id === claimId && row.status === "creating"
                );
                if (!stillOwnsClaim) {
                    const outcome = await resolveContendedOrLostClaim(
                        db,
                        cfg,
                        slug,
                        claimKey,
                        amountPaise,
                        currency,
                        pollAttempts,
                        pollIntervalMs,
                        { checkImmediately: true, allowRetryOnRelease: false }
                    );
                    if ("response" in outcome) return outcome.response;
                    return bad(
                        "Payment setup is already in progress. Please try again in a moment.",
                        503,
                        { code: "ORDER_IN_PROGRESS" },
                        { "Retry-After": "2" }
                    );
                }

                // We still own the claim: reconcile directly with Razorpay by receipt.
                let receiptOrders: RazorpayOrderSummary[] | null = null;
                try {
                    receiptOrders = await fetchOrdersByReceipt(cfg, receipt);
                } catch {
                    receiptOrders = null;
                }

                if (receiptOrders !== null) {
                    const recovered = findRecoveredReceiptOrder(
                        receiptOrders,
                        knownOrderIds,
                        gift.id,
                        amountPaise,
                        currency
                    );
                    if (recovered) {
                        return await finalizeClaimedOrder(
                            db,
                            cfg,
                            slug,
                            claimId,
                            claimKey,
                            "creating",
                            recovered,
                            amountPaise,
                            pollAttempts,
                            pollIntervalMs,
                            deps,
                            prefill
                        );
                    }

                    // Razorpay confirmed no new order exists for this receipt: release claim cleanly.
                    await db.payment.deleteMany({ where: { id: claimId, status: "creating" } });
                    return bad(
                        "Payment setup timed out. Please try again in a moment.",
                        503,
                        { code: "ORDER_TIMEOUT" },
                        { "Retry-After": "2" }
                    );
                }

                // Both order creation and receipt lookup failed/timed out: mark claim "uncertain"
                // conditional on original claimId + "creating" so retries must reconcile first.
                const markedUncertain = await db.payment.updateMany({
                    where: { id: claimId, status: "creating" },
                    data: { status: "uncertain" },
                });
                if (markedUncertain.count === 0) {
                    const outcome = await resolveContendedOrLostClaim(
                        db,
                        cfg,
                        slug,
                        claimKey,
                        amountPaise,
                        currency,
                        pollAttempts,
                        pollIntervalMs,
                        { checkImmediately: true, allowRetryOnRelease: false }
                    );
                    if ("response" in outcome) return outcome.response;
                }
                return bad(
                    "Payment setup could not be confirmed with Razorpay. Please try again in a moment.",
                    503,
                    { code: "ORDER_UNCONFIRMED" },
                    { "Retry-After": "2" }
                );
            }

            return await finalizeClaimedOrder(
                db,
                cfg,
                slug,
                claimId,
                claimKey,
                "creating",
                order,
                amountPaise,
                pollAttempts,
                pollIntervalMs,
                deps,
                prefill
            );
        } catch (err) {
            await db.payment
                .deleteMany({ where: { id: claimId, status: "creating" } })
                .catch(() => undefined);
            throw err;
        }
    } catch (e) {
        console.error("POST /api/payments/order failed", e);
        return bad("Something went wrong", 500);
    }
}

export async function handleVerifyPayment(request: Request, deps?: PaymentRouteDeps) {
    try {
        const limiter = deps?.rateLimiter ?? defaultRateLimiter;
        const ip = extractClientIp(request);
        const ipLimit = await limiter.consume(RATE_LIMITS.paymentsVerifyIp, ip);
        if (!ipLimit.allowed) return rateLimitExceededResponse(ipLimit);

        const cfg = (deps?.getRazorpayConfig ?? getRazorpayConfig)();
        if (!cfg) return bad("Payments are not configured", 503);

        let body: Record<string, unknown>;
        try {
            body = (await request.json()) as Record<string, unknown>;
        } catch {
            return bad("Invalid JSON");
        }
        const str = (v: unknown) => (typeof v === "string" && v.length <= 200 ? v : "");
        const slug = str(body.slug);
        const orderId = str(body.razorpay_order_id);
        const paymentId = str(body.razorpay_payment_id);
        const signature = str(body.razorpay_signature);
        if (!slug || !orderId || !paymentId || !signature) return bad("Invalid request");

        if (!verifyPaymentSignature(orderId, paymentId, signature, cfg.keySecret)) {
            return bad("Payment could not be verified", 400);
        }
        const orderLimit = await limiter.consume(RATE_LIMITS.paymentsVerifyOrder, orderId);
        if (!orderLimit.allowed) return rateLimitExceededResponse(orderLimit);

        const result = await markOrderPaid(orderId, paymentId, slug, deps);
        if (result === "unknown_order") return bad("Unknown payment", 404);
        if (result === "bad_plan") return bad("Unknown plan", 500);

        return NextResponse.json({ live: true, slug, url: `/p/${slug}` });
    } catch (e) {
        console.error("POST /api/payments/verify failed", e);
        return bad("Something went wrong", 500);
    }
}

export async function handlePaymentWebhook(request: Request, deps?: PaymentRouteDeps) {
    const secret = deps?.getWebhookSecret
        ? deps.getWebhookSecret()
        : process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!secret) return NextResponse.json({ error: "Webhook is not configured" }, { status: 503 });

    const raw = await request.text();
    const signature = request.headers.get("x-razorpay-signature") ?? "";
    if (!signature || !verifyWebhookSignature(raw, signature, secret)) {
        return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }

    let body: WebhookBody;
    try {
        body = JSON.parse(raw) as WebhookBody;
    } catch {
        return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }

    const payment = body.payload?.payment?.entity;
    const orderId = payment?.order_id ?? body.payload?.order?.entity?.id;
    const paymentId = payment?.id;

    try {
        if (body.event === "payment.failed") {
            if (orderId) {
                await markOrderFailed(orderId, deps);
            }
            return NextResponse.json({ ok: true });
        }

        // Anything other than a completed payment is acknowledged and ignored
        if (body.event !== "order.paid" && body.event !== "payment.captured") {
            return NextResponse.json({ ok: true });
        }

        if (!orderId || !paymentId) {
            console.error("Razorpay webhook without order or payment id", body.event);
            return NextResponse.json({ ok: true }); // retrying cannot fix a payload like this
        }
        if (payment?.status && payment.status !== "captured") {
            return NextResponse.json({ ok: true });
        }

        const result = await markOrderPaid(orderId, paymentId, undefined, deps);
        if (result === "unknown_order") {
            console.error("Razorpay webhook for an order we do not know", orderId);
        }
        return NextResponse.json({ ok: true });
    } catch (e) {
        console.error("POST /api/payments/webhook failed", e);
        return NextResponse.json({ error: "Something went wrong" }, { status: 500 }); // Razorpay retries
    }
}

export async function handlePaymentStatus(request: Request, deps?: PaymentRouteDeps) {
    try {
        const limiter = deps?.rateLimiter ?? defaultRateLimiter;
        const ip = extractClientIp(request);
        const ipLimit = await limiter.consume(RATE_LIMITS.paymentsStatusIp, ip);
        if (!ipLimit.allowed) return rateLimitExceededResponse(ipLimit);

        let body: Record<string, unknown>;
        try {
            body = (await request.json()) as Record<string, unknown>;
        } catch {
            return bad("Invalid JSON");
        }
        const slug = typeof body.slug === "string" ? body.slug : "";
        if (!slug || slug.length > 40) return bad("Invalid request");

        const db = deps?.db ?? defaultDb();
        const gift = await db.gift.findUnique({
            where: { slug },
            select: { id: true, slug: true, editTokenHash: true },
        });
        if (!gift || !editTokenMatches(gift.editTokenHash, body.editToken)) {
            return bad("Not allowed", 403);
        }
        const giftLimit = await limiter.consume(
            RATE_LIMITS.paymentsStatusGift,
            giftAuthIdentity(gift.id, gift.editTokenHash)
        );
        if (!giftLimit.allowed) return rateLimitExceededResponse(giftLimit);

        const cfg = (deps?.getRazorpayConfig ?? getRazorpayConfig)();
        const result = await reconcileGiftPayment(gift.slug, {
            razorpayConfig: cfg,
            deps,
        });

        if (!result.found) return bad("Not allowed", 403);
        if (result.live) {
            return NextResponse.json({
                live: true,
                status: "paid",
                slug: result.slug,
                url: result.url,
            });
        }
        return NextResponse.json({
            live: false,
            status: result.status,
            slug: result.slug,
        });
    } catch (e) {
        console.error("POST /api/payments/status failed", e);
        return bad("Something went wrong", 500);
    }
}
