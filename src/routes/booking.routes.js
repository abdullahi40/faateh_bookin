import express from "express";
import authenticate from "../middleware/auth.middleware.js";
import authorize from "../middleware/role.middleware.js";
import {
  createBookingController,
  listUserBookingsController,
  getBookingController,
  cancelBookingController,
  createOfflineBookingController,
  listHostBookingsController,
  updateBookingStatusController,
  getBookingPaymentInfoController,
} from "../controllers/booking.controller.js";

const router = express.Router();

router.use(authenticate);
router.post("/", createBookingController);
router.get("/my-bookings", listUserBookingsController);
router.get(
  "/host/list",
  authorize(["HOST", "ADMIN"]),
  listHostBookingsController
);
router.post(
  "/host/offline",
  authorize(["HOST", "ADMIN"]),
  createOfflineBookingController
);
router.patch(
  "/:id/host-status",
  authorize(["HOST", "ADMIN"]),
  updateBookingStatusController
);
router.get("/:id/payment", getBookingPaymentInfoController);
router.get("/:id", getBookingController);
router.patch("/:id/cancel", cancelBookingController);

export default router;
