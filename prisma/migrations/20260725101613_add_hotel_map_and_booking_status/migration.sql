-- AlterEnum
ALTER TYPE "BookingStatus" ADD VALUE 'IN_BOOKING';

-- AlterTable
ALTER TABLE "hotels" ADD COLUMN     "map_url" TEXT;
