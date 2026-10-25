// Mock gift lookup for /p/[slug]. Replaced by a database query in Phase 3b.

import { giftAarav, type MockGift } from "./gift-aarav";
import { giftMaa } from "./gift-maa";

const GIFTS: Record<string, MockGift> = {
    aarav: giftAarav,
    maa: giftMaa,
};

export const MOCK_SLUGS = Object.keys(GIFTS);

export function getGiftBySlug(slug: string): MockGift | null {
    return GIFTS[slug] ?? null;
}

/**
 * Name that is safe to show in link previews (OG image, page title).
 * Returns null when the name is not Latin script, because the preview
 * image has no Devanagari font yet. Callers then use the generic wording.
 */
export function getPublicPreviewName(gift: MockGift): string | null {
    const first = gift.recipientName.trim().split(/\s+/)[0] ?? "";
    return /^[\p{Script=Latin}'’.-]+$/u.test(first) ? first : null;
}