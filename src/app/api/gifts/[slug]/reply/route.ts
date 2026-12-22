import { NextResponse, after } from "next/server";
import { randomBytes } from "node:crypto";
import { prisma } from "@/lib/prisma";
import {
  ALLOWED_VOICE_FORMATS,
  editTokenMatches,
  getCloudinaryConfig,
  signUploadParams,
} from "@/lib/cloudinary";
import {
  RATE_LIMITS,
  defaultRateLimiter,
  extractClientIp,
  rateLimitExceededResponse,
} from "@/lib/rateLimit";
import { sendReplyNotificationEmail } from "@/lib/email";

// Recipient reply: emoji / short message / voice note (max 60s, ~1.5MB).
// Recipient is unauthenticated but must know the unguessable private slug.
// Sender reads replies with the edit token in a header (never in the URL).

const ALLOWED_EMOJIS = new Set(["❤️", "🥹", "😍", "🎂", "🙏", "😂"]);
const MAX_MESSAGE_CHARS = 280;
const MAX_VOICE_BYTES = 1_500_000;
const MAX_VOICE_SECONDS = 60;

function bad(error: string, status = 400) {
  return NextResponse.json({ error }, { status });
}

function isMissingTableOrColumn(e: unknown): boolean {
  const code = (e as { code?: string } | null)?.code;
  return code === "P2021" || code === "P2022";
}

async function findLiveGift(slug: string) {
  const gift = await prisma.gift.findUnique({
    where: { slug },
    select: {
      id: true,
      status: true,
      expiresAt: true,
      scheduledFor: true,
      editTokenHash: true,
      creatorEmail: true,
      recipientName: true,
    },
  });
  if (!gift || gift.status !== "sealed") return null;
  if (gift.expiresAt && gift.expiresAt.getTime() <= Date.now()) return null;
  if (gift.scheduledFor) {
    const todayIst = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
    const scheduled = new Intl.DateTimeFormat("en-CA", {
      timeZone: "UTC",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(gift.scheduledFor);
    if (todayIst < scheduled) return null;
  }
  return gift;
}

async function uploadVoiceToCloudinary(
  giftId: string,
  file: File
): Promise<string | null> {
  const cfg = getCloudinaryConfig();
  if (!cfg) return null;
  const publicId = `birthday-film/gifts/${giftId}/replies/${randomBytes(9).toString("hex")}`;
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = signUploadParams(
    { public_id: publicId, timestamp },
    cfg.apiSecret
  );
  const form = new FormData();
  form.set("file", file);
  form.set("api_key", cfg.apiKey);
  form.set("timestamp", String(timestamp));
  form.set("public_id", publicId);
  form.set("signature", signature);
  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cfg.cloudName)}/video/upload`,
    { method: "POST", body: form }
  );
  if (!res.ok) return null;
  const data = (await res.json().catch(() => null)) as {
    public_id?: unknown;
    format?: unknown;
    bytes?: unknown;
  } | null;
  if (
    !data ||
    data.public_id !== publicId ||
    typeof data.format !== "string" ||
    !ALLOWED_VOICE_FORMATS.has(data.format.toLowerCase()) ||
    typeof data.bytes !== "number" ||
    data.bytes > MAX_VOICE_BYTES
  ) {
    return null;
  }
  return publicId;
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    if (!slug || slug.length > 40) return bad("Invalid request");

    const ip = extractClientIp(request);
    const ipLimit = await defaultRateLimiter.consume(RATE_LIMITS.replyIp, ip);
    if (!ipLimit.allowed) return rateLimitExceededResponse(ipLimit);

    const gift = await findLiveGift(slug);
    if (!gift) return bad("This film is not available", 404);

    const giftLimit = await defaultRateLimiter.consume(
      RATE_LIMITS.replyGift,
      gift.id
    );
    if (!giftLimit.allowed) return rateLimitExceededResponse(giftLimit);

    let emoji = "";
    let message = "";
    let voiceFile: File | null = null;
    let voiceDurationSeconds: number | null = null;

    const contentType = request.headers.get("content-type") || "";
    if (contentType.includes("multipart/form-data")) {
      const form = await request.formData().catch(() => null);
      if (!form) return bad("Invalid form data");
      emoji = typeof form.get("emoji") === "string" ? (form.get("emoji") as string) : "";
      message = typeof form.get("message") === "string" ? (form.get("message") as string) : "";
      const dur = Number(form.get("voiceDurationSeconds"));
      voiceDurationSeconds =
        Number.isFinite(dur) && dur > 0 ? Math.min(MAX_VOICE_SECONDS, Math.round(dur)) : null;
      const f = form.get("voice");
      if (f instanceof File && f.size > 0) voiceFile = f;
    } else {
      const raw = await request.text();
      if (raw.length > 4000) return bad("Request too large", 413);
      let body: Record<string, unknown>;
      try {
        body = JSON.parse(raw) as Record<string, unknown>;
      } catch {
        return bad("Invalid JSON");
      }
      emoji = typeof body.emoji === "string" ? body.emoji : "";
      message = typeof body.message === "string" ? body.message : "";
    }

    emoji = emoji.trim();
    message = message.trim();
    if (emoji && !ALLOWED_EMOJIS.has(emoji)) return bad("Invalid emoji");
    if (message.length > MAX_MESSAGE_CHARS) return bad("Message is too long");
    if (!emoji && !message && !voiceFile) return bad("Reply is empty");

    let voicePublicId: string | null = null;
    if (voiceFile) {
      if (voiceFile.size > MAX_VOICE_BYTES) {
        return bad("Voice reply is too large (max about 60 seconds)", 413);
      }
      if (!voiceFile.type.startsWith("audio/")) {
        return bad("Voice reply must be an audio file");
      }
      voicePublicId = await uploadVoiceToCloudinary(gift.id, voiceFile);
      if (!voicePublicId) return bad("Voice reply upload failed, please retry", 502);
    }

    try {
      await prisma.giftReply.create({
        data: {
          giftId: gift.id,
          emoji: emoji || null,
          message: message || null,
          voicePublicId,
          voiceDurationSeconds: voicePublicId ? voiceDurationSeconds : null,
        },
      });
    } catch (e) {
      if (isMissingTableOrColumn(e)) {
        return bad("Reply feature is being set up, please try later", 503);
      }
      throw e;
    }

    // Notify the sender by email (fire-and-forget; never fail the reply).
    if (gift.creatorEmail) {
      const notifyTo = gift.creatorEmail;
      const recipientName = gift.recipientName;
      after(async () => {
        try {
          const burst = await defaultRateLimiter.consume(
            RATE_LIMITS.replyNotifyGift,
            gift.id
          );
          if (!burst.allowed) return;
          const daily = await defaultRateLimiter.consume(
            RATE_LIMITS.replyNotifyGiftDaily,
            gift.id
          );
          if (!daily.allowed) return;
          await sendReplyNotificationEmail({
            to: notifyTo,
            recipientName,
            emoji: emoji || null,
            message: message || null,
            hasVoice: Boolean(voicePublicId),
          });
        } catch (e) {
          console.error("Reply notification email failed", e);
        }
      });
    }

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (e) {
    console.error("POST /api/gifts/[slug]/reply failed", e);
    return bad("Something went wrong", 500);
  }
}

/** Sender-only: list replies. Requires the gift edit token header. */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    if (!slug || slug.length > 40) return bad("Invalid request");
    const token = request.headers.get("x-edit-token");
    const gift = await prisma.gift.findUnique({
      where: { slug },
      select: { id: true, editTokenHash: true },
    });
    if (!gift || !editTokenMatches(gift.editTokenHash, token)) {
      return bad("Not allowed", 403);
    }
    let replies;
    try {
      replies = await prisma.giftReply.findMany({
        where: { giftId: gift.id },
        orderBy: { createdAt: "desc" },
        take: 50,
        select: {
          id: true,
          emoji: true,
          message: true,
          voicePublicId: true,
          voiceDurationSeconds: true,
          createdAt: true,
        },
      });
    } catch (e) {
      if (isMissingTableOrColumn(e)) return NextResponse.json({ replies: [] });
      throw e;
    }
    const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    return NextResponse.json({
      replies: replies.map((r) => ({
        id: r.id,
        emoji: r.emoji,
        message: r.message,
        voiceUrl:
          r.voicePublicId && cloud
            ? `https://res.cloudinary.com/${cloud}/video/upload/${r.voicePublicId}.mp3`
            : null,
        voiceDurationSeconds: r.voiceDurationSeconds,
        createdAt: r.createdAt.toISOString(),
      })),
    });
  } catch (e) {
    console.error("GET /api/gifts/[slug]/reply failed", e);
    return bad("Something went wrong", 500);
  }
}
