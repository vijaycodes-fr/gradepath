import { Router, Response } from "express";
import { Role } from "@prisma/client";
import { login, register } from "./controller";
import {
  AuthenticatedRequest,
  authenticate,
} from "../../middleware/authenticate";
import { authorize } from "../../middleware/authorize";
import { prisma } from "../../utils/prisma";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", authenticate, (req: AuthenticatedRequest, res: Response) =>
  res.json(req.user),
);
router.get(
  "/admin-only",
  authenticate,
  authorize(Role.ADMIN),
  (req: AuthenticatedRequest, res: Response) =>
    res.json({ message: "Admin access granted", user: req.user }),
);

// Endpoint for STUDENT users to create/update student profile
router.post(
  "/complete-profile",
  authenticate,
  authorize(Role.STUDENT),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user!.id;
      const { department, year, section } = req.body as {
        department?: string;
        year?: number;
        section?: string;
      };

      // Check if student profile already exists
      const existing = await prisma.student.findUnique({
        where: { userId },
      });

      if (existing) {
        // Update existing profile
        const updated = await prisma.student.update({
          where: { userId },
          data: {
            department: department || existing.department,
            year: year || existing.year,
            section: section || existing.section,
          },
        });
        return res.json({ message: "Profile updated", student: updated });
      }

      // Generate unique register number
      const yearStr = new Date().getFullYear().toString().slice(-2);
      const random = Math.random().toString(36).substring(2, 8).toUpperCase();
      const registerNumber = `STU${yearStr}${random}`;

      const student = await prisma.student.create({
        data: {
          userId,
          registerNumber,
          department: department || "Unassigned",
          year: year || 1,
          section: section || "A",
        },
      });

      return res.status(201).json({ message: "Profile created", student });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to create profile";
      return res.status(500).json({ message });
    }
  },
);

// Endpoint for FACULTY users to create/update their section assignment
router.post(
  "/faculty-profile",
  authenticate,
  authorize(Role.FACULTY),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user!.id;
      const { name, department, year, section } = req.body as {
        name?: string;
        department?: string;
        year?: number;
        section?: string;
      };

      if (!department || !year || !section) {
        return res.status(400).json({ 
          message: "department, year, and section are required" 
        });
      }

      // Upsert faculty profile
      const faculty = await prisma.faculty.upsert({
        where: { userId },
        update: { name, department, year, section },
        create: {
          userId,
          name: name || req.user!.email.split("@")[0],
          department,
          year,
          section,
        },
      });

      return res.status(201).json({ 
        message: "Faculty profile saved", 
        faculty,
        assignedSection: `${department} - Year ${year} - Section ${section}`,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to save profile";
      return res.status(500).json({ message });
    }
  },
);

export default router;

