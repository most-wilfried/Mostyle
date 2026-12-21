-- CreateTable
CREATE TABLE "dossier_verification" (
    "id" TEXT NOT NULL,
    "professionnelId" TEXT NOT NULL,
    "statut" TEXT NOT NULL DEFAULT 'brouillon',
    "typePiece" TEXT,
    "pieces" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "envoyeLe" TIMESTAMP(3),
    "decideLe" TIMESTAMP(3),
    "decideurNom" TEXT,
    "motifRefus" TEXT,
    "supprimerPiecesLe" TIMESTAMP(3),
    "piecesSupprimees" BOOLEAN NOT NULL DEFAULT false,
    "attestationNumero" TEXT,
    "attestationLe" TIMESTAMP(3),
    "creeLe" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "majLe" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "dossier_verification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "message_dossier" (
    "id" TEXT NOT NULL,
    "dossierId" TEXT NOT NULL,
    "auteurId" TEXT,
    "auteurNom" TEXT NOT NULL,
    "equipe" BOOLEAN NOT NULL DEFAULT false,
    "type" TEXT NOT NULL DEFAULT 'texte',
    "texte" TEXT NOT NULL,
    "creeLe" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "luLe" TIMESTAMP(3),

    CONSTRAINT "message_dossier_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "dossier_verification_professionnelId_key" ON "dossier_verification"("professionnelId");

-- CreateIndex
CREATE UNIQUE INDEX "dossier_verification_attestationNumero_key" ON "dossier_verification"("attestationNumero");

-- CreateIndex
CREATE INDEX "dossier_verification_statut_envoyeLe_idx" ON "dossier_verification"("statut", "envoyeLe");

-- CreateIndex
CREATE INDEX "message_dossier_dossierId_creeLe_idx" ON "message_dossier"("dossierId", "creeLe");

-- AddForeignKey
ALTER TABLE "dossier_verification" ADD CONSTRAINT "dossier_verification_professionnelId_fkey" FOREIGN KEY ("professionnelId") REFERENCES "professionnel"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "message_dossier" ADD CONSTRAINT "message_dossier_dossierId_fkey" FOREIGN KEY ("dossierId") REFERENCES "dossier_verification"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "message_dossier" ADD CONSTRAINT "message_dossier_auteurId_fkey" FOREIGN KEY ("auteurId") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;
