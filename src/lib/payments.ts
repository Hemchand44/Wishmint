import { prisma } from "@/lib/prisma";
import { TIERS, type TierId } from "@/lib/config/pricing";
import {
    fetchRazorpayOrderPayments,
    type RazorpayConfig,
    type RazorpayOrderPayment,
} from "@/lib/razorpay";

export const ORDER_CLAIM_PREFIX = "creating:";
export const ORDER_CLAIM_TTL_MS = 45_000;

export function buildOrderClaimId(giftId: string, amountPaise: number, currency: string): string {
    return `${ORDER_CLAIM_PREFIX}${giftId}:${amountPaise}:${currency}`;
}

export function isOrderClaimId(razorpayOrderId: string): boolean {
    return razorpayOrderId.startsWith(ORDER_CLAIM_PREFIX);
}

export type MarkPaidResult = "paid" | "already" | "unknown_order" | "bad_plan";

export interface PaymentGiftSummary {
    id: string;
    slug: string;
    tier: string;
    status: string;
    sealedAt: Date | null;
}

export interface PaymentRecordSummary {
    id: string;
    razorpayOrderId: string;
    razorpayPaymentId: string | null;
    status: string;
    paidAt: Date | null;
    gift: PaymentGiftSummary;
}

export interface GiftWithPaymentsSummary {
    id: string;
    slug: string;
    editTokenHash: string;
    tier: string;
    status: string;
    creatorPhone?: string | null;
    creatorEmail?: string | null;
    occasion?: string | null;
    photos?: Array<{
        id: string;
        publicId: string | null;
        externalUrl: string | null;
    }>;
    payments: Array<{
        id: string;
        razorpayOrderId: string;
        razorpayPaymentId: string | null;
        amount?: number;
        currency?: string;
        status: string;
        paidAt: Date | null;
    }>;
}

export interface PaymentDbTx {
    payment: {
        findUnique: (args: {
            where: { razorpayOrderId: string };
            include?: unknown;
            select?: unknown;
        }) => Promise<PaymentRecordSummary | null>;
        updateMany: (args: {
            where: { id?: string; razorpayOrderId?: string; status?: string | { not: string } };
            data: {
                razorpayOrderId?: string;
                razorpayPaymentId?: string;
                status?: string;
                paidAt?: Date;
                amount?: number;
                currency?: string;
            };
        }) => Promise<{ count: number }>;
    };
    gift: {
        updateMany: (args: {
            where: { id: string; status: { not: string } };
            data: { status: string; sealedAt: Date; expiresAt: Date | null };
        }) => Promise<{ count: number }>;
    };
}

export interface PaymentDbClient extends PaymentDbTx {
    gift: PaymentDbTx["gift"] & {
        findUnique: (args: {
            where: { slug: string };
            select?: unknown;
        }) => Promise<GiftWithPaymentsSummary | null>;
    };
    payment: PaymentDbTx["payment"] & {
        create: (args: {
            data: {
                giftId: string;
                razorpayOrderId: string;
                amount: number;
                currency: string;
                status: string;
                createdAt?: Date;
            };
        }) => Promise<{ id: string } | unknown>;
        deleteMany: (args: {
            where: {
                id?: string;
                razorpayOrderId?: string;
                status?: string;
                createdAt?: { lte: Date };
            };
        }) => Promise<{ count: number }>;
    };
    $transaction: <T>(fn: (tx: PaymentDbTx) => Promise<T>) => Promise<T>;
}

export interface PaymentDeps {
    db?: PaymentDbClient;
    fetchOrderPayments?: (cfg: RazorpayConfig, orderId: string) => Promise<RazorpayOrderPayment[]>;
    now?: () => Date;
}

export type ReconcileResult =
    | { found: false }
    | {
        found: true;
        live: true;
        status: "paid";
        slug: string;
        url: string;
        reconciled: boolean;
    }
    | {
        found: true;
        live: false;
        status: "unpaid" | "failed" | "unconfirmed";
        slug: string;
    };

function defaultDb(): PaymentDbClient {
    return prisma as unknown as PaymentDbClient;
}

function isUniqueConstraintError(err: unknown): boolean {
    return typeof err === "object" && err !== null && (err as { code?: unknown }).code === "P2002";
}

function resolveTier(tierId: string) {
    if (!Object.prototype.hasOwnProperty.call(TIERS, tierId)) return null;
    return TIERS[tierId as TierId];
}

function computeExpiry(tierId: string, sealedAt: Date): Date | null {
    const tier = resolveTier(tierId);
    if (!tier || !tier.linkDays) return null;
    return new Date(sealedAt.getTime() + tier.linkDays * 86_400_000);
}

/**
 * The one place where a paid order makes a gift live.
 * Uses a conditional transaction so concurrent verify + webhook calls cannot
 * duplicate work or overwrite original paidAt/sealedAt/expiresAt timestamps.
 */
export async function markOrderPaid(
    orderId: string,
    paymentId: string,
    expectedSlug?: string,
    deps?: PaymentDeps
): Promise<MarkPaidResult> {
    const db = deps?.db ?? defaultDb();
    const now = deps?.now?.() ?? new Date();

    if (isOrderClaimId(orderId)) return "unknown_order";

    try {
        return await db.$transaction(async (tx) => {
            const payment = await tx.payment.findUnique({
                where: { razorpayOrderId: orderId },
                include: {
                    gift: {
                        select: {
                            id: true,
                            slug: true,
                            tier: true,
                            status: true,
                            sealedAt: true,
                        },
                    },
                },
            });

            if (!payment || payment.status === "creating") return "unknown_order";
            if (expectedSlug && payment.gift.slug !== expectedSlug) return "unknown_order";
            if (!resolveTier(payment.gift.tier)) return "bad_plan";

            if (payment.status === "paid") {
                // Defensive recovery: if a payment was marked paid but gift sealing lagged, seal using original paidAt.
                if (payment.gift.status !== "sealed") {
                    const effectivePaidAt = payment.paidAt ?? now;
                    const expiresAt = computeExpiry(payment.gift.tier, effectivePaidAt);
                    await tx.gift.updateMany({
                        where: { id: payment.gift.id, status: { not: "sealed" } },
                        data: { status: "sealed", sealedAt: effectivePaidAt, expiresAt },
                    });
                }
                return "already";
            }

            const updatedPayment = await tx.payment.updateMany({
                where: { id: payment.id, status: { not: "paid" } },
                data: { razorpayPaymentId: paymentId, status: "paid", paidAt: now },
            });

            if (updatedPayment.count === 0) {
                return "already";
            }

            if (payment.gift.status !== "sealed") {
                const expiresAt = computeExpiry(payment.gift.tier, now);
                await tx.gift.updateMany({
                    where: { id: payment.gift.id, status: { not: "sealed" } },
                    data: { status: "sealed", sealedAt: now, expiresAt },
                });
            }

            return "paid";
        });
    } catch (err) {
        if (isUniqueConstraintError(err)) {
            const existing = await db.payment.findUnique({
                where: { razorpayOrderId: orderId },
                select: { status: true, gift: { select: { slug: true } } },
            });
            if (
                existing &&
                existing.status === "paid" &&
                (!expectedSlug || existing.gift.slug === expectedSlug)
            ) {
                return "already";
            }
        }
        throw err;
    }
}

/** Marks a pending ("created") order as failed without ever downgrading a paid payment. */
export async function markOrderFailed(orderId: string, deps?: PaymentDeps): Promise<boolean> {
    const db = deps?.db ?? defaultDb();
    const res = await db.payment.updateMany({
        where: { razorpayOrderId: orderId, status: "created" },
        data: { status: "failed" },
    });
    return res.count > 0;
}

const MAX_ORDERS_TO_RECONCILE = 5;

/**
 * Checks DB status first and falls back to Razorpay's server-side orders API
 * when unpaid orders exist, sealing the gift idempotently if any order was captured.
 */
export async function reconcileGiftPayment(
    slug: string,
    opts?: {
        razorpayConfig?: RazorpayConfig | null;
        deps?: PaymentDeps;
    }
): Promise<ReconcileResult> {
    const deps = opts?.deps;
    const db = deps?.db ?? defaultDb();
    const fetchOrderPayments = deps?.fetchOrderPayments ?? fetchRazorpayOrderPayments;

    const gift = await db.gift.findUnique({
        where: { slug },
        select: {
            id: true,
            slug: true,
            status: true,
            tier: true,
            payments: {
                orderBy: { createdAt: "desc" },
                select: {
                    id: true,
                    razorpayOrderId: true,
                    razorpayPaymentId: true,
                    status: true,
                    paidAt: true,
                },
            },
        },
    });

    if (!gift) return { found: false };

    const url = `/p/${gift.slug}`;

    if (gift.status === "sealed") {
        return { found: true, live: true, status: "paid", slug: gift.slug, url, reconciled: false };
    }

    const paidInDb = gift.payments.find((p) => p.status === "paid");
    if (paidInDb) {
        const res = await markOrderPaid(
            paidInDb.razorpayOrderId,
            paidInDb.razorpayPaymentId ?? paidInDb.razorpayOrderId,
            gift.slug,
            deps
        );
        if (res === "paid" || res === "already") {
            return { found: true, live: true, status: "paid", slug: gift.slug, url, reconciled: true };
        }
        return { found: true, live: false, status: "unconfirmed", slug: gift.slug };
    }

    const attemptablePayments = gift.payments.filter(
        (p) => p.status !== "creating" && !isOrderClaimId(p.razorpayOrderId)
    );

    if (attemptablePayments.length === 0) {
        return { found: true, live: false, status: "unpaid", slug: gift.slug };
    }

    const cfg = opts?.razorpayConfig;
    if (!cfg) {
        return { found: true, live: false, status: "unconfirmed", slug: gift.slug };
    }

    let hadLookupError = false;
    let sawFailedAttempt = attemptablePayments.some((p) => p.status === "failed");

    for (const p of attemptablePayments.slice(0, MAX_ORDERS_TO_RECONCILE)) {
        try {
            const items = await fetchOrderPayments(cfg, p.razorpayOrderId);
            const captured = items.find(
                (item) => item.status === "captured" && item.order_id === p.razorpayOrderId
            );
            if (captured) {
                const res = await markOrderPaid(p.razorpayOrderId, captured.id, gift.slug, deps);
                if (res === "paid" || res === "already") {
                    return {
                        found: true,
                        live: true,
                        status: "paid",
                        slug: gift.slug,
                        url,
                        reconciled: true,
                    };
                }
            }
            if (items.some((item) => item.status === "failed")) {
                sawFailedAttempt = true;
                await markOrderFailed(p.razorpayOrderId, deps);
            }
        } catch {
            hadLookupError = true;
        }
    }

    if (hadLookupError) {
        return { found: true, live: false, status: "unconfirmed", slug: gift.slug };
    }

    return {
        found: true,
        live: false,
        status: sawFailedAttempt ? "failed" : "unpaid",
        slug: gift.slug,
    };
}
