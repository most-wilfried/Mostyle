-- AlterTable
ALTER TABLE "essai" ADD COLUMN     "resultat" TEXT;

-- CreateTable
CREATE TABLE "appel_rendu" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "essaiId" TEXT,
    "fournisseur" TEXT NOT NULL,
    "modele" TEXT NOT NULL,
    "requete" TEXT,
    "statut" TEXT NOT NULL,
    "erreur" TEXT,
    "coutMilliDollars" INTEGER NOT NULL,
    "dureeMs" INTEGER,
    "creeLe" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "appel_rendu_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "appel_rendu_creeLe_idx" ON "appel_rendu"("creeLe");
