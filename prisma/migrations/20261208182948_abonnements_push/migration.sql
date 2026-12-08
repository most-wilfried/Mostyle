-- CreateTable
CREATE TABLE "abonnement_push" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "endpoint" TEXT NOT NULL,
    "p256dh" TEXT NOT NULL,
    "auth" TEXT NOT NULL,
    "appareil" TEXT,
    "creeLe" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "abonnement_push_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "abonnement_push_endpoint_key" ON "abonnement_push"("endpoint");

-- CreateIndex
CREATE INDEX "abonnement_push_userId_idx" ON "abonnement_push"("userId");

-- AddForeignKey
ALTER TABLE "abonnement_push" ADD CONSTRAINT "abonnement_push_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
