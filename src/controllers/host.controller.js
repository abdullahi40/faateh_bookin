import { serialize } from "../utils/serialize.js";
import * as service from "../services/host.service.js";
const send = (res, data, status = 200) =>
  res.status(status).json({ success: true, data: serialize(data) });
export const applyForHost = async (req, res, next) => {
  try {
    send(res, await service.applyHost(req.user.id, req.body), 201);
  } catch (error) {
    next(error);
  }
};
export const getMyApplication = async (req, res, next) => {
  try {
    send(res, await service.getMyApplication(req.user.id));
  } catch (error) {
    next(error);
  }
};
export const listHostApplications = async (req, res, next) => {
  try {
    send(res, await service.listApplications());
  } catch (error) {
    next(error);
  }
};
export const updateHostStatus = async (req, res, next) => {
  try {
    send(
      res,
      await service.reviewApplication(
        req.params.id,
        req.body.status,
        req.body.rejectionReason
      )
    );
  } catch (error) {
    next(error);
  }
};
