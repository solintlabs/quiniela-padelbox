-- Compra integrada (App Store / Google Play vía RevenueCat) del plan Pro.
ALTER TABLE "Tenant" ADD COLUMN "iapAppUserId" TEXT;
ALTER TABLE "Tenant" ADD COLUMN "iapProductId" TEXT;
CREATE INDEX "Tenant_iapAppUserId_iapProductId_idx" ON "Tenant"("iapAppUserId", "iapProductId");

CREATE TABLE "SaasIapPurchase" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "store" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "transactionId" TEXT NOT NULL,
    "sandbox" BOOLEAN NOT NULL DEFAULT false,
    "purchasedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SaasIapPurchase_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "SaasIapPurchase_transactionId_key" ON "SaasIapPurchase"("transactionId");
CREATE INDEX "SaasIapPurchase_tenantId_idx" ON "SaasIapPurchase"("tenantId");

ALTER TABLE "SaasIapPurchase" ADD CONSTRAINT "SaasIapPurchase_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;
