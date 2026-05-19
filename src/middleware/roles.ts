import { NextFunction, Response } from "express";
import { AuthRequest } from "./auth";

export const requireRole = (roles: string | string[]) => {
  const allowed = Array.isArray(roles) ? roles : [roles];

  return (req: AuthRequest, res: Response, next: NextFunction) => {
    const role = (req.user as { role?: string } | undefined)?.role;

    if (!role || !allowed.includes(role)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    return next();
  };
};

