import prisma from "../config/prisma.js";
import { assertHotelOwner } from "./hotel.service.js";

const toId = (value) => BigInt(value);
const fail = (message, status = 400) => {
  const error = new Error(message);
  error.status = status;
  throw error;
};
const include = {
  images: { orderBy: { position: "asc" } },
  amenities: { include: { amenity: true } },
  hotel: { select: { id: true, name: true, city: true, district: true } },
};

export const listRooms = async (hotelId) =>
  prisma.room.findMany({
    where: { hotelId: toId(hotelId) },
    include,
    orderBy: { createdAt: "desc" },
  });
export const getRoom = async (hotelId, roomId) => {
  const room = await prisma.room.findFirst({
    where: { id: toId(roomId), hotelId: toId(hotelId) },
    include,
  });
  if (!room) fail("Room not found for this hotel", 404);
  return room;
};
export const createRoom = async (hostId, hotelId, data) => {
  await assertHotelOwner(hotelId, hostId);
  const room = await prisma.room.create({
    data: {
      hotelId: toId(hotelId),
      title: data.title,
      roomType: data.roomType,
      description: data.description,
      pricePerNight: data.pricePerNight,
      capacity: data.capacity || 1,
      beds: data.beds || 1,
      status: data.status || "OPEN",
    },
  });
  if (data.amenityIds?.length)
    await prisma.roomAmenity.createMany({
      data: data.amenityIds.map((amenityId) => ({
        roomId: room.id,
        amenityId: toId(amenityId),
      })),
    });
  return getRoom(hotelId, room.id);
};
export const updateRoom = async (hostId, hotelId, roomId, data) => {
  await assertHotelOwner(hotelId, hostId);
  if (
    !(await prisma.room.findFirst({
      where: { id: toId(roomId), hotelId: toId(hotelId) },
    }))
  )
    fail("Room not found for this hotel", 404);
  const allowed = [
    "title",
    "roomType",
    "description",
    "pricePerNight",
    "capacity",
    "beds",
    "status",
  ];
  const update = Object.fromEntries(
    Object.entries(data).filter(
      ([key, value]) => allowed.includes(key) && value !== undefined
    )
  );
  const room = await prisma.room.update({
    where: { id: toId(roomId) },
    data: update,
  });
  if (data.amenityIds) {
    await prisma.roomAmenity.deleteMany({ where: { roomId: room.id } });
    await prisma.roomAmenity.createMany({
      data: data.amenityIds.map((amenityId) => ({
        roomId: room.id,
        amenityId: toId(amenityId),
      })),
    });
  }
  return getRoom(hotelId, roomId);
};
export const deleteRoom = async (hostId, hotelId, roomId) => {
  await assertHotelOwner(hotelId, hostId);
  return prisma.room.update({
    where: { id: toId(roomId) },
    data: { status: "INACTIVE" },
  });
};
export const addRoomImages = async (
  hostId,
  roomId,
  files,
  uploadToCloudinary
) => {
  const room = await prisma.room.findUnique({ where: { id: toId(roomId) } });
  if (!room) fail("Room not found", 404);
  await assertHotelOwner(room.hotelId, hostId);
  const count = await prisma.roomImage.count({ where: { roomId: room.id } });
  if (count + files.length > 15) fail("Maximum of 15 room images allowed");
  const results = await Promise.all(
    files.map((file) =>
      uploadToCloudinary(file.buffer, `faateh/rooms/${roomId}`)
    )
  );
  return prisma.$transaction(
    results.map((result, index) =>
      prisma.roomImage.create({
        data: {
          roomId: room.id,
          imageUrl: result.secure_url,
          cloudinaryPublicId: result.public_id,
          position: count + index,
          isPrimary: count === 0 && index === 0,
        },
      })
    )
  );
};
export const deleteRoomImage = async (hostId, roomId, imageId, cloudinary) => {
  const room = await prisma.room.findUnique({ where: { id: toId(roomId) } });
  if (!room) fail("Room not found", 404);
  await assertHotelOwner(room.hotelId, hostId);
  const image = await prisma.roomImage.findFirst({
    where: { id: toId(imageId), roomId: room.id },
  });
  if (!image) fail("Room image not found", 404);
  await cloudinary.uploader.destroy(image.cloudinaryPublicId);
  return prisma.roomImage.delete({ where: { id: image.id } });
};
export const setPrimaryRoomImage = async (hostId, roomId, imageId) => {
  const room = await prisma.room.findUnique({ where: { id: toId(roomId) } });
  if (!room) fail("Room not found", 404);
  await assertHotelOwner(room.hotelId, hostId);
  const image = await prisma.roomImage.findFirst({
    where: { id: toId(imageId), roomId: room.id },
  });
  if (!image) fail("Room image not found", 404);
  return prisma.$transaction([
    prisma.roomImage.updateMany({
      where: { roomId: room.id },
      data: { isPrimary: false },
    }),
    prisma.roomImage.update({
      where: { id: image.id },
      data: { isPrimary: true },
    }),
  ]);
};
