import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { TIERS, type TierId } from "@/lib/config/pricing";
import { editTokenMatches } from "@/lib/cloudinary";
import { getRazorpayConfig, createRazorpayOrder } from "@/lib/razorpay";

function bad(error: string, status = 400) {
    return NextResponse.json({ error }, { status });
}

// TODO before launch: rate limit this route.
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
        const slug = typeof body.slug === "string" ? body.slug : "";
        if (!slug || slug.length > 40) return bad("Invalid request");

        const gift = await prisma.gift.findUnique({
            where: { slug },
            select: { id: true, editTokenHash: true, tier: true, status: true },
        });
        if (!gift || !editTokenMatches(gift.editTokenHash, body.editToken)) {
            return bad("Not allowed", 403);
        }
        if (gift.status === "sealed") return bad("This gift is already paid for", 409);
        if (!Object.prototype.hasOwnProperty.call(TIERS, gift.tier)) return bad("Unknown plan", 500);
        const tier = TIERS[gift.tier as TierId];

        const amountPaise = tier.price * 100; // Razorpay amounts are in paise
        const order = await createRazorpayOrder(cfg, {
            amountPaise,
            receipt: `bf_${slug}`,
            notes: { giftId: gift.id, slug, tier: tier.id },
        });

        await prisma.payment.create({
            data: {
                giftId: gift.id,
                razorpayOrderId: order.id,
                amount: order.amount,
                currency: order.currency,
                status: "created",
            },
        });

        return NextResponse.json({
            keyId: cfg.keyId, // the Key ID is public by design; the secret never leaves the server
            orderId: order.id,
            amount: order.amount,
            currency: order.currency,
            description: "WishMint birthday film (launch offer)",
        });
    } catch (e) {
        console.error("POST /api/payments/order failed", e);
        return bad("Something went wrong", 500);
    }
}