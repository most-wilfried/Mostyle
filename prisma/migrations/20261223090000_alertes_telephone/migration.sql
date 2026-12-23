-- Accord pour les alertes par SMS ou WhatsApp (refusé par défaut).
ALTER TABLE "user" ADD COLUMN     "alertesTelephone" BOOLEAN NOT NULL DEFAULT false;
