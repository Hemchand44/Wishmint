import { handleCreateLetter } from "@/lib/letterRoute";

export const maxDuration = 30;

export async function POST(request: Request) {
    return handleCreateLetter(request);
}
