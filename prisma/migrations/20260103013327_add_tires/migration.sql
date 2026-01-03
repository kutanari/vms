-- CreateEnum
CREATE TYPE "TireStatus" AS ENUM ('MOUNTED', 'SPARE', 'SCRAPPED');

-- CreateTable
CREATE TABLE "tires" (
    "id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "serial_number" TEXT NOT NULL,
    "brand" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "size" TEXT NOT NULL,
    "status" "TireStatus" NOT NULL,
    "current_depth" DECIMAL(4,2) NOT NULL,
    "vehicle_id" TEXT,
    "position" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tires_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "tires_tenant_id_idx" ON "tires"("tenant_id");

-- AddForeignKey
ALTER TABLE "tires" ADD CONSTRAINT "tires_vehicle_id_fkey" FOREIGN KEY ("vehicle_id") REFERENCES "vehicles"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tires" ADD CONSTRAINT "tires_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
