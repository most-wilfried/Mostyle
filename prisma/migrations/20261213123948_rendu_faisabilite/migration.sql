-- AlterTable
ALTER TABLE "essai" ADD COLUMN     "faisabilite" TEXT,
ADD COLUMN     "messageEn" TEXT,
ADD COLUMN     "messageFr" TEXT,
ADD COLUMN     "suggestions" TEXT[] DEFAULT ARRAY[]::TEXT[];
