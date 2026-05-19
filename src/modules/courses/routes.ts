import { Router } from "express";
import { Role } from "@prisma/client";
import { authenticate } from "../../middleware/authenticate";
import { authorize } from "../../middleware/authorize";
import { createCourse, getMyCourses, enrollStudent, listAllCourses } from "./controller";

const router = Router();

// Faculty actions
router.post("/", authenticate, authorize(Role.FACULTY), createCourse);

// Enroll student in course (Faculty or Admin)
router.post(
  "/enroll",
  authenticate,
  authorize([Role.FACULTY, Role.ADMIN]),
  enrollStudent,
);

// List all courses (for enrollment selection)
router.get("/", authenticate, listAllCourses);

// Student views their enrolled courses
router.get("/me", authenticate, authorize(Role.STUDENT), getMyCourses);

export default router;

