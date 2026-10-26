import { prisma } from "@/lib/prisma";
import { TIERS, type TierId } from "@/lib/config/pricing";

export type MarkPaidResult = "paid" | "already" | "unknown_order" | "bad_plan";

/**
 * The one place where a paid order makes a gift live. Safe to call more than once for the same
 * order (the browser check and the webhook both call it).
 */
export async function markOrderPaid(
    orderId: string,
    paymentId: string,
    expectedSlug?: string
): Promise<MarkPaidResult> {
    const payment = await prisma.payment.findUnique({
        where: { razorpayOrderId: orderId },
        include: { gift: { select: { id: true, slug: true, tier: true } } },
    });
    if (!payment) return "unknown_order";
    if (expectedSlug && payment.gift.slug !== expectedSlug) return "unknown_order";
    if (payment.status === "paid") return "already";

    if (!Object.prototype.hasOwnProperty.call(TIERS, payment.gift.tier)) return "bad_plan";
    const tier = TIERS[payment.gift.tier as TierId];

    const now = new Date();
    const expiresAt = tier.linkDays ? new Date(now.getTime() + tier.linkDays * 86_400_000) : null;

    await prisma.$transaction([
        prisma.payment.update({
            where: { id: payment.id },
            data: { razorpayPaymentId: paymentId, status: "paid", paidAt: now },
        }),
        prisma.gift.update({
            where: { id: payment.gift.id },
            data: { status: "sealed", sealedAt: now, expiresAt },
        }),
    ]);
    return "paid";
}