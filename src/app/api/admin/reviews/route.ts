import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { listAdminReviews, moderateReview } from "@/lib/reviews";
import { prisma } from "@/lib/prisma";

function isAuthorized(request: Request): boolean {
  const secret = process.env.ADMIN_SECRET_KEY;
  if (!secret) return false;

  const adminHeader = request.headers.get("x-admin-key");
  const authHeader = request.headers.get("authorization");
  const bearerToken = authHeader?.startsWith("Bearer ") ? authHeader.slice(7).trim() : null;

  const providedKey = (adminHeader || bearerToken || "").trim();
  if (!providedKey) return false;

  const bufProvided = Buffer.from(providedKey);
  const bufSecret = Buffer.from(secret);

  if (bufProvided.length !== bufSecret.length) {
    return false;
  }

  return timingSafeEqual(bufProvided, bufSecret);
}

export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const statusParam = searchParams.get("status") as "pending" | "approved" | "rejected" | null;
    const filter = statusParam && ["pending", "approved", "rejected"].includes(statusParam)
      ? statusParam
      : undefined;

    const [reviews, pendingCount, approvedCount, rejectedCount] = await Promise.all([
      listAdminReviews(filter),
      prisma.review.count({ where: { status: "pending" } }),
      prisma.review.count({ where: { status: "approved" } }),
      prisma.review.count({ where: { status: "rejected" } }),
    ]);

    return NextResponse.json({
      counts: {
        pending: pendingCount,
        approved: approvedCount,
        rejected: rejectedCount,
        total: pendingCount + approvedCount + rejectedCount,
      },
      reviews,
    });
  } catch (error) {
    console.error("[admin/reviews] GET error:", error);
    return NextResponse.json({ error: "Failed to list reviews" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
  }

  try {
    let body: Record<string, unknown>;
    try {
      body = (await request.json()) as Record<string, unknown>;
    } catch {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const id = typeof body.id === "string" ? body.id.trim() : "";
    const status = body.status as "approved" | "rejected" | "pending";

    if (!id) {
      return NextResponse.json({ error: "Review ID is required" }, { status: 400 });
    }

    if (!["approved", "rejected", "pending"].includes(status)) {
      return NextResponse.json(
        { error: "Status must be 'approved', 'rejected', or 'pending'" },
        { status: 400 }
      );
    }

    const updated = await moderateReview(id, status);
    return NextResponse.json({ success: true, review: updated });
  } catch (error) {
    console.error("[admin/reviews] PATCH error:", error);
    return NextResponse.json({ error: "Failed to update review" }, { status: 500 });
  }
}

