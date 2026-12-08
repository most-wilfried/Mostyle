-- AlterTable
ALTER TABLE "message" ADD COLUMN     "fichier" TEXT,
ADD COLUMN     "hauteur" INTEGER,
ADD COLUMN     "largeur" INTEGER;

-- CreateTable
CREATE TABLE "jaime_coiffure" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "coiffure" TEXT NOT NULL,
    "creeLe" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "jaime_coiffure_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "commentaire" (
    "id" TEXT NOT NULL,
    "auteurId" TEXT NOT NULL,
    "cibleId" TEXT NOT NULL,
    "texte" TEXT NOT NULL,
    "note" INTEGER,
    "masque" BOOLEAN NOT NULL DEFAULT false,
    "creeLe" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "commentaire_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "signalement" (
    "id" TEXT NOT NULL,
    "commentaireId" TEXT NOT NULL,
    "auteurId" TEXT NOT NULL,
    "motif" TEXT NOT NULL,
    "statut" TEXT NOT NULL DEFAULT 'en_attente',
    "creeLe" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "traiteLe" TIMESTAMP(3),

    CONSTRAINT "signalement_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "jaime_coiffure_coiffure_idx" ON "jaime_coiffure"("coiffure");

-- CreateIndex
CREATE UNIQUE INDEX "jaime_coiffure_userId_coiffure_key" ON "jaime_coiffure"("userId", "coiffure");

-- CreateIndex
CREATE INDEX "commentaire_cibleId_creeLe_idx" ON "commentaire"("cibleId", "creeLe");

-- CreateIndex
CREATE INDEX "signalement_statut_creeLe_idx" ON "signalement"("statut", "creeLe");

-- CreateIndex
CREATE UNIQUE INDEX "signalement_commentaireId_auteurId_key" ON "signalement"("commentaireId", "auteurId");

-- AddForeignKey
ALTER TABLE "jaime_coiffure" ADD CONSTRAINT "jaime_coiffure_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "commentaire" ADD CONSTRAINT "commentaire_auteurId_fkey" FOREIGN KEY ("auteurId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "commentaire" ADD CONSTRAINT "commentaire_cibleId_fkey" FOREIGN KEY ("cibleId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "signalement" ADD CONSTRAINT "signalement_commentaireId_fkey" FOREIGN KEY ("commentaireId") REFERENCES "commentaire"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "signalement" ADD CONSTRAINT "signalement_auteurId_fkey" FOREIGN KEY ("auteurId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
