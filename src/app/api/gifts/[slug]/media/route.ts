import { handleSaveGiftMedia } from "@/lib/giftRoutes";

/** Saves what the browser uploaded. Only verified files under this gift's own folder are accepted. */
export async function POST(
    request: Request,
    { params }: { params: Promise<{ slug: string }> }
) {
    const { slug } = await params;
    return handleSaveGiftMedia(request, slug);
}
