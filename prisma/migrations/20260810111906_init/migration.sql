-- DropIndex
DROP INDEX "payment_receipts_payment_id_idx";

-- AlterTable
ALTER TABLE "bookings" ADD COLUMN     "hotel_payout_amount" DECIMAL(12,2) NOT NULL DEFAULT 0,
ADD COLUMN     "site_fee_amount" DECIMAL(12,2) NOT NULL DEFAULT 0,
ADD COLUMN     "site_fee_paid" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "site_fee_percent" INTEGER NOT NULL DEFAULT 10,
ALTER COLUMN "deposit_percentage" SET DEFAULT 30;

-- AlterTable
ALTER TABLE "payment_accounts" ALTER COLUMN "updated_at" DROP DEFAULT;

-- AddForeignKey
ALTER TABLE "payment_accounts" ADD CONSTRAINT "payment_accounts_hotel_id_fkey" FOREIGN KEY ("hotel_id") REFERENCES "hotels"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payment_receipts" ADD CONSTRAINT "payment_receipts_payment_id_fkey" FOREIGN KEY ("payment_id") REFERENCES "payments"("id") ON DELETE CASCADE ON UPDATE CASCADE;
