-- CreateTable
CREATE TABLE "visite" (
    "id" TEXT NOT NULL,
    "chemin" TEXT NOT NULL,
    "visiteur" TEXT NOT NULL,
    "appareil" TEXT NOT NULL,
    "langue" TEXT NOT NULL,
    "source" TEXT,
    "connecte" BOOLEAN NOT NULL DEFAULT false,
    "creeLe" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "visite_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "visite_creeLe_idx" ON "visite"("creeLe");
