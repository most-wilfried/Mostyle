-- Paiements Mobile Money et mise en avant des professionnels.
ALTER TABLE "professionnel" ADD COLUMN "misEnAvantJusquau" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "paiement" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "objet" TEXT NOT NULL,
    "offre" TEXT NOT NULL,
    "montant" INTEGER NOT NULL,
    "prestataire" TEXT NOT NULL,
    "reference" TEXT,
    "statut" TEXT NOT NULL DEFAULT 'cree',
    "moyen" TEXT,
    "applique" BOOLEAN NOT NULL DEFAULT false,
    "creeLe" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "confirmeLe" TIMESTAMP(3),

    CONSTRAINT "paiement_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "paiement_reference_key" ON "paiement"("reference");
CREATE INDEX "paiement_userId_creeLe_idx" ON "paiement"("userId", "creeLe");
CREATE INDEX "paiement_statut_idx" ON "paiement"("statut");

-- AddForeignKey
ALTER TABLE "paiement" ADD CONSTRAINT "paiement_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
