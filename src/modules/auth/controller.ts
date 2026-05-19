import { Request, Response } from "express";
import { Role } from "@prisma/client";
import { loginUser, registerUser } from "./service";

export const register = async (req: Request, res: Response) => {
  try {
    const { email, password, role } = req.body as {
      email?: string;
      password?: string;
      role?: Role;
    };

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const result = await registerUser({ email, password, role });
    return res.status(201).json({
      token: result.token,
      user: {
        id: result.user.id,
        email: result.user.email,
        role: result.user.role,
        createdAt: result.user.createdAt,
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to register user";
    const status = message === "Email already in use" ? 409 : 500;
    return res.status(status).json({ message });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body as { email?: string; password?: string };

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const result = await loginUser({ email, password });
    return res.json({
      token: result.token,
      user: {
        id: result.user.id,
        email: result.user.email,
        role: result.user.role,
        createdAt: result.user.createdAt,
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to login user";
    const status = message === "Invalid credentials" ? 401 : 500;
    return res.status(status).json({ message });
  }
};















