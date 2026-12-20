import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

// pg treats sslmode=prefer/require/verify-ca as aliases for verify-full today,
// but will adopt weaker libpq semantics in its next major version and warns
// about it on every connection. Pin the current, stricter behaviour explicitly
// so the warning stops and a future pg upgrade cannot silently weaken TLS.
function normalizeConnectionString(value: string | undefined) {
    return value?.replace(
        /([?&]sslmode=)(?:prefer|require|verify-ca)(?=&|$)/,
        "$1verify-full",
    );
}

function createClient() {
    const adapter = new PrismaPg({
        connectionString: normalizeConnectionString(process.env.DATABASE_URL),
    });
    return new PrismaClient({ adapter });
}

// One client per server process (avoids too many connections during dev reloads)
export const prisma = globalForPrisma.prisma ?? createClient();
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
