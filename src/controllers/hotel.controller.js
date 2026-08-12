import { serialize } from "../utils/serialize.js";
import { uploadToCloudinary } from "../utils/upload.util.js";
import cloudinary from "../config/cloudinary.js";
import * as service from "../services/hotel.service.js";

const send = (res, data, status = 200) =>
  res.status(status).json({ success: true, data: serialize(data) });
// get all hotels
export const listHotels = async (req, res, next) => {
  try {
    send(res, await service.listHotels(req.query));
  } catch (error) {
    next(error);
  }
};
export const getHotel = async (req, res, next) => {
  try {
    send(res, await service.getHotel(req.params.hotelId));
  } catch (error) {
    next(error);
  }
};
export const createHotel = async (req, res, next) => {
  try {
    const hotel = await service.createHotel(req.user.id, req.body);
    if (req.files?.length) {
      await service.addHotelImages(
        hotel.id,
        req.user.id,
        req.files,
        uploadToCloudinary
      );
    }
    send(res, await service.getHotel(hotel.id), 201);
  } catch (error) {
    next(error);
  }
};
export const updateHotel = async (req, res, next) => {
  try {
    const hotel = await service.updateHotel(
      req.params.hotelId,
      req.user.id,
      req.body
    );
    if (req.files?.length) {
      await service.addHotelImages(
        req.params.hotelId,
        req.user.id,
        req.files,
        uploadToCloudinary
      );
    }
    send(res, await service.getHotel(hotel.id));
  } catch (error) {
    next(error);
  }
};
export const deleteHotel = async (req, res, next) => {
  try {
    send(res, await service.deleteHotel(req.params.hotelId, req.user.id));
  } catch (error) {
    next(error);
  }
};
export const uploadHotelImages = async (req, res, next) => {
  try {
    send(
      res,
      await service.addHotelImages(
        req.params.hotelId,
        req.user.id,
        req.files || [],
        uploadToCloudinary
      ),
      201
    );
  } catch (error) {
    next(error);
  }
};
export const deleteHotelImage = async (req, res, next) => {
  try {
    send(
      res,
      await service.deleteHotelImage(
        req.params.hotelId,
        req.user.id,
        req.params.imageId,
        cloudinary
      )
    );
  } catch (error) {
    next(error);
  }
};
export const setPrimaryHotelImage = async (req, res, next) => {
  try {
    send(
      res,
      await service.setPrimaryHotelImage(
        req.params.hotelId,
        req.user.id,
        req.params.imageId
      )
    );
  } catch (error) {
    next(error);
  }
};
export const reorderHotelImages = async (req, res, next) => {
  try {
    send(
      res,
      await service.reorderHotelImages(
        req.params.hotelId,
        req.user.id,
        req.body.imageIds
      )
    );
  } catch (error) {
    next(error);
  }
};
