import { createHash } from "node:crypto";
import { prisma } from "@/lib/prisma";

export interface PublicReview {
  id: string;
  rating: number;
  authorName: string;
  role: string | null;
  comment: string | null;
  isVerified: boolean;
  createdAt: string;
}

export interface ReviewsSummary {
  averageRating: number | null;
  totalRatings: number;
  reviews: PublicReview[];
}

/** Sanitize input text: strip HTML tags and control characters, trim to limit */
export function sanitizeText(value: unknown, maxLength: number): string | null {
  if (value === undefined || value === null) return "";
  if (typeof value !== "string") return null;
  const cleaned = value
    .replace(/<[^>]*>/g, "") // strip HTML tags
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "") // strip control characters
    .trim();
  return cleaned.length <= maxLength ? cleaned : null;
}

/** Hash visitor IP for privacy-preserving rate limiting */
export function hashVisitor(ip: string): string {
  return createHash("sha256").update(`bf-rev:${ip.trim()}`).digest("hex");
}

/** Fetch public reviews summary (only approved reviews) */
export async function getPublicReviewsSummary(limit = 12): Promise<ReviewsSummary> {
  const [agg, rows] = await Promise.all([
    prisma.review.aggregate({
      where: { status: "approved" },
      _avg: { rating: true },
      _count: { rating: true },
    }),
    prisma.review.findMany({
      where: { status: "approved" },
      orderBy: { createdAt: "desc" },
      take: Math.min(30, Math.max(1, limit)),
      select: {
        id: true,
        rating: true,
        authorName: true,
        role: true,
        comment: true,
        isVerified: true,
        createdAt: true,
      },
    }),
  ]);

  const rawAvg = agg._avg.rating;
  const averageRating = rawAvg !== null ? Math.round(rawAvg * 10) / 10 : null;
  const totalRatings = agg._count.rating || 0;

  const reviews: PublicReview[] = rows.map((r) => ({
    id: r.id,
    rating: r.rating,
    authorName: r.authorName,
    role: r.role,
    comment: r.comment,
    isVerified: r.isVerified,
    createdAt: r.createdAt.toISOString(),
  }));

  return { averageRating, totalRatings, reviews };
}

export interface SubmitReviewInput {
  rating: number;
  authorName: string;
  role?: string;
  comment?: string;
  giftSlug?: string;
  clientIp: string;
}

export type SubmitReviewResult =
  | { success: true; id: string; status: "approved" | "pending" }
  | { success: false; error: string; code: 400 | 429 | 404 };

/** Create a new review with server-side validation, duplicate protection, and automatically approved status */
export async function submitReview(input: SubmitReviewInput): Promise<SubmitReviewResult> {
  const { rating, clientIp, giftSlug } = input;

  // Validate rating (integer 1..5)
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { success: false, error: "Rating must be an integer between 1 and 5", code: 400 };
  }

  // Validate authorName
  const authorName = sanitizeText(input.authorName, 60);
  if (!authorName || authorName.length < 2) {
    return { success: false, error: "Name must be between 2 and 60 characters", code: 400 };
  }

  // Validate comment (optional, max 600 chars)
  const comment = input.comment ? sanitizeText(input.comment, 600) : "";
  if (comment === null) {
    return { success: false, error: "Review comment cannot exceed 600 characters", code: 400 };
  }

  // Validate role (optional, sanitized)
  let role = input.role ? sanitizeText(input.role, 30) : null;
  if (role) {
    const validRoles = ["Recipient", "Sender", "Customer"];
    const matched = validRoles.find((r) => r.toLowerCase() === role?.toLowerCase());
    role = matched || "Customer";
  }

  // Rate limiting check via hashed IP
  const visitorHash = hashVisitor(clientIp);
  const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000);
  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

  const [recentCount, dailyCount] = await Promise.all([
    prisma.review.count({
      where: { visitorHash, createdAt: { gte: fifteenMinutesAgo } },
    }),
    prisma.review.count({
      where: { visitorHash, createdAt: { gte: oneDayAgo } },
    }),
  ]);

  if (recentCount >= 3) {
    return {
      success: false,
      error: "You have submitted multiple ratings recently. Please try again later.",
      code: 429,
    };
  }
  if (dailyCount >= 10) {
    return {
      success: false,
      error: "Daily rating limit reached. Thank you for your feedback.",
      code: 429,
    };
  }

  // Duplicate comment protection from same visitor
  if (comment) {
    const duplicateComment = await prisma.review.findFirst({
      where: {
        visitorHash,
        comment,
        createdAt: { gte: fifteenMinutesAgo },
      },
      select: { id: true },
    });
    if (duplicateComment) {
      return {
        success: false,
        error: "This review has already been submitted.",
        code: 429,
      };
    }
  }

  // Associate with actual Gift if slug provided
  let giftId: string | null = null;
  let isVerified = false;

  if (giftSlug && typeof giftSlug === "string") {
    const trimmed = giftSlug.trim();
    // Normalize user input (handles full URL e.g. https://wishmint.in/p/abc123 or /p/abc123)
    const match = trimmed.match(/(?:(?:https?:\/\/)?[^/\s]+\/)?(?:p\/)?([a-zA-Z0-9_-]+)\/?$/i);
    const cleanSlug = match && match[1] ? match[1] : trimmed;

    if (cleanSlug) {
      const gift = await prisma.gift.findUnique({
        where: { slug: cleanSlug },
        select: {
          id: true,
          status: true,
          payments: {
            where: { status: "paid" },
            select: { id: true },
            take: 1,
          },
        },
      });

      if (gift) {
        giftId = gift.id;

        // Duplicate protection per gift: check if this visitor already rated this specific gift
        const existingForGift = await prisma.review.findFirst({
          where: { giftId: gift.id, visitorHash },
          select: { id: true },
        });

        if (existingForGift) {
          return {
            success: false,
            error: "You have already left a rating for this gift.",
            code: 429,
          };
        }

        // Verified purchase only if actual payment was completed OR gift was sealed
        if (gift.payments.length > 0 || gift.status === "sealed") {
          isVerified = true;
        }
      }
    }
  }

  // Create review with approved status (valid submissions are auto-approved)
  const row = await prisma.review.create({
    data: {
      rating,
      authorName,
      role: role || (giftId ? "Recipient" : "Customer"),
      comment: comment || null,
      giftId,
      isVerified,
      status: "approved",
      visitorHash,
    },
    select: { id: true },
  });

  return { success: true, id: row.id, status: "approved" };
}

/** Admin: list reviews with filters */
export async function listAdminReviews(statusFilter?: "pending" | "approved" | "rejected") {
  const where = statusFilter ? { status: statusFilter } : {};
  return prisma.review.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      gift: {
        select: {
          slug: true,
          recipientName: true,
          status: true,
        },
      },
    },
  });
}

/** Admin: moderate review */
export async function moderateReview(id: string, status: "approved" | "rejected" | "pending") {
  return prisma.review.update({
    where: { id },
    data: { status },
  });
}
