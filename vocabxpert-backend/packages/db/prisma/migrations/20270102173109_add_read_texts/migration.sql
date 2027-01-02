-- CreateTable
CREATE TABLE "ReadText" (
    "userId" TEXT NOT NULL,
    "readingId" TEXT NOT NULL,
    "score" INTEGER NOT NULL,
    "total" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ReadText_pkey" PRIMARY KEY ("userId","readingId")
);

-- AddForeignKey
ALTER TABLE "ReadText" ADD CONSTRAINT "ReadText_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
