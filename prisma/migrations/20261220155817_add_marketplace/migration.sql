-- CreateEnum
CREATE TYPE "PurchaseStatus" AS ENUM ('PENDING', 'PAID', 'FAILED', 'CANCELED', 'REFUNDED', 'DISPUTED');

-- CreateEnum
CREATE TYPE "LicenseStatus" AS ENUM ('ACTIVE', 'REVOKED');

-- CreateEnum
CREATE TYPE "PayoutProvider" AS ENUM ('STRIPE_CONNECT', 'PAYPAL', 'CASH_APP');

-- CreateEnum
CREATE TYPE "PayoutStatus" AS ENUM ('REQUESTED', 'APPROVED', 'PROCESSING', 'PAID', 'REJECTED', 'FAILED', 'CANCELED');

-- CreateTable
CREATE TABLE "platform_settings" (
    "id" TEXT NOT NULL DEFAULT 'marketplace',
    "commissionBps" INTEGER NOT NULL DEFAULT 1500,
    "updatedById" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "platform_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "purchases" (
    "id" TEXT NOT NULL,
    "buyerId" TEXT NOT NULL,
    "sellerId" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "grossCents" INTEGER NOT NULL,
    "commissionBps" INTEGER NOT NULL,
    "platformFeeCents" INTEGER NOT NULL,
    "creatorCents" INTEGER NOT NULL,
    "status" "PurchaseStatus" NOT NULL DEFAULT 'PENDING',
    "stripeCheckoutSessionId" TEXT,
    "stripePaymentIntentId" TEXT,
    "paidAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "purchases_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "plugin_licenses" (
    "buyerId" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "purchaseId" TEXT NOT NULL,
    "status" "LicenseStatus" NOT NULL DEFAULT 'ACTIVE',
    "grantedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "revokedAt" TIMESTAMP(3),

    CONSTRAINT "plugin_licenses_pkey" PRIMARY KEY ("buyerId","projectId")
);

-- CreateTable
CREATE TABLE "payout_destinations" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "creatorId" TEXT NOT NULL,
    "provider" "PayoutProvider" NOT NULL,
    "destinationReference" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "payout_destinations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payout_requests" (
    "id" TEXT NOT NULL,
    "destinationId" TEXT NOT NULL,
    "amountCents" INTEGER NOT NULL,
    "status" "PayoutStatus" NOT NULL DEFAULT 'REQUESTED',
    "providerTransferId" TEXT,
    "requestedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "approvedAt" TIMESTAMP(3),
    "paidAt" TIMESTAMP(3),
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "payout_requests_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "purchases_stripeCheckoutSessionId_key" ON "purchases"("stripeCheckoutSessionId");

-- CreateIndex
CREATE UNIQUE INDEX "purchases_stripePaymentIntentId_key" ON "purchases"("stripePaymentIntentId");

-- CreateIndex
CREATE INDEX "purchases_buyerId_status_idx" ON "purchases"("buyerId", "status");

-- CreateIndex
CREATE INDEX "purchases_sellerId_status_idx" ON "purchases"("sellerId", "status");

-- CreateIndex
CREATE INDEX "purchases_projectId_status_idx" ON "purchases"("projectId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "purchases_id_buyerId_projectId_key" ON "purchases"("id", "buyerId", "projectId");

-- CreateIndex
CREATE INDEX "plugin_licenses_projectId_idx" ON "plugin_licenses"("projectId");

-- CreateIndex
CREATE UNIQUE INDEX "plugin_licenses_purchaseId_buyerId_projectId_key" ON "plugin_licenses"("purchaseId", "buyerId", "projectId");

-- CreateIndex
CREATE INDEX "payout_destinations_projectId_isActive_idx" ON "payout_destinations"("projectId", "isActive");

-- CreateIndex
CREATE INDEX "payout_destinations_creatorId_idx" ON "payout_destinations"("creatorId");

-- CreateIndex
CREATE UNIQUE INDEX "payout_requests_providerTransferId_key" ON "payout_requests"("providerTransferId");

-- CreateIndex
CREATE INDEX "payout_requests_destinationId_status_idx" ON "payout_requests"("destinationId", "status");

-- CreateIndex
CREATE INDEX "payout_requests_status_requestedAt_idx" ON "payout_requests"("status", "requestedAt");

-- AddForeignKey
ALTER TABLE "platform_settings" ADD CONSTRAINT "platform_settings_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "purchases" ADD CONSTRAINT "purchases_buyerId_fkey" FOREIGN KEY ("buyerId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "purchases" ADD CONSTRAINT "purchases_sellerId_fkey" FOREIGN KEY ("sellerId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "purchases" ADD CONSTRAINT "purchases_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plugin_licenses" ADD CONSTRAINT "plugin_licenses_purchaseId_buyerId_projectId_fkey" FOREIGN KEY ("purchaseId", "buyerId", "projectId") REFERENCES "purchases"("id", "buyerId", "projectId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payout_destinations" ADD CONSTRAINT "payout_destinations_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payout_destinations" ADD CONSTRAINT "payout_destinations_creatorId_fkey" FOREIGN KEY ("creatorId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payout_requests" ADD CONSTRAINT "payout_requests_destinationId_fkey" FOREIGN KEY ("destinationId") REFERENCES "payout_destinations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "platform_settings" ADD CONSTRAINT "platform_settings_singleton" CHECK ("id" = 'marketplace');

ALTER TABLE "platform_settings"
    ADD CONSTRAINT "platform_settings_commission_range" CHECK ("commissionBps" BETWEEN 0 AND 10000);

INSERT INTO "platform_settings" ("id", "commissionBps", "updatedAt")
VALUES('marketplace', 1500, NOW()) ON CONFLICT ("id") DO NOTHING;

ALTER TABLE "purchases"
    ADD CONSTRAINT "purchases_positive_price" CHECK ("grossCents" > 0);

ALTER TABLE "purchases"
    ADD CONSTRAINT "purchases_commission_range" CHECK ("commissionBps" BETWEEN 0 AND 10000);

ALTER TABLE "purchases"
    ADD CONSTRAINT "purchases_fee_calculation"
        CHECK ("platformFeeCents" =("grossCents"::bigint * "commissionBps" + 5000) / 10000);

ALTER TABLE "purchases"
    ADD CONSTRAINT "purchases_amount_allocation"
        CHECK ("platformFeeCents" >= 0 AND "creatorCents" >= 0 AND "platformFeeCents"::bigint + "creatorCents" = "grossCents");

ALTER TABLE "purchases"
    ADD CONSTRAINT "purchases_no_self_purchase" CHECK ("buyerId" <> "sellerId");

ALTER TABLE "purchases"
    ADD CONSTRAINT "purchases_paid_requires_timestamp" CHECK ("status" <> 'PAID' OR "paidAt" IS NOT NULL);

ALTER TABLE "plugin_licenses"
    ADD CONSTRAINT "licenses_revocation_consistency"
        CHECK (("status" = 'ACTIVE' AND "revokedAt" IS NULL) OR ("status" = 'REVOKED' AND "revokedAt" IS NOT NULL));

ALTER TABLE "payout_requests"
    ADD CONSTRAINT "payout_requests_positive_amount"CHECK ("amountCents" > 0);

ALTER TABLE "payout_requests"
    ADD CONSTRAINT "payout_requests_paid_requires_timestamp" CHECK ("status" <> 'PAID' OR "paidAt" IS NOT NULL);
