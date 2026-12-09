import { handleCreateGift } from "@/lib/giftRoutes";

export async function POST(request: Request) {
    return handleCreateGift(request);
}
