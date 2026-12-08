-- CreateTable
CREATE TABLE "notification" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "canal" TEXT NOT NULL,
    "destination" TEXT NOT NULL,
    "modele" TEXT NOT NULL,
    "lien" TEXT,
    "statut" TEXT NOT NULL,
    "erreur" TEXT,
    "reference" TEXT,
    "creeLe" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notification_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "notification_creeLe_idx" ON "notification"("creeLe");

-- CreateIndex
CREATE INDEX "notification_userId_modele_creeLe_idx" ON "notification"("userId", "modele", "creeLe");

-- AddForeignKey
ALTER TABLE "notification" ADD CONSTRAINT "notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;
