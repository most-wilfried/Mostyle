-- AlterTable
ALTER TABLE "essai" ADD COLUMN     "domaine" TEXT NOT NULL DEFAULT 'coiffure',
ADD COLUMN     "paiement" TEXT NOT NULL DEFAULT 'gratuit';

-- AlterTable
ALTER TABLE "user" ADD COLUMN     "essaisOnglesGratuitsUtilises" INTEGER NOT NULL DEFAULT 0;
