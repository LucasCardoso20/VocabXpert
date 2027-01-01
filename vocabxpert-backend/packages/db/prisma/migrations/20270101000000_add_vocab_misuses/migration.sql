-- AlterTable
ALTER TABLE "Vocab" ADD COLUMN     "misuses" TEXT[] DEFAULT ARRAY[]::TEXT[];
