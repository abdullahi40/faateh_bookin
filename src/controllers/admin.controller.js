import { serialize } from "../utils/serialize.js";
import * as service from "../services/admin.service.js";
const send = (res, data, status = 200) =>
  res.status(status).json({ success: true, data: serialize(data) });

export const listBookingsController = async (req, res, next) => {
  try {
    send(res, await service.listBookings());
  } catch (error) {
    next(error);
  }
};

export const updateBookingSiteFeeController = async (req, res, next) => {
  try {
    const paid =
      req.body.siteFeePaid === true || req.body.siteFeePaid === "true";
    send(res, await service.setBookingSiteFeePaid(req.params.id, paid));
  } catch (error) {
    next(error);
  }
};
