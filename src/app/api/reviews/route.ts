import { NextResponse } from "next/server";
import { getPublicReviewsSummary, submitReview } from "@/lib/reviews";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limitParam = Number(searchParams.get("limit")) || 12;
    const summary = await getPublicReviewsSummary(limitParam);
    return NextResponse.json(summary);
  } catch (error) {
    console.error("[reviews] GET error:", error);
    return NextResponse.json({ error: "Failed to fetch reviews" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    let body: Record<string, unknown>;
    try {
      body = (await request.json()) as Record<string, unknown>;
    } catch {
      return NextResponse.json({ error: "Invalid JSON request body" }, { status: 400 });
    }

    const clientIp =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "127.0.0.1";

    const rating = Number(body.rating);
    const authorName = typeof body.authorName === "string" ? body.authorName : "";
    const comment = typeof body.comment === "string" ? body.comment : undefined;
    const role = typeof body.role === "string" ? body.role : undefined;
    const giftSlug = typeof body.giftSlug === "string" ? body.giftSlug : undefined;

    const result = await submitReview({
      rating,
      authorName,
      comment,
      role,
      giftSlug,
      clientIp,
    });

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: result.code });
    }

    return NextResponse.json(
      {
        success: true,
        message: "Thank you for your rating! Your review has been published.",
        id: result.id,
        status: result.status,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[reviews] POST error:", error);
    return NextResponse.json({ error: "Failed to submit review" }, { status: 500 });
  }
}

