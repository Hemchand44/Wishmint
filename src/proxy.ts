import { NextResponse, type NextRequest } from "next/server";
import { isGiftAccessibleBySlug } from "@/lib/gifts";

const GIFT_PAGE_PATTERN = /^\/p\/([^/]+)\/?$/;

/** Return an actual HTTP 404 before streaming for unknown or expired gift slugs. */
export async function proxy(request: NextRequest) {
    const match = request.nextUrl.pathname.match(GIFT_PAGE_PATTERN);
    if (!match) return NextResponse.next();

    let slug: string;
    try {
        slug = decodeURIComponent(match[1]);
    } catch {
        return NextResponse.rewrite(new URL("/_not-found", request.url));
    }

    const exists = await isGiftAccessibleBySlug(slug);
    if (!exists) {
        return NextResponse.rewrite(new URL("/_not-found", request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: ["/p/:slug"],
};
