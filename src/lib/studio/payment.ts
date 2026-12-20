// Browser side of the payment: open Razorpay Checkout, verify on server, and recover via status reconciliation.

export type PayOutcome =
    | { status: "paid"; url?: string }
    | { status: "cancelled" }
    | { status: "unconfirmed"; message?: string }
    | { status: "error"; message?: string };

export type PayPhase = "opening" | "confirming" | "checking";

export interface PaymentStatusResult {
    live: boolean;
    status: "paid" | "unpaid" | "failed" | "unconfirmed" | "invalid" | "error";
    url?: string;
}

interface RazorpaySuccess {
    razorpay_payment_id: string;
    razorpay_order_id: string;
    razorpay_signature: string;
}

export interface RazorpayPrefill {
    contact?: string;
    email?: string;
}

interface RazorpayOptions {
    key: string;
    amount: number;
    currency: string;
    order_id: string;
    name: string;
    description: string;
    prefill?: RazorpayPrefill;
    theme?: { color: string };
    handler: (response: RazorpaySuccess) => void;
    modal?: { ondismiss?: () => void };
}

declare global {
    interface Window {
        Razorpay?: new (options: RazorpayOptions) => { open(): void };
    }
}

const CHECKOUT_SRC = "https://checkout.razorpay.com/v1/checkout.js";
const SCRIPT_TIMEOUT_MS = 15_000;

function loadCheckoutScript(): Promise<boolean> {
    if (typeof window === "undefined") return Promise.resolve(false);
    if (window.Razorpay) return Promise.resolve(true);

    return new Promise((resolve) => {
        const existing = document.querySelector<HTMLScriptElement>(`script[src="${CHECKOUT_SRC}"]`);
        if (existing?.dataset.rzpState === "error") {
            existing.remove();
        }
        const activeExisting = document.querySelector<HTMLScriptElement>(`script[src="${CHECKOUT_SRC}"]`);
        const script = activeExisting ?? document.createElement("script");
        let settled = false;
        const finish = (ok: boolean) => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            resolve(ok);
        };
        const timer = setTimeout(() => {
            script.dataset.rzpState = "error";
            finish(false);
        }, SCRIPT_TIMEOUT_MS);

        script.addEventListener("load", () => {
            script.dataset.rzpState = window.Razorpay ? "loaded" : "error";
            finish(Boolean(window.Razorpay));
        });
        script.addEventListener("error", () => {
            script.dataset.rzpState = "error";
            finish(false);
        });

        if (!activeExisting) {
            script.dataset.rzpState = "loading";
            script.src = CHECKOUT_SRC;
            script.async = true;
            document.body.appendChild(script);
        }
    });
}

function wait(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function checkPaymentStatus(
    slug: string,
    editToken: string,
    fetchFn: typeof fetch = fetch
): Promise<PaymentStatusResult> {
    try {
        const res = await fetchFn("/api/payments/status", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ slug, editToken }),
        });
        if (res.status === 403 || res.status === 404) {
            return { live: false, status: "invalid" };
        }
        if (!res.ok) return { live: false, status: "error" };
        const data = (await res.json()) as {
            live?: boolean;
            status?: PaymentStatusResult["status"];
            url?: string;
        };
        if (data.live) {
            return { live: true, status: "paid", url: data.url };
        }
        return {
            live: false,
            status: data.status ?? "unconfirmed",
        };
    } catch {
        return { live: false, status: "error" };
    }
}

export async function recoverPaymentStatus(
    slug: string,
    editToken: string,
    opts?: { attempts?: number; delayMs?: number; fetchFn?: typeof fetch }
): Promise<PaymentStatusResult> {
    const attempts = opts?.attempts ?? 2;
    const delayMs = opts?.delayMs ?? 1500;
    const fetchFn = opts?.fetchFn ?? fetch;

    let last: PaymentStatusResult = { live: false, status: "unconfirmed" };
    for (let i = 0; i < attempts; i++) {
        last = await checkPaymentStatus(slug, editToken, fetchFn);
        if (last.live || last.status === "failed" || last.status === "invalid") return last;
        if (i + 1 < attempts && delayMs > 0) {
            await wait(delayMs);
        }
    }
    return last;
}

export interface PayForGiftOptions {
    onPhase?: (phase: PayPhase) => void;
    fetchFn?: typeof fetch;
    loadScriptFn?: () => Promise<boolean>;
    recoverDelayMs?: number;
    prefill?: RazorpayPrefill;
}

function cleanPrefill(prefill?: RazorpayPrefill): RazorpayPrefill | undefined {
    const contact = prefill?.contact?.trim();
    const email = prefill?.email?.trim();
    if (!contact && !email) return undefined;
    return {
        ...(contact ? { contact } : {}),
        ...(email ? { email } : {}),
    };
}

export async function payForGift(
    slug: string,
    editToken: string,
    options?: PayForGiftOptions
): Promise<PayOutcome> {
    const fetchFn = options?.fetchFn ?? fetch;
    const loadScript = options?.loadScriptFn ?? loadCheckoutScript;

    try {
        options?.onPhase?.("opening");
        if (!(await loadScript()) || !window.Razorpay) {
            return { status: "error" };
        }

        let orderRes = await fetchFn("/api/payments/order", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ slug, editToken }),
        });

        if (orderRes.status === 503) {
            const retryErr = (await orderRes
                .clone()
                .json()
                .catch(() => null)) as { code?: string } | null;
            if (retryErr?.code === "ORDER_IN_PROGRESS") {
                options?.onPhase?.("checking");
                await wait(options?.recoverDelayMs ?? 1000);
                orderRes = await fetchFn("/api/payments/order", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ slug, editToken }),
                });
            }
        }

        if (orderRes.status === 409) {
            options?.onPhase?.("checking");
            const reconciled = await checkPaymentStatus(slug, editToken, fetchFn);
            if (reconciled.live) {
                return { status: "paid", url: reconciled.url };
            }
            return { status: "unconfirmed" };
        }

        if (!orderRes.ok) {
            const errData = (await orderRes.json().catch(() => null)) as {
                code?: string;
                error?: string;
            } | null;
            if (orderRes.status === 503 && errData?.code === "PAYMENT_UNCONFIRMED") {
                options?.onPhase?.("checking");
                const recovered = await recoverPaymentStatus(slug, editToken, {
                    fetchFn,
                    delayMs: options?.recoverDelayMs,
                });
                if (recovered.live) return { status: "paid", url: recovered.url };
                return { status: "unconfirmed", message: errData.error };
            }
            if (orderRes.status === 503 && errData?.code === "ORDER_UNCONFIRMED") {
                options?.onPhase?.("checking");
                const reconciled = await checkPaymentStatus(slug, editToken, fetchFn);
                if (reconciled.live) return { status: "paid", url: reconciled.url };
                return { status: "unconfirmed", message: errData.error };
            }
            return { status: "error", message: errData?.error };
        }

        const order = (await orderRes.json()) as {
            keyId: string;
            orderId: string;
            amount: number;
            currency: string;
            description: string;
            prefill?: RazorpayPrefill;
        };

        const mergedPrefill = cleanPrefill({
            ...options?.prefill,
            ...order.prefill,
        });

        const Razorpay = window.Razorpay;
        return await new Promise<PayOutcome>((resolve) => {
            let confirming = false;
            const checkout = new Razorpay({
                key: order.keyId,
                amount: order.amount,
                currency: order.currency,
                order_id: order.orderId,
                name: "WishMint",
                description: order.description,
                ...(mergedPrefill ? { prefill: mergedPrefill } : {}),
                // Razorpay cannot read CSS variables, so this is the Rose Gold accent as a literal colour
                theme: { color: "#A85A64" },
                handler: async (response) => {
                    confirming = true; // the modal closes by itself after success, so ignore that close
                    options?.onPhase?.("confirming");
                    try {
                        const res = await fetchFn("/api/payments/verify", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ slug, ...response }),
                        });
                        if (res.ok) {
                            const verified = (await res.json().catch(() => null)) as {
                                url?: string;
                            } | null;
                            resolve({ status: "paid", url: verified?.url });
                            return;
                        }
                    } catch {
                        // Fall through to status reconciliation when /verify fails or times out
                    }

                    options?.onPhase?.("checking");
                    const recovered = await recoverPaymentStatus(slug, editToken, {
                        fetchFn,
                        delayMs: options?.recoverDelayMs,
                    });
                    if (recovered.live) {
                        resolve({ status: "paid", url: recovered.url });
                        return;
                    }
                    if (recovered.status === "failed" || recovered.status === "unpaid") {
                        resolve({ status: "error" });
                        return;
                    }
                    resolve({ status: "unconfirmed" });
                },
                modal: {
                    ondismiss: () => {
                        if (!confirming) resolve({ status: "cancelled" });
                    },
                },
            });
            checkout.open();
        });
    } catch {
        return { status: "error" };
    }
}
