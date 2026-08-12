import express from "express";
import authenticate from "../middleware/auth.middleware.js";
import {
  applyForHost,
  getMyApplication,
} from "../controllers/host.controller.js";
const router = express.Router();
router.post("/apply", authenticate, applyForHost);
router.get("/application", authenticate, getMyApplication);
export default router;
