import express from "express";
import { register, login, me } from "../controllers/auth.controller.js";
import authenticate from "../middleware/auth.middleware.js";
import validateRequest from "../middleware/validate.middleware.js";
import {
  loginValidation,
  registerValidation,
} from "../validators/auth.validator.js";

const router = express.Router();

router.post("/register", registerValidation, validateRequest, register);
router.post("/login", loginValidation, validateRequest, login);
router.get("/me", authenticate, me);

export default router;
