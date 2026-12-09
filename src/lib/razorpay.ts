import { createHmac, timingSafeEqual } from "node:crypto";

export const RAZORPAY_CREATE_ORDER_TIMEOUT_MS = 15_000;
export const RAZORPAY_FETCH_PAYMENTS_TIMEOUT_MS = 10_000;

export class RazorpayTimeoutError extends Error {
    constructor(message = "Razorpay request timed out") {
        super(message);
        this.name = "RazorpayTimeoutError";
    }
}

export class RazorpayNetworkError extends Error {
    constructor(message = "Razorpay network request failed") {
        super(message);
        this.name = "RazorpayNetworkError";
    }
}

export function isRazorpayTimeoutError(err: unknown): boolean {
    if (err instanceof RazorpayTimeoutError) return true;
    return (
        typeof err === "object" &&
        err !== null &&
        ((err as { name?: unknown }).name === "TimeoutError" ||
            (err as { name?: unknown }).name === "AbortError")
    );
}

export function isAmbiguousRazorpayError(err: unknown): boolean {
    return isRazorpayTimeoutError(err) || err instanceof RazorpayNetworkError;
}

export function getRazorpayConfig() {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    return keyId && keySecret ? { keyId, keySecret } : null;
}

export type RazorpayConfig = NonNullable<ReturnType<typeof getRazorpayConfig>>;

export interface RazorpayOrderPayment {
    id: string;
    order_id: string;
    status: string;
    captured?: boolean;
}

export interface RazorpayOrderSummary {
    id: string;
    amount: number;
    currency: string;
    receipt?: string;
    status?: string;
    notes?: Record<string, string>;
}

/** Creates an order on Razorpay. The amount always comes from our pricing config, never from the browser. */
export async function createRazorpayOrder(
    cfg: RazorpayConfig,
    input: { amountPaise: number; receipt: string; notes: Record<string, string> }
): Promise<{ id: string; amount: number; currency: string }> {
    const auth = Buffer.from(`${cfg.keyId}:${cfg.keySecret}`).toString("base64");
    let res: Response;
    try {
        res = await fetch("https://api.razorpay.com/v1/orders", {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Basic ${auth}` },
            body: JSON.stringify({
                amount: input.amountPaise,
                currency: "INR",
                receipt: input.receipt,
                notes: input.notes,
            }),
            cache: "no-store",
            signal: AbortSignal.timeout(RAZORPAY_CREATE_ORDER_TIMEOUT_MS),
        });
    } catch (err) {
        if (isRazorpayTimeoutError(err)) {
            throw new RazorpayTimeoutError("Razorpay order creation timed out");
        }
        throw new RazorpayNetworkError("Razorpay order request failed");
    }

    if (!res.ok) throw new Error(`Razorpay order failed with status ${res.status}`);
    const data = (await res.json()) as { id?: unknown; amount?: unknown; currency?: unknown };
    if (typeof data.id !== "string") throw new Error("Razorpay order had no id");
    return {
        id: data.id,
        amount: typeof data.amount === "number" ? data.amount : input.amountPaise,
        currency: typeof data.currency === "string" ? data.currency : "INR",
    };
}

/** Lists Razorpay orders matching a receipt so timed-out creates can be safely reconciled. */
export async function fetchRazorpayOrdersByReceipt(
    cfg: RazorpayConfig,
    receipt: string
): Promise<RazorpayOrderSummary[]> {
    const auth = Buffer.from(`${cfg.keyId}:${cfg.keySecret}`).toString("base64");
    let res: Response;
    try {
        res = await fetch(
            `https://api.razorpay.com/v1/orders?receipt=${encodeURIComponent(receipt)}`,
            {
                method: "GET",
                headers: { Authorization: `Basic ${auth}` },
                cache: "no-store",
                signal: AbortSignal.timeout(RAZORPAY_FETCH_PAYMENTS_TIMEOUT_MS),
            }
        );
    } catch (err) {
        if (isRazorpayTimeoutError(err)) {
            throw new RazorpayTimeoutError("Razorpay order lookup timed out");
        }
        throw new RazorpayNetworkError("Razorpay order lookup failed");
    }

    if (!res.ok) throw new Error(`Razorpay order lookup failed with status ${res.status}`);
    const data = (await res.json()) as { items?: unknown };
    if (!Array.isArray(data.items)) return [];
    return data.items.filter(
        (item): item is RazorpayOrderSummary =>
            typeof item === "object" &&
            item !== null &&
            typeof (item as { id?: unknown }).id === "string" &&
            typeof (item as { amount?: unknown }).amount === "number" &&
            typeof (item as { currency?: unknown }).currency === "string"
    );
}

/** Fetches payments recorded on Razorpay for a given order ID for server-side reconciliation. */
export async function fetchRazorpayOrderPayments(
    cfg: RazorpayConfig,
    orderId: string
): Promise<RazorpayOrderPayment[]> {
    const auth = Buffer.from(`${cfg.keyId}:${cfg.keySecret}`).toString("base64");
    let res: Response;
    try {
        res = await fetch(
            `https://api.razorpay.com/v1/orders/${encodeURIComponent(orderId)}/payments`,
            {
                method: "GET",
                headers: { Authorization: `Basic ${auth}` },
                cache: "no-store",
                signal: AbortSignal.timeout(RAZORPAY_FETCH_PAYMENTS_TIMEOUT_MS),
            }
        );
    } catch (err) {
        if (isRazorpayTimeoutError(err)) {
            throw new RazorpayTimeoutError("Razorpay order payments lookup timed out");
        }
        throw new RazorpayNetworkError("Razorpay order payments request failed");
    }

    if (!res.ok) throw new Error(`Razorpay order payments failed with status ${res.status}`);
    const data = (await res.json()) as { items?: unknown };
    if (!Array.isArray(data.items)) return [];
    return data.items.filter(
        (item): item is RazorpayOrderPayment =>
            typeof item === "object" &&
            item !== null &&
            typeof (item as { id?: unknown }).id === "string" &&
            typeof (item as { order_id?: unknown }).order_id === "string" &&
            typeof (item as { status?: unknown }).status === "string"
    );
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
