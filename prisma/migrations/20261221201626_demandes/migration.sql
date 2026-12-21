-- CreateTable
CREATE TABLE "demande" (
    "id" TEXT NOT NULL,
    "conversationId" TEXT NOT NULL,
    "clientId" TEXT NOT NULL,
    "professionnelId" TEXT NOT NULL,
    "prestation" TEXT NOT NULL,
    "specialite" TEXT,
    "coiffure" TEXT,
    "jour" TIMESTAMP(3) NOT NULL,
    "moment" TEXT NOT NULL DEFAULT 'indifferent',
    "lieu" TEXT NOT NULL,
    "quartier" TEXT,
    "budget" INTEGER,
    "message" TEXT,
    "photo" TEXT,
    "statut" TEXT NOT NULL DEFAULT 'nouvelle',
    "creeLe" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "majLe" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "demande_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "demande_professionnelId_statut_idx" ON "demande"("professionnelId", "statut");

-- CreateIndex
CREATE INDEX "demande_clientId_creeLe_idx" ON "demande"("clientId", "creeLe");

-- CreateIndex
CREATE INDEX "demande_conversationId_idx" ON "demande"("conversationId");

-- AddForeignKey
ALTER TABLE "demande" ADD CONSTRAINT "demande_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES "conversation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "demande" ADD CONSTRAINT "demande_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "demande" ADD CONSTRAINT "demande_professionnelId_fkey" FOREIGN KEY ("professionnelId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
