import { serialize } from "../utils/serialize.js";
import * as service from "../services/booking.service.js";
const send = (res, data, status = 200) =>
  res.status(status).json({ success: true, data: serialize(data) });
export const createBookingController = async (req, res, next) => {
  try {
    send(res, await service.createBooking(req.user.id, req.body), 201);
  } catch (error) {
    next(error);
  }
};
export const listUserBookingsController = async (req, res, next) => {
  try {
    send(res, await service.getUserBookings(req.user.id));
  } catch (error) {
    next(error);
  }
};
export const getBookingController = async (req, res, next) => {
  try {
    send(res, await service.getBooking(req.user.id, req.params.id));
  } catch (error) {
    next(error);
  }
};
export const getBookingPaymentInfoController = async (req, res, next) => {
  try {
    send(res, await service.getBookingPaymentInfo(req.user.id, req.params.id));
  } catch (error) {
    next(error);
  }
};
export const cancelBookingController = async (req, res, next) => {
  try {
    send(res, await service.cancelBooking(req.user.id, req.params.id));
  } catch (error) {
    next(error);
  }
};
export const createOfflineBookingController = async (req, res, next) => {
  try {
    send(res, await service.createOfflineBooking(req.user.id, req.body), 201);
  } catch (error) {
    next(error);
  }
};
export const listHostBookingsController = async (req, res, next) => {
  try {
    send(res, await service.getHostBookings(req.user.id));
  } catch (error) {
    next(error);
  }
};

export const updateBookingStatusController = async (req, res, next) => {
  try {
    send(
      res,
      await service.updateBookingStatus(
        req.user.id,
        req.params.id,
        req.body.status
      )
    );
  } catch (error) {
    next(error);
  }
};
