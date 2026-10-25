// Browser side of the payment: open Razorpay Checkout, then let our server verify.

export type PayOutcome = "paid" | "cancelled" | "error";

interface RazorpaySuccess {
    razorpay_payment_id: string;
    razorpay_order_id: string;
    razorpay_signature: string;
}

interface RazorpayOptions {
    key: string;
    amount: number;
    currency: string;
    order_id: string;
    name: string;
    description: string;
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

function loadCheckoutScript(): Promise<boolean> {
    if (typeof window === "undefined") return Promise.resolve(false);
    if (window.Razorpay) return Promise.resolve(true);
    return new Promise((resolve) => {
        const existing = document.querySelector<HTMLScriptElement>(`script[src="${CHECKOUT_SRC}"]`);
        const script = existing ?? document.createElement("script");
        script.addEventListener("load", () => resolve(Boolean(window.Razorpay)));
        script.addEventListener("error", () => resolve(false));
        if (!existing) {
            script.src = CHECKOUT_SRC;
            script.async = true;
            document.body.appendChild(script);
        }
    });
}

export async function payForGift(slug: string, editToken: string): Promise<PayOutcome> {
    try {
        if (!(await loadCheckoutScript()) || !window.Razorpay) return "error";

        const orderRes = await fetch("/api/payments/order", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ slug, editToken }),
        });
        if (!orderRes.ok) return "error";
        const order = (await orderRes.json()) as {
            keyId: string;
            orderId: string;
            amount: number;
            currency: string;
            description: string;
        };

        const Razorpay = window.Razorpay;
        return await new Promise<PayOutcome>((resolve) => {
            let confirming = false;
            const checkout = new Razorpay({
                key: order.keyId,
                amount: order.amount,
                currency: order.currency,
                order_id: order.orderId,
                name: "Birthday Film",
                description: order.description,
                // Razorpay cannot read CSS variables, so this is the Rose Gold accent as a literal colour
                theme: { color: "#B76E79" },
                handler: async (response) => {
                    confirming = true; // the modal closes by itself after success, so ignore that close
                    try {
                        const res = await fetch("/api/payments/verify", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ slug, ...response }),
                        });
                        resolve(res.ok ? "paid" : "error");
                    } catch {
                        resolve("error");
                    }
                },
                modal: {
                    ondismiss: () => {
                        if (!confirming) resolve("cancelled");
                    },
                },
            });
            checkout.open();
        });
    } catch {
        return "error";
    }
}