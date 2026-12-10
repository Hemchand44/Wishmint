// scripts/check-letter.ts
// Offline AI letter generation, Gemini retry/backoff, and error-handling tests.
// Run with: npx tsx --test scripts/check-letter.ts

import test from "node:test";
import assert from "node:assert/strict";
import {
    DEFAULT_GEMINI_MODEL,
    GEMINI_MAX_RETRIES,
    computeBackoffDelayMs,
    handleCreateLetter,
    type LetterDbClient,
    type LetterLogger,
    type LetterRouteDeps,
} from "../src/lib/letterRoute";

const TEST_GEMINI_KEY = "AIzaSy_test_secret_key_never_log_me";
const SECRET_MEMORY = "Very private childhood memory at Nani's house";

function createMockLetterDb(initialCount = 0) {
    const rows = new Map<string, { id: string; visitor: string; createdAt: Date }>();
    let seq = 0;

    for (let i = 0; i < initialCount; i++) {
        const id = `seed_${i + 1}`;
        rows.set(id, { id, visitor: "seed_visitor", createdAt: new Date() });
    }

    const db: LetterDbClient = {
        letterRequest: {
            count: async ({ where }) => {
                let n = 0;
                for (const row of rows.values()) {
                    if (where.visitor && row.visitor !== where.visitor) continue;
                    if (row.createdAt.getTime() >= where.createdAt.gte.getTime()) n++;
                }
                return n;
            },
            create: async ({ data }) => {
                const id = `lr_${++seq}`;
                rows.set(id, { id, visitor: data.visitor, createdAt: new Date() });
                return { id };
            },
            delete: async ({ where }) => {
                rows.delete(where.id);
                return { id: where.id };
            },
        },
    };

    return {
        db,
        size: () => rows.size,
        createCount: () => seq,
    };
}

function createCaptureLogger() {
    const warns: Array<{ message: string; meta: Record<string, unknown> }> = [];
    const errors: Array<{ message: string; meta: Record<string, unknown> }> = [];
    const logger: LetterLogger = {
        warn: (message, meta) => warns.push({ message, meta }),
        error: (message, meta) => errors.push({ message, meta }),
    };
    return { logger, warns, errors };
}

function letterRequest(overrides?: Record<string, unknown>, ip = "203.0.113.42"): Request {
    return new Request("http://localhost/api/letter", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "x-forwarded-for": ip,
        },
        body: JSON.stringify({
            recipientName: "Aarav",
            relationship: "Best friend",
            tone: "best-friend",
            memory1: SECRET_MEMORY,
            memory2: "Late night Maggi",
            memory3: "",
            variant: 0,
            ...overrides,
        }),
    });
}

function assertNoSensitiveLeaks(
    entries: Array<{ message: string; meta: Record<string, unknown> }>
) {
    const serialized = JSON.stringify(entries);
    assert.equal(serialized.includes(TEST_GEMINI_KEY), false);
    assert.equal(serialized.includes(SECRET_MEMORY), false);
    assert.equal(serialized.includes("Aarav"), false);
}

test("1. Successful generation on attempt 1 preserves model, rate-limit row, and letter", async () => {
    const mockDb = createMockLetterDb();
    const { logger, warns, errors } = createCaptureLogger();
    const seenUrls: string[] = [];
    const seenSignals: Array<AbortSignal | null | undefined> = [];

    const deps: LetterRouteDeps = {
        db: mockDb.db,
        logger,
        getAnthropicKey: () => undefined,
        getGeminiKey: () => TEST_GEMINI_KEY,
        fetchFn: async (input, init) => {
            seenUrls.push(String(input));
            seenSignals.push(init?.signal);
            return new Response(
                JSON.stringify({
                    candidates: [
                        {
                            finishReason: "STOP",
                            content: {
                                parts: [
                                    {
                                        text: "Aarav, from late-night Maggi to every quiet laugh, happy birthday!",
                                    },
                                ],
                            },
                        },
                    ],
                }),
                { status: 200, headers: { "Content-Type": "application/json" } }
            );
        },
    };

    const res = await handleCreateLetter(letterRequest(), deps);
    assert.equal(res.status, 200);
    const body = (await res.json()) as { letter?: string };
    assert.match(body.letter ?? "", /Aarav/);
    assert.equal(seenUrls.length, 1);
    assert.ok(seenUrls[0].includes(`/models/${DEFAULT_GEMINI_MODEL}:generateContent`));
    assert.ok(seenSignals[0] instanceof AbortSignal);
    assert.equal(mockDb.size(), 1);
    assert.equal(warns.length, 0);
    assert.equal(errors.length, 0);
});

test("2. HTTP 503 followed by success retries with exponential backoff + jitter and single DB row", async () => {
    const mockDb = createMockLetterDb();
    const { logger, warns, errors } = createCaptureLogger();
    const sleepDelays: number[] = [];
    let attempt = 0;

    const deps: LetterRouteDeps = {
        db: mockDb.db,
        logger,
        getAnthropicKey: () => undefined,
        getGeminiKey: () => TEST_GEMINI_KEY,
        random: () => 0.5,
        sleep: async (ms) => {
            sleepDelays.push(ms);
        },
        fetchFn: async () => {
            attempt++;
            if (attempt <= 2) {
                return new Response(JSON.stringify({ error: { status: "UNAVAILABLE" } }), {
                    status: 503,
                    headers: { "Content-Type": "application/json" },
                });
            }
            return new Response(
                JSON.stringify({
                    candidates: [
                        {
                            finishReason: "STOP",
                            content: { parts: [{ text: "Aarav, happy birthday to the very best." }] },
                        },
                    ],
                }),
                { status: 200 }
            );
        },
    };

    const res = await handleCreateLetter(letterRequest(), deps);
    assert.equal(res.status, 200);
    const body = (await res.json()) as { letter?: string };
    assert.equal(body.letter, "Aarav, happy birthday to the very best.");
    assert.equal(attempt, 3);
    assert.equal(sleepDelays.length, 2);
    assert.ok(sleepDelays[0] > 0 && sleepDelays[1] > sleepDelays[0]);
    // Only 1 LetterRequest row created across all retries
    assert.equal(mockDb.createCount(), 1);
    assert.equal(mockDb.size(), 1);
    assert.equal(warns.length, 2);
    assert.equal(warns[0].meta.status, 503);
    assert.equal(warns[0].meta.model, DEFAULT_GEMINI_MODEL);
    assert.equal(warns[0].meta.attempt, 1);
    assert.equal(errors.length, 0);
    assertNoSensitiveLeaks(warns);
});

test("3. Repeated 503 failures exhaust max 2 retries, return 503 with Retry-After, and clean quota", async () => {
    const mockDb = createMockLetterDb();
    const { logger, warns, errors } = createCaptureLogger();
    const sleepDelays: number[] = [];
    let attempt = 0;

    const deps: LetterRouteDeps = {
        db: mockDb.db,
        logger,
        getAnthropicKey: () => undefined,
        getGeminiKey: () => TEST_GEMINI_KEY,
        random: () => 0.25,
        sleep: async (ms) => {
            sleepDelays.push(ms);
        },
        fetchFn: async () => {
            attempt++;
            return new Response(JSON.stringify({ error: { message: "Model overloaded" } }), {
                status: 503,
            });
        },
    };

    const res = await handleCreateLetter(letterRequest(), deps);
    assert.equal(res.status, 503);
    assert.equal(res.headers.get("Retry-After"), "5");
    const body = (await res.json()) as { error?: string; code?: string; letter?: string };
    assert.equal(body.code, "AI_TEMPORARILY_UNAVAILABLE");
    assert.equal(body.letter, undefined); // No hardcoded fake fallback letter
    assert.equal(attempt, GEMINI_MAX_RETRIES + 1); // 3 total attempts
    assert.equal(sleepDelays.length, 2);
    // Failed attempt cleaned up so rate limit is not consumed
    assert.equal(mockDb.createCount(), 1);
    assert.equal(mockDb.size(), 0);
    assert.equal(warns.length, 3);
    assert.equal(errors.length, 1);
    assert.equal(errors[0].meta.attempts, 3);
    assert.equal(errors[0].meta.status, 503);
    assert.equal(errors[0].meta.model, DEFAULT_GEMINI_MODEL);
    assertNoSensitiveLeaks([...warns, ...errors]);
});

test("4. Non-retryable errors (400, 401, 403, safety block) do not retry", async () => {
    for (const status of [400, 401, 403, 404]) {
        const mockDb = createMockLetterDb();
        const { logger, errors } = createCaptureLogger();
        let attempt = 0;
        let slept = false;

        const deps: LetterRouteDeps = {
            db: mockDb.db,
            logger,
            getAnthropicKey: () => undefined,
            getGeminiKey: () => TEST_GEMINI_KEY,
            sleep: async () => {
                slept = true;
            },
            fetchFn: async () => {
                attempt++;
                return new Response("Forbidden or Bad Request", { status });
            },
        };

        const res = await handleCreateLetter(letterRequest(), deps);
        assert.equal(res.status, 503);
        assert.equal(attempt, 1);
        assert.equal(slept, false);
        assert.equal(mockDb.size(), 0);
        assert.equal(errors.length, 1);
        assert.equal(errors[0].meta.retryable, false);
        assert.equal(errors[0].meta.status, status);
    }

    // Gemini safety block (200 with finishReason: SAFETY) must not retry
    {
        const mockDb = createMockLetterDb();
        const { logger, errors } = createCaptureLogger();
        let attempt = 0;
        let slept = false;

        const deps: LetterRouteDeps = {
            db: mockDb.db,
            logger,
            getAnthropicKey: () => undefined,
            getGeminiKey: () => TEST_GEMINI_KEY,
            sleep: async () => {
                slept = true;
            },
            fetchFn: async () => {
                attempt++;
                return new Response(
                    JSON.stringify({
                        candidates: [{ finishReason: "SAFETY" }],
                    }),
                    { status: 200 }
                );
            },
        };

        const res = await handleCreateLetter(letterRequest(), deps);
        assert.equal(res.status, 422);
        const body = (await res.json()) as { code?: string };
        assert.equal(body.code, "AI_SAFETY_BLOCKED");
        assert.equal(attempt, 1);
        assert.equal(slept, false);
        assert.equal(mockDb.size(), 0);
        assert.equal(errors[0].meta.reason, "safety_block");
    }
});

test("5. Timeout errors retry within budget and stop before exceeding serverless execution limit", async () => {
    // 5a. Attempt 1 times out, attempt 2 succeeds
    {
        const mockDb = createMockLetterDb();
        const { logger, warns } = createCaptureLogger();
        let clock = 1_000_000;
        let attempt = 0;

        const deps: LetterRouteDeps = {
            db: mockDb.db,
            logger,
            getAnthropicKey: () => undefined,
            getGeminiKey: () => TEST_GEMINI_KEY,
            now: () => clock,
            random: () => 0.1,
            sleep: async (ms) => {
                clock += ms;
            },
            fetchFn: async () => {
                attempt++;
                if (attempt === 1) {
                    clock += 9_000;
                    const err = new Error("Aborted");
                    err.name = "TimeoutError";
                    throw err;
                }
                return new Response(
                    JSON.stringify({
                        candidates: [{ content: { parts: [{ text: "Aarav, wishing you the happiest birthday." }] } }],
                    }),
                    { status: 200 }
                );
            },
        };

        const res = await handleCreateLetter(letterRequest(), deps);
        assert.equal(res.status, 200);
        assert.equal(attempt, 2);
        assert.equal(warns[0].meta.reason, "timeout");
    }

    // 5b. Execution budget exhausted after slow timeouts prevents serverless timeout
    {
        const mockDb = createMockLetterDb();
        const { logger, warns, errors } = createCaptureLogger();
        let clock = 2_000_000;
        let attempt = 0;

        const deps: LetterRouteDeps = {
            db: mockDb.db,
            logger,
            getAnthropicKey: () => undefined,
            getGeminiKey: () => TEST_GEMINI_KEY,
            totalBudgetMs: 10_000,
            attemptTimeoutMs: 9_000,
            now: () => clock,
            random: () => 0.5,
            sleep: async (ms) => {
                clock += ms;
            },
            fetchFn: async () => {
                attempt++;
                clock += 9_200; // leaves < 1s + backoff inside 10s budget
                const err = new Error("Request timeout");
                err.name = "TimeoutError";
                throw err;
            },
        };

        const res = await handleCreateLetter(letterRequest(), deps);
        assert.equal(res.status, 503);
        assert.equal(attempt, 1); // Stopped before exceeding totalBudgetMs
        assert.equal(mockDb.size(), 0);
        assert.equal(warns.length, 1);
        assert.equal(errors[0].meta.reason, "timeout");
    }
});

test("6. Backoff is never immediate and respects rate limits & validation", async () => {
    const d1 = computeBackoffDelayMs(1, () => 0, null);
    const d2 = computeBackoffDelayMs(2, () => 0, null);
    assert.ok(d1 >= 600);
    assert.ok(d2 >= 1200 && d2 > d1);

    const mockDb = createMockLetterDb(0);
    // Validation failure does not invoke Gemini
    const badRes = await handleCreateLetter(letterRequest({ recipientName: "" }), {
        db: mockDb.db,
        getAnthropicKey: () => undefined,
        getGeminiKey: () => TEST_GEMINI_KEY,
        fetchFn: async () => {
            throw new Error("Should not call Gemini");
        },
    });
    assert.equal(badRes.status, 400);

    // Rate limit (hourly >= 8) returns 429 cleanly
    for (let i = 0; i < 8; i++) {
        await handleCreateLetter(letterRequest({}, "198.51.100.9"), {
            db: mockDb.db,
            getAnthropicKey: () => undefined,
            getGeminiKey: () => TEST_GEMINI_KEY,
            fetchFn: async () =>
                new Response(
                    JSON.stringify({
                        candidates: [{ content: { parts: [{ text: "Aarav, happy birthday." }] } }],
                    }),
                    { status: 200 }
                ),
        });
    }
    const limitedRes = await handleCreateLetter(letterRequest({}, "198.51.100.9"), {
        db: mockDb.db,
        getAnthropicKey: () => undefined,
        getGeminiKey: () => TEST_GEMINI_KEY,
        fetchFn: async () => {
            throw new Error("Should not bypass rate limit");
        },
    });
    assert.equal(limitedRes.status, 429);
});
