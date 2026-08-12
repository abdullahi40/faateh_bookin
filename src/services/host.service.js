import prisma from "../config/prisma.js";
const fail = (message, status = 400) => {
  const error = new Error(message);
  error.status = status;
  throw error;
};
export const applyHost = async (userId, data) => {
  const existing = await prisma.hostApplication.findUnique({
    where: { userId: BigInt(userId) },
  });
  if (existing) fail("Host application already exists", 409);
  return prisma.hostApplication.create({
    data: {
      userId: BigInt(userId),
      hotelName: data.hotelName,
      hotelEmail: data.hotelEmail,
      managementPhone: data.managementPhone,
      city: data.city,
      district: data.district,
      address: data.address,
      description: data.description,
    },
  });
};
export const getMyApplication = (userId) =>
  prisma.hostApplication.findUnique({ where: { userId: BigInt(userId) } });
export const listApplications = () =>
  prisma.hostApplication.findMany({
    include: {
      user: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
          role: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
export const reviewApplication = async (
  applicationId,
  status,
  rejectionReason
) => {
  if (!["APPROVED", "REJECTED"].includes(status))
    fail("Invalid application status");
  return prisma.$transaction(async (tx) => {
    const application = await tx.hostApplication.findUnique({
      where: { id: BigInt(applicationId) },
    });
    if (!application) fail("Host application not found", 404);
    const updated = await tx.hostApplication.update({
      where: { id: application.id },
      data: {
        status,
        rejectionReason: status === "REJECTED" ? rejectionReason : null,
        reviewedAt: new Date(),
      },
    });
    if (status === "APPROVED")
      await tx.user.update({
        where: { id: application.userId },
        data: { role: "HOST" },
      });
    return updated;
  });
};
