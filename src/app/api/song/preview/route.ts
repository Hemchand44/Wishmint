import { NextRequest, NextResponse } from "next/server";
import { parseSongUrl } from "@/lib/song/parseSongUrl";
import { fetchSongMetadata } from "@/lib/song/fetchSongMetadata";

// In-memory sliding rate limiting: 20 requests per minute per IP
interface RateLimitRecord {
  count: number;
  resetAt: number;
}

const ipLimits = new Map<string, RateLimitRecord>();
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 20;

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const record = ipLimits.get(ip);

  if (!record || now > record.resetAt) {
    ipLimits.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }

  if (record.count >= RATE_LIMIT_MAX_REQUESTS) {
    return false;
  }

  record.count += 1;
  return true;
}

// Prune expired entries periodically to prevent memory leak
if (typeof setInterval !== "undefined") {
  const cleanupInterval = setInterval(() => {
    const now = Date.now();
    for (const [ip, rec] of ipLimits.entries()) {
      if (now > rec.resetAt) {
        ipLimits.delete(ip);
      }
    }
  }, 120_000);
  cleanupInterval.unref?.();
}

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return req.headers.get("x-real-ip") || "127.0.0.1";
}

async function handlePreview(rawUrl: unknown, req: NextRequest) {
  const ip = getClientIp(req);
  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: "Too many song preview requests. Please wait a moment." },
      { status: 429 }
    );
  }

  if (typeof rawUrl !== "string" || !rawUrl.trim()) {
    return NextResponse.json(
      { error: "Please enter a YouTube or Spotify link." },
      { status: 400 }
    );
  }

  const parsed = parseSongUrl(rawUrl);
  if (!parsed) {
    return NextResponse.json(
      { error: "That doesn't look like a YouTube or Spotify link." },
      { status: 400 }
    );
  }

  const metadata = await fetchSongMetadata(parsed);
  return NextResponse.json(metadata, { status: 200 });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as { url?: unknown };
    return await handlePreview(body.url, req);
  } catch (err) {
    console.error("POST /api/song/preview error:", err);
    return NextResponse.json(
      { error: "Unable to process song link at this time." },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const url = searchParams.get("url");
    return await handlePreview(url, req);
  } catch (err) {
    console.error("GET /api/song/preview error:", err);
    return NextResponse.json(
      { error: "Unable to process song link at this time." },
      { status: 500 }
    );
  }
}
