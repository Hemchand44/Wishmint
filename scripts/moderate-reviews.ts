import path from "node:path";
import dotenv from "dotenv";

// Explicitly load .env from birthday-film/.env regardless of execution working directory
dotenv.config({ path: path.resolve(__dirname, "../.env") });

import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

async function main() {
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) {
    console.error("Error: DATABASE_URL is not defined in", path.resolve(__dirname, "../.env"));
    process.exit(1);
  }

  const adapter = new PrismaPg({ connectionString: dbUrl });
  const prisma = new PrismaClient({ adapter });

  const rawArgs = process.argv.slice(2);
  let command = (rawArgs[0] || "list").toLowerCase().trim();
  let targetArg = rawArgs[1]?.trim();

  // Handle shorthand status arguments like `npx tsx scripts/moderate-reviews.ts pending`
  if (["pending", "approved", "rejected"].includes(command)) {
    targetArg = command;
    command = "list";
  }

  // Handle direct ID lookup if first arg looks like a cuid (e.g. `cmw56ntb60000don8b1sh8dns`)
  if (command.startsWith("cm") && command.length > 20) {
    targetArg = command;
    command = "find";
  }

  try {
    if (command === "list") {
      const normalizedStatus = targetArg ? targetArg.toLowerCase() : undefined;
      const where = normalizedStatus ? { status: normalizedStatus } : {};
      const reviews = await prisma.review.findMany({
        where,
        orderBy: { createdAt: "desc" },
        include: {
          gift: {
            select: { slug: true, recipientName: true, status: true },
          },
        },
      });

      console.log(`\nFound ${reviews.length} reviews${normalizedStatus ? ` with status '${normalizedStatus}'` : ""}:`);
      console.log("─".repeat(80));

      for (const r of reviews) {
        const stars = "★".repeat(r.rating) + "☆".repeat(5 - r.rating);
        console.log(
          `[${r.id}] ${stars} (${r.rating}/5) | Status: ${r.status.toUpperCase()} | Verified: ${r.isVerified}`
        );
        console.log(`  Author: ${r.authorName} (${r.role || "N/A"}) | Date: ${r.createdAt.toISOString()}`);
        if (r.gift) {
          console.log(`  Gift: ${r.gift.recipientName || "Unnamed"} (/p/${r.gift.slug}) [${r.gift.status}]`);
        }
        if (r.comment) {
          console.log(`  Comment: "${r.comment}"`);
        }
        console.log("─".repeat(80));
      }
    } else if (command === "find" || command === "get") {
      const id = targetArg || rawArgs[1];
      if (!id) {
        console.error("Usage: tsx scripts/moderate-reviews.ts find <review_id>");
        process.exit(1);
      }

      const review = await prisma.review.findUnique({
        where: { id },
        include: {
          gift: {
            select: { slug: true, recipientName: true, status: true },
          },
        },
      });

      if (!review) {
        console.log(`\nReview "${id}" not found in database.`);
      } else {
        const stars = "★".repeat(review.rating) + "☆".repeat(5 - review.rating);
        console.log(`\nFound review [${review.id}]:`);
        console.log("─".repeat(80));
        console.log(`  Rating:   ${stars} (${review.rating}/5)`);
        console.log(`  Author:   ${review.authorName} (${review.role || "N/A"})`);
        console.log(`  Status:   ${review.status.toUpperCase()}`);
        console.log(`  Verified: ${review.isVerified}`);
        console.log(`  Created:  ${review.createdAt.toISOString()}`);
        if (review.gift) {
          console.log(`  Gift:     ${review.gift.recipientName || "Unnamed"} (/p/${review.gift.slug}) [${review.gift.status}]`);
        }
        console.log(`  Comment:  ${review.comment ? `"${review.comment}"` : "(no comment)"}`);
        console.log("─".repeat(80));
      }
    } else if (command === "approve" || command === "reject") {
      const id = targetArg;
      if (!id) {
        console.error(`Usage: tsx scripts/moderate-reviews.ts ${command} <review_id>`);
        process.exit(1);
      }

      const updated = await prisma.review.update({
        where: { id },
        data: { status: command === "approve" ? "approved" : "rejected" },
      });

      console.log(`Review ${updated.id} status updated to: ${updated.status.toUpperCase()}`);
    } else {
      console.log("Usage:");
      console.log("  npx tsx scripts/moderate-reviews.ts list [pending|approved|rejected]");
      console.log("  npx tsx scripts/moderate-reviews.ts pending");
      console.log("  npx tsx scripts/moderate-reviews.ts find <review_id>");
      console.log("  npx tsx scripts/moderate-reviews.ts approve <review_id>");
      console.log("  npx tsx scripts/moderate-reviews.ts reject <review_id>");
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
