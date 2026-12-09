import { handleUpdateGift } from "@/lib/giftRoutes";

export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ slug: string }> }
) {
    const { slug } = await params;
    return handleUpdateGift(request, slug);
}
