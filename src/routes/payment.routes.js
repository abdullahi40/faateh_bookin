import express from "express";
import authenticate from "../middleware/auth.middleware.js";
import uploadImages from "../middleware/upload.middleware.js";
import {
  createPaymentController,
  getPaymentMethodsController,
} from "../controllers/payment.controller.js";

const router = express.Router();

router.get("/methods", authenticate, getPaymentMethodsController);
router.post("/deposit", authenticate, uploadImages, createPaymentController);

export default router;
