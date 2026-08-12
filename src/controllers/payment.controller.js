import { serialize } from "../utils/serialize.js";
import {
  processDeposit,
  getPaymentMethods,
} from "../services/payment.service.js";
export const createPaymentController = async (req, res, next) => {
  try {
    res.status(201).json({
      success: true,
      data: serialize(
        await processDeposit(req.user.id, req.body, req.files || [])
      ),
    });
  } catch (error) {
    next(error);
  }
};
export const getPaymentMethodsController = async (req, res, next) => {
  try {
    res.status(200).json({ success: true, data: getPaymentMethods() });
  } catch (error) {
    next(error);
  }
};
