import { Router } from "express";
import { Role } from "@prisma/client";
import { authenticate } from "../../middleware/authenticate";
import { authorize } from "../../middleware/authorize";
import {
  adminDashboard,
  facultyDashboard,
  studentDashboard,
} from "./controller";

const router = Router();

router.get(
  "/student",
  authenticate,
  authorize(Role.STUDENT),
  studentDashboard,
);

router.get(
  "/faculty",
  authenticate,
  authorize(Role.FACULTY),
  facultyDashboard,
);

router.get("/admin", authenticate, authorize(Role.ADMIN), adminDashboard);

// Basic summary endpoint (protected, any authenticated role)
router.get("/summary", authenticate, (_req, res) => {
  res.json({
    totalCourses: 4,
    averageScore: 82.5,
    attendance: 91.2,
  });
});

export default router;

