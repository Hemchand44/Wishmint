import { handleSignUpload } from "@/lib/giftRoutes";

export async function POST(request: Request) {
    return handleSignUpload(request);
}
