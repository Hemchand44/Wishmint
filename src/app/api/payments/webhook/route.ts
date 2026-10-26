import { NextResponse } from "next/server";
import { verifyWebhookSignature } from "@/lib/razorpay";
import { markOrderPaid } from "@/lib/payments";

interface WebhookBody {
    event?: string;
    payload?: {
        payment?: { entity?: { id?: string; order_id?: string; status?: string } };
        order?: { entity?: { id?: string } };
    };
}

/**
 * Razorpay calls this server to server. It makes sure a gift goes live even when the buyer
 * closes the tab right after paying. Always read the RAW body: parsing it first breaks the signature.
 */
export async function POST(request: Request) {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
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

    // Anything other than a completed payment is acknowledged and ignored
    if (body.event !== "order.paid" && body.event !== "payment.captured") {
        return NextResponse.json({ ok: true });
    }

    const payment = body.payload?.payment?.entity;
    const orderId = payment?.order_id ?? body.payload?.order?.entity?.id;
    const paymentId = payment?.id;
    if (!orderId || !paymentId) {
        console.error("Razorpay webhook without order or payment id", body.event);
        return NextResponse.json({ ok: true }); // retrying cannot fix a payload like this
    }
    if (payment?.status && payment.status !== "captured") {
        return NextResponse.json({ ok: true });
    }

    try {
        const result = await markOrderPaid(orderId, paymentId);
        if (result === "unknown_order") {
            console.error("Razorpay webhook for an order we do not know", orderId);
        }
        return NextResponse.json({ ok: true });
    } catch (e) {
        console.error("POST /api/payments/webhook failed", e);
        return NextResponse.json({ error: "Something went wrong" }, { status: 500 }); // Razorpay retries
    }
}