import { createHmac, timingSafeEqual } from "node:crypto";

export function getRazorpayConfig() {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    return keyId && keySecret ? { keyId, keySecret } : null;
}

type Config = NonNullable<ReturnType<typeof getRazorpayConfig>>;

/** Creates an order on Razorpay. The amount always comes from our pricing config, never from the browser. */
export async function createRazorpayOrder(
    cfg: Config,
    input: { amountPaise: number; receipt: string; notes: Record<string, string> }
): Promise<{ id: string; amount: number; currency: string }> {
    const auth = Buffer.from(`${cfg.keyId}:${cfg.keySecret}`).toString("base64");
    const res = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Basic ${auth}` },
        body: JSON.stringify({
            amount: input.amountPaise,
            currency: "INR",
            receipt: input.receipt,
            notes: input.notes,
        }),
        cache: "no-store",
    });
    if (!res.ok) throw new Error(`Razorpay order failed with status ${res.status}`);
    const data = (await res.json()) as { id?: unknown; amount?: unknown; currency?: unknown };
    if (typeof data.id !== "string") throw new Error("Razorpay order had no id");
    return {
        id: data.id,
        amount: typeof data.amount === "number" ? data.amount : input.amountPaise,
        currency: typeof data.currency === "string" ? data.currency : "INR",
    };
}

/** HMAC-SHA256 of "order_id|payment_id" with the key secret, compared in constant time. */
export function verifyPaymentSignature(
    orderId: string,
    paymentId: string,
    signature: string,
    keySecret: string
): boolean {
    const expected = createHmac("sha256", keySecret).update(`${orderId}|${paymentId}`).digest("hex");
    const a = Buffer.from(expected);
    const b = Buffer.from(signature);
    return a.length === b.length && timingSafeEqual(a, b);
}


/** Webhook signature: HMAC-SHA256 of the RAW request body, keyed with the webhook secret (not the API key secret). */
export function verifyWebhookSignature(rawBody: string, signature: string, webhookSecret: string): boolean {
    const expected = createHmac("sha256", webhookSecret).update(rawBody).digest("hex");
    const a = Buffer.from(expected);
    const b = Buffer.from(signature);
    return a.length === b.length && timingSafeEqual(a, b);
}