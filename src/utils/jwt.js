import jwt from "jsonwebtoken";

const getSecret = () => {
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is not configured");
  return process.env.JWT_SECRET;
};

export const signUserToken = (user) =>
  jwt.sign(
    { id: user.id.toString(), email: user.email, role: user.role },
    getSecret(),
    { expiresIn: "7d" }
  );

export const verifyUserToken = (token) => jwt.verify(token, getSecret());
