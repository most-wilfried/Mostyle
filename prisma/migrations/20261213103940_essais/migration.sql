-- AlterTable
ALTER TABLE "user" ADD COLUMN     "essaisGratuitsUtilises" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "essai" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "coiffure" TEXT NOT NULL,
    "photo" TEXT NOT NULL,
    "largeur" INTEGER NOT NULL,
    "hauteur" INTEGER NOT NULL,
    "statut" TEXT NOT NULL DEFAULT 'simulation',
    "accordPresentation" BOOLEAN,
    "supprimerLe" TIMESTAMP(3),
    "creeLe" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "essai_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "consentement" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "accepte" BOOLEAN NOT NULL,
    "version" TEXT NOT NULL,
    "essaiId" TEXT,
    "creeLe" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "consentement_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "essai_userId_creeLe_idx" ON "essai"("userId", "creeLe");

-- CreateIndex
CREATE INDEX "essai_supprimerLe_idx" ON "essai"("supprimerLe");

-- CreateIndex
CREATE INDEX "consentement_userId_type_creeLe_idx" ON "consentement"("userId", "type", "creeLe");

-- AddForeignKey
ALTER TABLE "essai" ADD CONSTRAINT "essai_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "consentement" ADD CONSTRAINT "consentement_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
