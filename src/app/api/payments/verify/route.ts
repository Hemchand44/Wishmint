import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { TIERS, type TierId } from "@/lib/config/pricing";
import { getRazorpayConfig, verifyPaymentSignature } from "@/lib/razorpay";

function bad(error: string, status = 400) {
    return NextResponse.json({ error }, { status });
}

/** The gift goes live only here, after the payment signature checks out. */
export async function POST(request: Request) {
    try {
        const cfg = getRazorpayConfig();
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

        const payment = await prisma.payment.findUnique({
            where: { razorpayOrderId: orderId },
            include: { gift: { select: { id: true, slug: true, tier: true } } },
        });
        if (!payment || payment.gift.slug !== slug) return bad("Unknown payment", 404);

        // Already confirmed (for example the browser retried): nothing more to do
        if (payment.status === "paid") return NextResponse.json({ live: true });

        if (!verifyPaymentSignature(orderId, paymentId, signature, cfg.keySecret)) {
            return bad("Payment could not be verified", 400);
        }

        if (!Object.prototype.hasOwnProperty.call(TIERS, payment.gift.tier)) {
            return bad("Unknown plan", 500);
        }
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

        return NextResponse.json({ live: true });
    } catch (e) {
        console.error("POST /api/payments/verify failed", e);
        return bad("Something went wrong", 500);
    }
}