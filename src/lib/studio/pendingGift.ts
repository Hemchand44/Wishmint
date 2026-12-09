// Browser persistence helpers for unpaid pending gifts during payment & recovery.
//
// Security trade-offs of storing editToken in localStorage:
// - Purpose: Keeps payment recovery and draft editing working across tab refreshes
//   and mobile UPI / 3DS app-switch redirects.
// - Trade-off: localStorage is readable by any same-origin script (XSS) or another
//   user on the same browser profile until cleared.
// - Mitigations:
//   1. The server stores only SHA-256(editToken) and strictly scopes it to a single draft.
//   2. Once a gift is sealed/paid, all edit/upload/order endpoints reject mutations with 409.
//   3. Pending credentials are validated (format + 24h TTL), purged when expired/invalid,
//      cleared immediately once payment confirms live: true, and never logged or placed in URLs.

export const PENDING_GIFT_KEY = "bf_pending_gift_v1";
export const PENDING_GIFT_TTL_MS = 24 * 60 * 60 * 1000;

export interface PendingGiftRecord {
    slug: string;
    editToken: string;
    warn: boolean;
    editing: boolean;
    savedAt: number;
}

export interface StorageLike {
    getItem(key: string): string | null;
    setItem(key: string, value: string): void;
    removeItem(key: string): void;
}

const SLUG_RE = /^[a-z0-9-]{4,40}$/;
const TOKEN_RE = /^[A-Za-z0-9_-]{16,200}$/;

function defaultStorage(): StorageLike | null {
    if (typeof window === "undefined") return null;
    try {
        return window.localStorage;
    } catch {
        return null;
    }
}

export function parsePendingGift(
    raw: string | null,
    nowMs: number = Date.now()
): PendingGiftRecord | null {
    if (!raw) return null;
    try {
        const parsed = JSON.parse(raw) as Partial<PendingGiftRecord>;
        if (
            typeof parsed.slug !== "string" ||
            !SLUG_RE.test(parsed.slug) ||
            typeof parsed.editToken !== "string" ||
            !TOKEN_RE.test(parsed.editToken) ||
            typeof parsed.savedAt !== "number" ||
            !Number.isFinite(parsed.savedAt)
        ) {
            return null;
        }
        if (parsed.savedAt > nowMs + 60_000 || nowMs - parsed.savedAt > PENDING_GIFT_TTL_MS) {
            return null;
        }
        return {
            slug: parsed.slug,
            editToken: parsed.editToken,
            warn: Boolean(parsed.warn),
            editing: Boolean(parsed.editing),
            savedAt: parsed.savedAt,
        };
    } catch {
        return null;
    }
}

export function savePendingGift(
    record: Omit<PendingGiftRecord, "savedAt">,
    storage: StorageLike | null = defaultStorage(),
    nowMs: number = Date.now()
): void {
    if (!storage) return;
    if (!SLUG_RE.test(record.slug) || !TOKEN_RE.test(record.editToken)) return;
    try {
        const payload: PendingGiftRecord = {
            slug: record.slug,
            editToken: record.editToken,
            warn: Boolean(record.warn),
            editing: Boolean(record.editing),
            savedAt: nowMs,
        };
        storage.setItem(PENDING_GIFT_KEY, JSON.stringify(payload));
    } catch {
        // Ignore private browsing / storage quota errors
    }
}

export function loadPendingGift(
    storage: StorageLike | null = defaultStorage(),
    nowMs: number = Date.now()
): PendingGiftRecord | null {
    if (!storage) return null;
    try {
        const raw = storage.getItem(PENDING_GIFT_KEY);
        if (!raw) return null;
        const parsed = parsePendingGift(raw, nowMs);
        if (!parsed) {
            clearPendingGift(storage);
            return null;
        }
        return parsed;
    } catch {
        return null;
    }
}

export function clearPendingGift(storage: StorageLike | null = defaultStorage()): void {
    if (!storage) return;
    try {
        storage.removeItem(PENDING_GIFT_KEY);
    } catch {
        // Ignore storage errors
    }
}
