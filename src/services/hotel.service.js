import prisma from "../config/prisma.js";

const idOf = BigInt;
const fail = (message, status = 400) => {
  const error = new Error(message);
  error.status = status;
  throw error;
};
const include = {
  images: { orderBy: { position: "asc" } },
  amenities: { include: { amenity: true } },
  paymentAccounts: true,
  rooms: {
    include: {
      images: { orderBy: { position: "asc" } },
      amenities: { include: { amenity: true } },
    },
    orderBy: { createdAt: "desc" },
  },
  reviews: {
    include: {
      user: { select: { id: true, firstName: true, lastName: true } },
    },
    orderBy: { createdAt: "desc" },
  },
};

const withAmenities = async (hotelId, amenityIds = []) => {
  if (!Array.isArray(amenityIds)) return;
  await prisma.hotelAmenity.deleteMany({ where: { hotelId } });
  if (amenityIds.length)
    await prisma.hotelAmenity.createMany({
      data: [...new Set(amenityIds)].map((amenityId) => ({
        hotelId,
        amenityId: idOf(amenityId),
      })),
    });
};

const withPaymentAccounts = async (hotelId, paymentAccounts = []) => {
  if (!Array.isArray(paymentAccounts)) return;
  await prisma.paymentAccount.deleteMany({ where: { hotelId } });
  if (paymentAccounts.length)
    await prisma.paymentAccount.createMany({
      data: paymentAccounts.map((account) => ({
        hotelId,
        method: account.method,
        accountNumber: account.accountNumber,
        label: account.label,
      })),
    });
};

export const assertHotelOwner = async (hotelId, userId) => {
  const hotel = await prisma.hotel.findFirst({
    where: { id: idOf(hotelId), hostId: idOf(userId) },
  });
  if (!hotel) fail("Hotel not found or not owned by this host", 404);
  return hotel;
};

export const listHotels = async ({
  search,
  city,
  minPrice,
  maxPrice,
  sort = "newest",
  page = 1,
  limit = 12,
}) => {
  const take = Math.min(Math.max(Number(limit) || 12, 1), 50);
  const currentPage = Math.max(Number(page) || 1, 1);
  const where = { isActive: true };
  if (search) where.name = { contains: search, mode: "insensitive" };
  if (city) where.city = { equals: city, mode: "insensitive" };
  if (minPrice || maxPrice)
    where.rooms = {
      some: {
        pricePerNight: {
          ...(minPrice ? { gte: Number(minPrice) } : {}),
          ...(maxPrice ? { lte: Number(maxPrice) } : {}),
        },
      },
    };
  let orderBy = { createdAt: "desc" };
  if (sort === "price") orderBy = { rooms: { _count: "desc" } };
  const [items, total] = await prisma.$transaction([
    prisma.hotel.findMany({
      where,
      skip: (currentPage - 1) * take,
      take,
      orderBy,
      include: {
        images: { where: { isPrimary: true }, take: 1 },
        rooms: { select: { pricePerNight: true, status: true } },
        reviews: { select: { rating: true } },
      },
    }),
    prisma.hotel.count({ where }),
  ]);
  return {
    items: items.map((hotel) => ({
      ...hotel,
      averageRating: hotel.reviews.length
        ? hotel.reviews.reduce((sum, review) => sum + review.rating, 0) /
          hotel.reviews.length
        : 0,
      reviewCount: hotel.reviews.length,
    })),
    pagination: {
      page: currentPage,
      limit: take,
      total,
      totalPages: Math.ceil(total / take),
    },
  };
};

export const getHotel = async (hotelId) => {
  const identifier = String(hotelId).trim();
  const isNumericId = /^\d+$/.test(identifier);

  const hotel = await prisma.hotel.findFirst({
    where: {
      isActive: true,
      OR: [
        ...(isNumericId ? [{ id: idOf(identifier) }] : []),
        { slug: identifier },
      ],
    },
    include,
  });

  if (!hotel) fail("Hotel not found", 404);
  return hotel;
};

export const createHotel = async (hostId, data) => {
  const hotel = await prisma.hotel.create({
    data: {
      hostId: idOf(hostId),
      name: data.name,
      slug:
        data.slug ||
        `${data.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`,
      description: data.description,
      city: data.city,
      district: data.district,
      address: data.address,
      mapUrl: data.mapUrl,
      latitude: data.latitude,
      longitude: data.longitude,
    },
  });
  await withAmenities(hotel.id, data.amenityIds);
  await withPaymentAccounts(hotel.id, data.paymentAccounts);
  return getHotel(hotel.id);
};

export const updateHotel = async (hotelId, hostId, data) => {
  await assertHotelOwner(hotelId, hostId);
  const allowed = new Set([
    "name",
    "description",
    "city",
    "district",
    "address",
    "mapUrl",
    "latitude",
    "longitude",
    "isActive",
  ]);
  const update = Object.fromEntries(
    Object.entries(data).filter(
      ([key, value]) => allowed.has(key) && value !== undefined
    )
  );
  const hotel = await prisma.hotel.update({
    where: { id: idOf(hotelId) },
    data: update,
  });
  await withAmenities(hotel.id, data.amenityIds);
  await withPaymentAccounts(hotel.id, data.paymentAccounts);
  return getHotel(hotel.id);
};

export const addHotelImages = async (
  hotelId,
  hostId,
  files,
  uploadToCloudinary
) => {
  await assertHotelOwner(hotelId, hostId);
  const count = await prisma.hotelImage.count({
    where: { hotelId: idOf(hotelId) },
  });
  if (count + files.length > 30) fail("Maximum of 30 hotel images allowed");
  const results = await Promise.all(
    files.map((file) =>
      uploadToCloudinary(file.buffer, `faateh/hotels/${hotelId}`)
    )
  );
  return prisma.$transaction(
    results.map((result, index) =>
      prisma.hotelImage.create({
        data: {
          hotelId: idOf(hotelId),
          imageUrl: result.secure_url,
          cloudinaryPublicId: result.public_id,
          position: count + index,
          isPrimary: count === 0 && index === 0,
        },
      })
    )
  );
};

export const deleteHotel = async (hotelId, hostId) => {
  await assertHotelOwner(hotelId, hostId);
  return prisma.hotel.update({
    where: { id: idOf(hotelId) },
    data: { isActive: false },
  });
};
export const deleteHotelImage = async (
  hotelId,
  hostId,
  imageId,
  cloudinary
) => {
  await assertHotelOwner(hotelId, hostId);
  const image = await prisma.hotelImage.findFirst({
    where: { id: idOf(imageId), hotelId: idOf(hotelId) },
  });
  if (!image) fail("Hotel image not found", 404);
  await cloudinary.uploader.destroy(image.cloudinaryPublicId);
  return prisma.hotelImage.delete({ where: { id: image.id } });
};
export const setPrimaryHotelImage = async (hotelId, hostId, imageId) => {
  await assertHotelOwner(hotelId, hostId);
  const image = await prisma.hotelImage.findFirst({
    where: { id: idOf(imageId), hotelId: idOf(hotelId) },
  });
  if (!image) fail("Hotel image not found", 404);
  return prisma.$transaction([
    prisma.hotelImage.updateMany({
      where: { hotelId: idOf(hotelId) },
      data: { isPrimary: false },
    }),
    prisma.hotelImage.update({
      where: { id: image.id },
      data: { isPrimary: true },
    }),
  ]);
};
export const reorderHotelImages = async (hotelId, hostId, imageIds) => {
  await assertHotelOwner(hotelId, hostId);
  const images = await prisma.hotelImage.findMany({
    where: { hotelId: idOf(hotelId), id: { in: imageIds.map(idOf) } },
  });
  if (images.length !== imageIds.length)
    fail("Image list does not belong to this hotel");
  return prisma.$transaction(
    imageIds.map((imageId, position) =>
      prisma.hotelImage.update({
        where: { id: idOf(imageId) },
        data: { position },
      })
    )
  );
};
