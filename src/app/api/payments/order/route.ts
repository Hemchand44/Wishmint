import { handleCreateOrder } from "@/lib/paymentRoutes";

export async function POST(request: Request) {
    return handleCreateOrder(request);
}
