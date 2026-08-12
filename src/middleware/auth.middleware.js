import { verifyUserToken } from "../utils/jwt.js";

const authenticate = (req, res, next) => {
  const authHeader = req.get("authorization")?.trim();
  const [scheme, token] = authHeader?.split(/\s+/) ?? [];
  if (scheme?.toLowerCase() !== "bearer" || !token) {
    return res
      .status(401)
      .json({ success: false, message: "Authorization token missing" });
  }

  try {
    const payload = verifyUserToken(token);
    req.user = payload;
    next();
  } catch {
    return res
      .status(401)
      .json({ success: false, message: "Invalid or expired token" });
  }
};

export default authenticate;
