import prisma from "../config/prisma.js";
const fail = (message, status = 400) => {
  const error = new Error(message);
  error.status = status;
  throw error;
};

export const listBookings = async () => {
  return prisma.booking.findMany({
    include: {
      user: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
        },
      },
      hotel: { select: { id: true, name: true } },
      room: { select: { id: true, title: true, pricePerNight: true } },
      payment: { include: { receipts: true } },
    },
    orderBy: { createdAt: "desc" },
  });
};

export const setBookingSiteFeePaid = async (bookingId, paid) => {
  const booking = await prisma.booking.findUnique({
    where: { id: BigInt(bookingId) },
  });
  if (!booking) fail("Booking not found", 404);
  return prisma.booking.update({
    where: { id: booking.id },
    data: { siteFeePaid: Boolean(paid) },
    include: {
      user: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
        },
      },
      hotel: { select: { id: true, name: true } },
      room: { select: { id: true, title: true, pricePerNight: true } },
      payment: { include: { receipts: true } },
    },
  });
};
