-- AlterTable
ALTER TABLE "professionnel" ADD COLUMN     "specialites" TEXT[] DEFAULT ARRAY[]::TEXT[];
