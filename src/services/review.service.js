import prisma from "../config/prisma.js";
const fail = (message, status = 400) => {
  const error = new Error(message);
  error.status = status;
  throw error;
};
export const createReview = async (userId, hotelId, data) => {
  const rating = Number(data.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5)
    fail("Rating must be an integer from 1 to 5");
  const booking = await prisma.booking.findFirst({
    where: {
      id: BigInt(data.bookingId),
      userId: BigInt(userId),
      hotelId: BigInt(hotelId),
      status: "COMPLETED",
    },
  });
  if (!booking) fail("Review requires a completed booking at this hotel", 403);
  return prisma.review.create({
    data: {
      hotelId: BigInt(hotelId),
      userId: BigInt(userId),
      bookingId: booking.id,
      rating,
      comment: data.comment,
    },
  });
};
export const getReviews = (hotelId) =>
  prisma.review.findMany({
    where: { hotelId: BigInt(hotelId) },
    include: {
      user: { select: { id: true, firstName: true, lastName: true } },
    },
    orderBy: { createdAt: "desc" },
  });
