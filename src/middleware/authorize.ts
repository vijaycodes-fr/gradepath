import { Role } from "@prisma/client";
import { NextFunction, Response } from "express";
import { AuthenticatedRequest } from "./authenticate";

export const authorize = (roles: Role | Role[]) => {
  const allowed = Array.isArray(roles) ? roles : [roles];

  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const userRole = req.user?.role;

    if (!userRole || !allowed.includes(userRole)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    return next();
  };
};















