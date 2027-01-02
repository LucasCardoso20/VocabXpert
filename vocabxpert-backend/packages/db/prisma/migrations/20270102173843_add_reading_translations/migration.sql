-- CreateTable
CREATE TABLE "ReadingTranslation" (
    "readingId" TEXT NOT NULL,
    "nativeLanguage" TEXT NOT NULL,
    "sentences" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ReadingTranslation_pkey" PRIMARY KEY ("readingId","nativeLanguage")
);
