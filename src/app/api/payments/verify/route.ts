import { handleVerifyPayment } from "@/lib/paymentRoutes";

/** The browser calls this right after Checkout succeeds. The webhook is the safety net behind it. */
export async function POST(request: Request) {
    return handleVerifyPayment(request);
}
