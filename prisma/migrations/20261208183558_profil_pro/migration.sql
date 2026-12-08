-- AlterTable
ALTER TABLE "professionnel" ADD COLUMN     "fraisDeplacement" INTEGER,
ADD COLUMN     "photo" TEXT;

-- CreateTable
CREATE TABLE "tarif" (
    "id" TEXT NOT NULL,
    "professionnelId" TEXT NOT NULL,
    "service" TEXT NOT NULL,
    "libelle" TEXT NOT NULL,
    "prixMin" INTEGER NOT NULL,
    "prixMax" INTEGER,
    "type" TEXT NOT NULL DEFAULT 'fixe',
    "criteres" TEXT,
    "dureeMinutes" INTEGER,
    "mechesAPart" BOOLEAN NOT NULL DEFAULT false,
    "creeLe" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tarif_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "horaire" (
    "id" TEXT NOT NULL,
    "professionnelId" TEXT NOT NULL,
    "jour" INTEGER NOT NULL,
    "debut" TEXT NOT NULL,
    "fin" TEXT NOT NULL,

    CONSTRAINT "horaire_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "tarif_professionnelId_idx" ON "tarif"("professionnelId");

-- CreateIndex
CREATE UNIQUE INDEX "horaire_professionnelId_jour_key" ON "horaire"("professionnelId", "jour");

-- AddForeignKey
ALTER TABLE "tarif" ADD CONSTRAINT "tarif_professionnelId_fkey" FOREIGN KEY ("professionnelId") REFERENCES "professionnel"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "horaire" ADD CONSTRAINT "horaire_professionnelId_fkey" FOREIGN KEY ("professionnelId") REFERENCES "professionnel"("id") ON DELETE CASCADE ON UPDATE CASCADE;
