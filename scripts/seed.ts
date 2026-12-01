import "dotenv/config";
import { createHash, randomBytes } from "node:crypto";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { giftAarav } from "../src/lib/mock/gift-aarav";
import type { MockGift } from "../src/lib/mock/gift-aarav";
import { giftMaa } from "../src/lib/mock/gift-maa";

const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const DEMOS: Array<[string, MockGift]> = [
    ["aarav", giftAarav],
    ["maa", giftMaa],
];

async function main() {
    for (const [slug, g] of DEMOS) {
        // Re-running the seed replaces the demo gift (photos are deleted with it)
        await prisma.gift.deleteMany({ where: { slug } });

        const token = randomBytes(24).toString("hex");
        await prisma.gift.create({
            data: {
                slug,
                editTokenHash: createHash("sha256").update(token).digest("hex"),
                status: "sealed",
                tier: "premium",
                recipientName: g.recipientName,
                relationship: g.relationship,
                tone: g.tone,
                theme: g.theme,
                letter: g.letter,
                lang: g.lang,
                memory1: g.memories?.[0] ?? "",
                memory2: g.memories?.[1] ?? "",
                memory3: g.memories?.[2] ?? "",
                voicePublicId: g.hasVoiceNote ? "demo-voice" : null,
                voiceDurationSeconds: g.hasVoiceNote ? 8 : null,
                sealedAt: new Date(),
                photos: {
                    create: g.photos.map((p, i) => ({
                        externalUrl: p.src,
                        caption: p.caption,
                        width: 800,
                        height: 1000,
                        bytes: 0,
                        position: i,
                    })),
                },
            },
        });
        console.log(`Seeded /p/${slug}`);
    }
    await prisma.$disconnect();
}

main().catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
});