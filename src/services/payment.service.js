import prisma from "../config/prisma.js";
import { uploadToCloudinary } from "../utils/upload.util.js";
const fail = (message, status = 400) => {
  const error = new Error(message);
  error.status = status;
  throw error;
};
const providers = {
  EVC_PLUS: async () => ({ status: "PAID" }),
  ZAAD: async () => ({ status: "PAID" }),
  SAHAL: async () => ({ status: "PAID" }),
};
export const processDeposit = async (userId, data, files = []) => {
  const booking = await prisma.booking.findFirst({
    where: { id: BigInt(data.bookingId), userId: BigInt(userId) },
  });
  if (!booking) fail("Booking not found", 404);
  if (booking.paymentStatus !== "PENDING")
    fail("Booking payment has already been processed", 409);
  if (!providers[data.method]) fail("Unsupported payment method");
  if (!data.senderNumber) fail("Sender number is required");
  const providerResult = await providers[data.method]({
    amount: Number(booking.depositAmount),
    currency: booking.currency,
  });

  return prisma.$transaction(async (tx) => {
    const payment = await tx.payment.create({
      data: {
        bookingId: booking.id,
        amount: booking.depositAmount,
        currency: booking.currency,
        method: data.method,
        status: providerResult.status,
        senderNumber: data.senderNumber,
        transactionReference: data.transactionReference || undefined,
        paidAt: new Date(),
      },
    });

    if (files.length) {
      await Promise.all(
        files.slice(0, 2).map(async (file) => {
          const result = await uploadToCloudinary(
            file.buffer,
            `faateh/payments/${booking.id}`
          );
          await tx.paymentReceipt.create({
            data: {
              paymentId: payment.id,
              imageUrl: result.secure_url,
              cloudinaryPublicId: result.public_id,
            },
          });
        })
      );
    }

    await tx.booking.update({
      where: { id: booking.id },
      data: { paymentStatus: "PARTIALLY_PAID" },
    });

    return payment;
  });
};

export const getPaymentMethods = () => [
  { method: "SAHAL", label: "Sahal", description: "Sahal mobile wallet" },
  { method: "EVC_PLUS", label: "EVC+", description: "EVC+ mobile wallet" },
  { method: "ZAAD", label: "Zaad", description: "Zaad mobile wallet" },
];
