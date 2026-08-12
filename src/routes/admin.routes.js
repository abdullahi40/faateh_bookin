import express from "express";
import authenticate from "../middleware/auth.middleware.js";
import authorize from "../middleware/role.middleware.js";
import {
  listHostApplications,
  updateHostStatus,
} from "../controllers/host.controller.js";
import {
  listBookingsController,
  updateBookingSiteFeeController,
} from "../controllers/admin.controller.js";
const router = express.Router();
router.use(authenticate, authorize(["ADMIN"]));
router.get("/host-applications", listHostApplications);
router.get("/host-applications/:id", listHostApplications);
router.patch(
  "/host-applications/:id/approve",
  (req, res, next) => {
    req.body.status = "APPROVED";
    next();
  },
  updateHostStatus
);
router.patch(
  "/host-applications/:id/reject",
  (req, res, next) => {
    req.body.status = "REJECTED";
    next();
  },
  updateHostStatus
);
router.get("/bookings", listBookingsController);
router.patch("/bookings/:id/site-fee", updateBookingSiteFeeController);
export default router;
