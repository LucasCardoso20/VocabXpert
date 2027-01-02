-- CreateTable
CREATE TABLE "ReadingGlossary" (
    "readingId" TEXT NOT NULL,
    "nativeLanguage" TEXT NOT NULL,
    "entries" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ReadingGlossary_pkey" PRIMARY KEY ("readingId","nativeLanguage")
);
