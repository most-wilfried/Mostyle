-- Recherche par proximité : position PostGIS des professionnels et zone de déplacement.
-- PostGIS est installé par l'administrateur à la création de la base (docker/postgres/init/10-mostyle.sh).

-- AlterTable
ALTER TABLE "professionnel" ADD COLUMN     "position" geography(Point, 4326),
ADD COLUMN     "positionPrecise" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "rayonKm" INTEGER NOT NULL DEFAULT 10;

-- CreateIndex
CREATE INDEX "professionnel_position_idx" ON "professionnel" USING GIST ("position");
