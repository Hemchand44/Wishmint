import { NextResponse } from "next/server";
import { getRazorpayConfig, verifyPaymentSignature } from "@/lib/razorpay";
import { markOrderPaid } from "@/lib/payments";

function bad(error: string, status = 400) {
    return NextResponse.json({ error }, { status });
}

/** The browser calls this right after Checkout succeeds. The webhook is the safety net behind it. */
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

        if (!verifyPaymentSignature(orderId, paymentId, signature, cfg.keySecret)) {
            return bad("Payment could not be verified", 400);
        }

        const result = await markOrderPaid(orderId, paymentId, slug);
        if (result === "unknown_order") return bad("Unknown payment", 404);
        if (result === "bad_plan") return bad("Unknown plan", 500);

        return NextResponse.json({ live: true });
    } catch (e) {
        console.error("POST /api/payments/verify failed", e);
        return bad("Something went wrong", 500);
    }
}