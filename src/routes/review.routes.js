import express from "express";
import authenticate from "../middleware/auth.middleware.js";
import {
  createReviewController,
  getReviewsController,
} from "../controllers/review.controller.js";
const router = express.Router();
router.get("/hotels/:hotelId/reviews", getReviewsController);
router.post("/hotels/:hotelId/reviews", authenticate, createReviewController);
export default router;
