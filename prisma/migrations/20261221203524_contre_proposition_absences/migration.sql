-- AlterTable
ALTER TABLE "rendez_vous" ADD COLUMN     "remplaceId" TEXT;

-- CreateTable
CREATE TABLE "absence" (
    "id" TEXT NOT NULL,
    "professionnelId" TEXT NOT NULL,
    "debut" TIMESTAMP(3) NOT NULL,
    "fin" TIMESTAMP(3) NOT NULL,
    "motif" TEXT,
    "creeLe" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "absence_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "absence_professionnelId_fin_idx" ON "absence"("professionnelId", "fin");

-- AddForeignKey
ALTER TABLE "absence" ADD CONSTRAINT "absence_professionnelId_fkey" FOREIGN KEY ("professionnelId") REFERENCES "professionnel"("id") ON DELETE CASCADE ON UPDATE CASCADE;
