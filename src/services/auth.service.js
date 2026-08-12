import bcrypt from "bcrypt";
import prisma from "../config/prisma.js";
import { signUserToken } from "../utils/jwt.js";

export const registerUser = async (userData) => {
  try {
    // Check for existing user
    const existingUser = await prisma.user.findUnique({
      where: { email: userData.email },
    });
    if (existingUser) {
      const error = new Error("Email already registered");
      error.status = 409;
      throw error;
    }

    // Hash password
    const passwordHash = await bcrypt.hash(userData.password, 10);

    // Create user in database
    const user = await prisma.user.create({
      data: {
        firstName: userData.firstName,
        lastName: userData.lastName,
        email: userData.email,
        phone: userData.phone,
        passwordHash,
        role: "USER",
      },
    });

    // Generate JWT token
    const token = signUserToken(user);

    // Return user data (without password)
    return {
      user: {
        id: String(user.id), // Convert BigInt to string
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        avatarUrl: user.avatarUrl,
        createdAt: user.createdAt,
      },
      token,
    };
  } catch (error) {
    console.error("[registerUser] Error:", error.message);
    throw error;
  }
};

export const loginUser = async ({ email, password }) => {
  try {
    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email },
    });
    if (!user) {
      const error = new Error("Invalid email or password");
      error.status = 401;
      throw error;
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      const error = new Error("Invalid email or password");
      error.status = 401;
      throw error;
    }

    // Generate JWT token
    const token = signUserToken(user);

    // Return user data (without password)
    return {
      user: {
        id: String(user.id), // Convert BigInt to string
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        avatarUrl: user.avatarUrl,
        createdAt: user.createdAt,
      },
      token,
    };
  } catch (error) {
    console.error("[loginUser] Error:", error.message);
    throw error;
  }
};

export const getCurrentUser = async (userId) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: BigInt(userId) },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        role: true,
        avatarUrl: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    // Convert BigInt id to string for JSON serialization
    if (user) {
      user.id = String(user.id);
    }

    return user;
  } catch (error) {
    console.error("[getCurrentUser] Error:", error.message);
    throw error;
  }
};
