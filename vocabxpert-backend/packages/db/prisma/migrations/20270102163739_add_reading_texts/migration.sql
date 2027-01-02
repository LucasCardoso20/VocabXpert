-- CreateTable
CREATE TABLE "ReadingText" (
    "id" TEXT NOT NULL,
    "language" TEXT NOT NULL,
    "level" "TargetLevel" NOT NULL,
    "interest" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "paragraphs" JSONB NOT NULL,
    "questions" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ReadingText_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ReadingText_language_level_interest_createdAt_idx" ON "ReadingText"("language", "level", "interest", "createdAt");
