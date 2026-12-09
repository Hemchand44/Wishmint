import { handlePaymentWebhook } from "@/lib/paymentRoutes";

/**
 * Razorpay calls this server to server. It makes sure a gift goes live even when the buyer
 * closes the tab right after paying. Always read the RAW body: parsing it first breaks the signature.
 */
export async function POST(request: Request) {
    return handlePaymentWebhook(request);
}
