import prisma from "../config/prisma.js";
import { getPaymentMethods } from "./payment.service.js";

const fail = (message, status = 400) => {
  const error = new Error(message);
  error.status = status;
  throw error;
};
const days = (start, end) =>
  Math.ceil((new Date(end) - new Date(start)) / 86400000);
const include = {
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
  room: true,
  payment: true,
};
const overlapWhere = (roomId, checkIn, checkOut) => ({
  roomId,
  status: { in: ["PENDING_PAYMENT", "CONFIRMED"] },
  checkIn: { lt: checkOut },
  checkOut: { gt: checkIn },
});
export const createBooking = async (userId, data) => {
  const checkIn = new Date(data.checkIn);
  const checkOut = new Date(data.checkOut);
  const nights = days(checkIn, checkOut);
  if (!Number.isFinite(nights) || nights < 1)
    fail("Check-out must be after check-in");
  const room = await prisma.room.findFirst({
    where: { id: BigInt(data.roomId), hotelId: BigInt(data.hotelId) },
  });
  if (!room) fail("Room not found for this hotel", 404);
  if (room.status !== "OPEN") fail("Room is not available", 409);
  if (Number(data.guests || 1) > room.capacity)
    fail("Guest count exceeds room capacity");
  const overlap = await prisma.booking.findFirst({
    where: overlapWhere(room.id, checkIn, checkOut),
  });
  if (overlap) fail("Room is unavailable for those dates", 409);
  const roomPrice = Number(room.pricePerNight);
  const totalAmount = roomPrice * nights;
  const depositPercent = 30;
  const siteFeePercent = 10;
  const depositAmount =
    Math.round(totalAmount * (depositPercent / 100) * 100) / 100;
  const siteFeeAmount =
    Math.round(totalAmount * (siteFeePercent / 100) * 100) / 100;
  const hotelPayoutAmount =
    Math.round((totalAmount - siteFeeAmount) * 100) / 100;
  return prisma.booking.create({
    data: {
      userId: BigInt(userId),
      hotelId: room.hotelId,
      roomId: room.id,
      checkIn,
      checkOut,
      guests: Number(data.guests || 1),
      numberOfNights: nights,
      roomPrice,
      totalAmount,
      depositPercent,
      depositAmount,
      remainingAmount: totalAmount - depositAmount,
      siteFeePercent,
      siteFeeAmount,
      hotelPayoutAmount,
      currency: "USD",
      source: "ONLINE",
    },
    include,
  });
};
export const createOfflineBooking = async (hostId, data) => {
  const room = await prisma.room.findUnique({
    where: { id: BigInt(data.roomId) },
  });
  if (!room) fail("Room not found", 404);
  const hotel = await prisma.hotel.findFirst({
    where: { id: room.hotelId, hostId: BigInt(hostId), isActive: true },
  });
  if (!hotel) fail("Hotel not found or not owned by this host", 404);
  const checkIn = new Date(data.checkIn);
  const checkOut = new Date(data.checkOut);
  const nights = days(checkIn, checkOut);
  if (nights < 1) fail("Check-out must be after check-in");
  if (
    await prisma.booking.findFirst({
      where: overlapWhere(room.id, checkIn, checkOut),
    })
  )
    fail("Room is unavailable for those dates", 409);
  const totalAmount = Number(room.pricePerNight) * nights;
  const depositPercent = 30;
  const siteFeePercent = 10;
  const depositAmount =
    Math.round(totalAmount * (depositPercent / 100) * 100) / 100;
  const siteFeeAmount =
    Math.round(totalAmount * (siteFeePercent / 100) * 100) / 100;
  const hotelPayoutAmount =
    Math.round((totalAmount - siteFeeAmount) * 100) / 100;
  return prisma.booking.create({
    data: {
      userId: BigInt(data.userId),
      hotelId: room.hotelId,
      roomId: room.id,
      checkIn,
      checkOut,
      guests: Number(data.guests || 1),
      numberOfNights: nights,
      roomPrice: room.pricePerNight,
      totalAmount,
      depositPercent,
      depositAmount,
      remainingAmount: totalAmount - depositAmount,
      siteFeePercent,
      siteFeeAmount,
      hotelPayoutAmount,
      status: "CONFIRMED",
      paymentStatus: "PAID",
      source: "OFFLINE",
      notes: data.notes,
    },
    include,
  });
};
export const getUserBookings = (userId) =>
  prisma.booking.findMany({
    where: { userId: BigInt(userId) },
    include,
    orderBy: { createdAt: "desc" },
  });
export const getBooking = async (userId, bookingId) => {
  const booking = await prisma.booking.findFirst({
    where: { id: BigInt(bookingId), userId: BigInt(userId) },
    include,
  });
  if (!booking) {
    fail("Booking not found", 404);
  }
  return booking;
};
export const getBookingPaymentInfo = async (userId, bookingId) => {
  const booking = await prisma.booking.findFirst({
    where: { id: BigInt(bookingId), userId: BigInt(userId) },
    include: {
      payment: { include: { receipts: true } },
      room: { select: { pricePerNight: true } },
      hotel: { include: { paymentAccounts: true } },
    },
  });
  if (!booking) fail("Booking not found", 404);
  if (booking.status !== "PENDING_PAYMENT")
    fail("Booking payment not available", 409);
  return {
    bookingId: booking.id,
    roomId: booking.roomId,
    totalAmount: booking.totalAmount,
    depositPercent: booking.depositPercent,
    depositAmount: booking.depositAmount,
    remainingAmount: booking.remainingAmount,
    siteFeePercent: booking.siteFeePercent,
    siteFeeAmount: booking.siteFeeAmount,
    hotelPayoutAmount: booking.hotelPayoutAmount,
    siteFeePaid: booking.siteFeePaid,
    currency: booking.currency,
    paymentStatus: booking.paymentStatus,
    paymentMethods: getPaymentMethods(),
    hotelPaymentAccounts: booking.hotel.paymentAccounts,
    payment: booking.payment,
  };
};
export const cancelBooking = async (userId, bookingId) => {
  await getBooking(userId, bookingId);
  return prisma.booking.update({
    where: { id: BigInt(bookingId) },
    data: { status: "CANCELLED" },
    include,
  });
};
export const getHostBookings = (hostId) =>
  prisma.booking.findMany({
    where: { hotel: { hostId: BigInt(hostId) } },
    include,
    orderBy: { createdAt: "desc" },
  });

export const updateBookingStatus = async (hostId, bookingId, status) => {
  const allowedStatuses = new Set(["IN_BOOKING", "CONFIRMED", "CANCELLED"]);
  if (!allowedStatuses.has(status)) fail("Invalid booking status", 400);

  const booking = await prisma.booking.findFirst({
    where: {
      id: BigInt(bookingId),
      hotel: { hostId: BigInt(hostId) },
    },
    include,
  });

  if (!booking) fail("Booking not found", 404);

  const updateData = { status };
  if (status === "CONFIRMED") {
    updateData.paymentStatus =
      booking.paymentStatus === "PENDING" ? "PAID" : booking.paymentStatus;
  }

  return prisma.booking.update({
    where: { id: booking.id },
    data: updateData,
    include,
  });
};
