import {
  registerUser,
  loginUser,
  getCurrentUser,
} from "../services/auth.service.js";
import { successResponse } from "../utils/response.util.js";

export const register = async (req, res, next) => {
  try {
    const { user, token } = await registerUser(req.body);
    return successResponse(
      res,
      "Registration successful",
      { user, token },
      201
    );
  } catch (error) {
    return next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { user, token } = await loginUser(req.body);
    return successResponse(res, "Login successful", { user, token });
  } catch (error) {
    return next(error);
  }
};

export const me = async (req, res, next) => {
  try {
    const user = await getCurrentUser(req.user.id);
    if (!user) {
      const error = new Error("User not found");
      error.status = 404;
      throw error;
    }
    return successResponse(res, "Profile fetched", { user });
  } catch (error) {
    return next(error);
  }
};
