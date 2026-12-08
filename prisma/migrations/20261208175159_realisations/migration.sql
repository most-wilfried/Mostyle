-- CreateTable
CREATE TABLE "realisation" (
    "id" TEXT NOT NULL,
    "professionnelId" TEXT NOT NULL,
    "titre" TEXT NOT NULL,
    "service" TEXT NOT NULL,
    "coiffure" TEXT,
    "description" TEXT,
    "prix" INTEGER,
    "accordPersonne" BOOLEAN NOT NULL DEFAULT false,
    "creeLe" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "majLe" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "realisation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "realisation_vue" (
    "id" TEXT NOT NULL,
    "realisationId" TEXT NOT NULL,
    "vue" TEXT NOT NULL,
    "fichier" TEXT NOT NULL,
    "largeur" INTEGER NOT NULL,
    "hauteur" INTEGER NOT NULL,
    "creeLe" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "realisation_vue_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "realisation_professionnelId_creeLe_idx" ON "realisation"("professionnelId", "creeLe");

-- CreateIndex
CREATE UNIQUE INDEX "realisation_vue_realisationId_vue_key" ON "realisation_vue"("realisationId", "vue");

-- AddForeignKey
ALTER TABLE "realisation" ADD CONSTRAINT "realisation_professionnelId_fkey" FOREIGN KEY ("professionnelId") REFERENCES "professionnel"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "realisation_vue" ADD CONSTRAINT "realisation_vue_realisationId_fkey" FOREIGN KEY ("realisationId") REFERENCES "realisation"("id") ON DELETE CASCADE ON UPDATE CASCADE;
