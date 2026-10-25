-- AlterTable
ALTER TABLE "Photo" ADD COLUMN     "externalUrl" TEXT,
ALTER COLUMN "publicId" DROP NOT NULL;
