import { serialize } from "../utils/serialize.js";
import * as service from "../services/review.service.js";
export const createReviewController = async (req, res, next) => {
  try {
    res
      .status(201)
      .json({
        success: true,
        data: serialize(
          await service.createReview(req.user.id, req.params.hotelId, req.body)
        ),
      });
  } catch (error) {
    next(error);
  }
};
export const getReviewsController = async (req, res, next) => {
  try {
    res.json({
      success: true,
      data: serialize(await service.getReviews(req.params.hotelId)),
    });
  } catch (error) {
    next(error);
  }
};
