-- Occasion system: birthday (default) / anniversary / sorry / just-because.
-- Additive only; existing films stay "birthday". Production build runs
-- `prisma migrate deploy` itself (scripts/build.mjs, VERCEL_ENV=production);
-- preview builds do not migrate, and the app tolerates the missing column.
ALTER TABLE "Gift" ADD COLUMN "occasion" TEXT NOT NULL DEFAULT 'birthday';
