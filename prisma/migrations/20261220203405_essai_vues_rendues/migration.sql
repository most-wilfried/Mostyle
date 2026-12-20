-- AlterTable
ALTER TABLE "essai" ADD COLUMN     "barbe" TEXT,
ADD COLUMN     "contour" TEXT,
ADD COLUMN     "vuesRendues" TEXT[] DEFAULT ARRAY[]::TEXT[];
