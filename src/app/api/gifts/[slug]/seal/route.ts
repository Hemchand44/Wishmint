import { handleSealFreeGift } from "@/lib/giftRoutes";

// Seals a free-occasion film (Valentine) without payment.
// Paid occasions are refused inside the handler.
export async function POST(
    request: Request,
    { params }: { params: Promise<{ slug: string }> }
) {
    const { slug } = await params;
    return handleSealFreeGift(request, slug);
}
