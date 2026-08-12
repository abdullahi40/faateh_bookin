-- DropIndex
DROP INDEX "payments_transaction_reference_key";

-- AlterTable
ALTER TABLE "payments" ADD COLUMN     "sender_number" TEXT;
