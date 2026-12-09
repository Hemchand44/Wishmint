import { handlePaymentStatus } from "@/lib/paymentRoutes";

/** Authenticated reconciliation endpoint used when /verify fails or /order returns 409. */
export async function POST(request: Request) {
    return handlePaymentStatus(request);
}
