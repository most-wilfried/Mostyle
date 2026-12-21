-- AlterTable
ALTER TABLE "user" ADD COLUMN     "emailsNotifications" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "langue" TEXT NOT NULL DEFAULT 'fr';
