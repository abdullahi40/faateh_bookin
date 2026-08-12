import { serialize } from "../utils/serialize.js";
import { uploadToCloudinary } from "../utils/upload.util.js";
import cloudinary from "../config/cloudinary.js";
import * as service from "../services/room.service.js";
const send = (res, data, status = 200) =>
  res.status(status).json({ success: true, data: serialize(data) });
export const listRooms = async (req, res, next) => {
  try {
    send(res, await service.listRooms(req.params.hotelId));
  } catch (error) {
    next(error);
  }
};
export const getRoom = async (req, res, next) => {
  try {
    send(res, await service.getRoom(req.params.hotelId, req.params.roomId));
  } catch (error) {
    next(error);
  }
};
export const createRoom = async (req, res, next) => {
  try {
    const room = await service.createRoom(
      req.user.id,
      req.params.hotelId,
      req.body
    );
    if (req.files?.length) {
      await service.addRoomImages(
        req.user.id,
        room.id,
        req.files,
        uploadToCloudinary
      );
    }
    send(res, await service.getRoom(req.params.hotelId, room.id), 201);
  } catch (error) {
    next(error);
  }
};
export const updateRoom = async (req, res, next) => {
  try {
    const room = await service.updateRoom(
      req.user.id,
      req.params.hotelId,
      req.params.roomId,
      req.body
    );
    if (req.files?.length) {
      await service.addRoomImages(
        req.user.id,
        room.id,
        req.files,
        uploadToCloudinary
      );
    }
    send(res, await service.getRoom(req.params.hotelId, room.id));
  } catch (error) {
    next(error);
  }
};
export const deleteRoom = async (req, res, next) => {
  try {
    send(
      res,
      await service.deleteRoom(
        req.user.id,
        req.params.hotelId,
        req.params.roomId
      )
    );
  } catch (error) {
    next(error);
  }
};
export const uploadRoomImages = async (req, res, next) => {
  try {
    send(
      res,
      await service.addRoomImages(
        req.user.id,
        req.params.roomId,
        req.files || [],
        uploadToCloudinary
      ),
      201
    );
  } catch (error) {
    next(error);
  }
};
export const deleteRoomImage = async (req, res, next) => {
  try {
    send(
      res,
      await service.deleteRoomImage(
        req.user.id,
        req.params.roomId,
        req.params.imageId,
        cloudinary
      )
    );
  } catch (error) {
    next(error);
  }
};
export const setPrimaryRoomImage = async (req, res, next) => {
  try {
    send(
      res,
      await service.setPrimaryRoomImage(
        req.user.id,
        req.params.roomId,
        req.params.imageId
      )
    );
  } catch (error) {
    next(error);
  }
};
