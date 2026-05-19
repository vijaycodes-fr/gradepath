import { Request, Response } from "express";
import { AuthenticatedRequest } from "../../middleware/authenticate";
import {
  getAdminDashboardData,
  getFacultyDashboardData,
  getStudentDashboardData,
} from "./service";

export const studentDashboard = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  try {
    const data = await getStudentDashboardData(req.user!.id);
    return res.json(data);
  } catch (error) {
    const status = (error as any).status ?? 500;
    const message =
      error instanceof Error ? error.message : "Failed to load dashboard";
    return res.status(status).json({ message });
  }
};

export const facultyDashboard = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  try {
    const data = await getFacultyDashboardData(req.user!.id);
    return res.json(data);
  } catch (error) {
    const status = (error as any).status ?? 500;
    const message =
      error instanceof Error ? error.message : "Failed to load dashboard";
    return res.status(status).json({ message });
  }
};

export const adminDashboard = async (_req: Request, res: Response) => {
  try {
    const data = await getAdminDashboardData();
    return res.json(data);
  } catch (error) {
    const status = (error as any).status ?? 500;
    const message =
      error instanceof Error ? error.message : "Failed to load dashboard";
    return res.status(status).json({ message });
  }
};















