import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export interface RateLimitRule {
    scope: string;
    limit: number;
    windowMs: number;
}

const TEN_MINUTES_MS = 10 * 60_000;
const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60_000;

/** Shared rate-limit definitions for sensitive endpoints. */
export const RATE_LIMITS = {
    giftsCreateIpBurst: { scope: "gifts:create:ip:10m", limit: 5, windowMs: TEN_MINUTES_MS },
    giftsCreateIpDaily: { scope: "gifts:create:ip:24h", limit: 20, windowMs: TWENTY_FOUR_HOURS_MS },
    giftsUpdateIp: { scope: "gifts:update:ip", limit: 30, windowMs: TEN_MINUTES_MS },
    giftsUpdateGift: { scope: "gifts:update:gift", limit: 20, windowMs: TEN_MINUTES_MS },
    giftsMediaIp: { scope: "gifts:media:ip", limit: 40, windowMs: TEN_MINUTES_MS },
    giftsMediaGift: { scope: "gifts:media:gift", limit: 25, windowMs: TEN_MINUTES_MS },
    uploadsSignIp: { scope: "uploads:sign:ip", limit: 80, windowMs: TEN_MINUTES_MS },
    uploadsSignGift: { scope: "uploads:sign:gift", limit: 60, windowMs: TEN_MINUTES_MS },
    paymentsOrderIp: { scope: "payments:order:ip", limit: 15, windowMs: TEN_MINUTES_MS },
    paymentsOrderGift: { scope: "payments:order:gift", limit: 10, windowMs: TEN_MINUTES_MS },
    paymentsStatusIp: { scope: "payments:status:ip", limit: 40, windowMs: TEN_MINUTES_MS },
    paymentsStatusGift: { scope: "payments:status:gift", limit: 30, windowMs: TEN_MINUTES_MS },
    paymentsVerifyIp: { scope: "payments:verify:ip", limit: 20, windowMs: TEN_MINUTES_MS },
    paymentsVerifyOrder: { scope: "payments:verify:order", limit: 10, windowMs: TEN_MINUTES_MS },
    replyIp: { scope: "reply:ip", limit: 5, windowMs: TEN_MINUTES_MS },
    replyGift: { scope: "reply:gift", limit: 10, windowMs: TWENTY_FOUR_HOURS_MS },
    replyNotifyGift: { scope: "reply:notify:gift", limit: 1, windowMs: TEN_MINUTES_MS },
    replyNotifyGiftDaily: { scope: "reply:notify:gift:24h", limit: 5, windowMs: TWENTY_FOUR_HOURS_MS },
} as const satisfies Record<string, RateLimitRule>;

export interface RateLimitStore {
    increment(
        key: string,
        nextResetAt: Date,
        now: Date
    ): Promise<{ count: number; resetAt: Date }>;
}

export interface RateLimitDecision {
    allowed: boolean;
    limit: number;
    remaining: number;
    retryAfterSeconds: number;
    resetAt: Date;
    storageFailed?: boolean;
}

export interface RateLimiter {
    consume(
        rule: RateLimitRule,
        identity: string,
        now?: Date
    ): Promise<RateLimitDecision>;
}

const IPV4_WITH_PORT_RE = /^(\d{1,3}(?:\.\d{1,3}){3}):\d+$/;
const SAFE_IP_RE = /^[0-9a-fA-F:.]{2,45}$/;

function normalizeIpCandidate(raw: string | null): string | null {
    if (!raw) return null;
    let first = raw.split(",")[0]?.trim() ?? "";
    if (!first) return null;
    if (first.startsWith("[") && first.includes("]")) {
        first = first.slice(1, first.indexOf("]"));
    } else {
        const ipv4Port = first.match(IPV4_WITH_PORT_RE);
        if (ipv4Port) first = ipv4Port[1];
    }
    if (!SAFE_IP_RE.test(first)) return null;
    return first;
}

/**
 * Extracts client IP from Vercel/reverse-proxy headers only.
 * Ignores arbitrary spoofable client headers such as x-client-ip or true-client-ip.
 */
export function extractClientIp(request: Request): string {
    return (
        normalizeIpCandidate(request.headers.get("x-vercel-forwarded-for")) ??
        normalizeIpCandidate(request.headers.get("x-real-ip")) ??
        normalizeIpCandidate(request.headers.get("x-forwarded-for")) ??
        "unknown"
    );
}

/** Privacy-preserving hashed bucket key; never persists raw IPs, slugs, or edit tokens. */
export function hashRateLimitKey(scope: string, identity: string): string {
    return createHash("sha256").update(`bf-rl:${scope}:${identity}`).digest("hex");
}

/** Builds a hashed identity from gift ID + editTokenHash (never raw editToken). */
export function giftAuthIdentity(giftId: string, editTokenHash: string): string {
    return createHash("sha256").update(`${giftId}:${editTokenHash}`).digest("hex");
}

/**
 * Atomic PostgreSQL fixed-window counter suitable for shared multi-instance
 * Vercel serverless deployments without in-memory state.
 */
export const postgresRateLimitStore: RateLimitStore = {
    async increment(key: string, nextResetAt: Date, now: Date) {
        const rows = await prisma.$queryRaw<Array<{ count: number | bigint; resetAt: Date | string }>>`
            INSERT INTO "RateLimit" ("key", "count", "resetAt", "updatedAt")
            VALUES (${key}, 1, ${nextResetAt}, ${now})
            ON CONFLICT ("key") DO UPDATE
            SET
                "count" = CASE
                    WHEN "RateLimit"."resetAt" <= ${now} THEN 1
                    ELSE "RateLimit"."count" + 1
                END,
                "resetAt" = CASE
                    WHEN "RateLimit"."resetAt" <= ${now} THEN ${nextResetAt}
                    ELSE "RateLimit"."resetAt"
                END,
                "updatedAt" = ${now}
            RETURNING "count", "resetAt";
        `;
        const row = rows[0];
        if (!row) throw new Error("Empty rate limit result");
        return {
            count: Number(row.count),
            resetAt: row.resetAt instanceof Date ? row.resetAt : new Date(row.resetAt),
        };
    },
};

export function createRateLimiter(
    store: RateLimitStore = postgresRateLimitStore,
    opts?: { failClosed?: boolean; now?: () => Date }
): RateLimiter {
    const failClosed = opts?.failClosed ?? false;
    return {
        async consume(rule: RateLimitRule, identity: string, explicitNow?: Date) {
            const now = explicitNow ?? opts?.now?.() ?? new Date();
            const nextResetAt = new Date(now.getTime() + rule.windowMs);
            const hashedKey = hashRateLimitKey(rule.scope, identity);

            try {
                const { count, resetAt } = await store.increment(hashedKey, nextResetAt, now);
                const allowed = count <= rule.limit;
                const remaining = Math.max(0, rule.limit - count);
                const retryAfterSeconds = Math.max(
                    1,
                    Math.ceil((resetAt.getTime() - now.getTime()) / 1000)
                );
                return {
                    allowed,
                    limit: rule.limit,
                    remaining,
                    retryAfterSeconds,
                    resetAt,
                };
            } catch {
                // Log only the non-sensitive rule scope — never log IPs, slugs, or edit tokens.
                console.error("Rate limit storage error", { scope: rule.scope });
                if (failClosed) {
                    const retryAfterSeconds = Math.max(1, Math.ceil(rule.windowMs / 1000));
                    return {
                        allowed: false,
                        limit: rule.limit,
                        remaining: 0,
                        retryAfterSeconds,
                        resetAt: nextResetAt,
                        storageFailed: true,
                    };
                }
                return {
                    allowed: true,
                    limit: rule.limit,
                    remaining: 1,
                    retryAfterSeconds: 0,
                    resetAt: nextResetAt,
                    storageFailed: true,
                };
            }
        },
    };
}

export const defaultRateLimiter = createRateLimiter();

/** Consistent HTTP 429 JSON response with Retry-After and X-RateLimit-* headers. */
export function rateLimitExceededResponse(decision: RateLimitDecision): NextResponse {
    return NextResponse.json(
        {
            error: "Too many requests. Please try again later.",
            code: "RATE_LIMITED",
            retryAfter: decision.retryAfterSeconds,
        },
        {
            status: 429,
            headers: {
                "Retry-After": String(decision.retryAfterSeconds),
                "X-RateLimit-Limit": String(decision.limit),
                "X-RateLimit-Remaining": "0",
                "X-RateLimit-Reset": String(Math.ceil(decision.resetAt.getTime() / 1000)),
            },
        }
    );
}
