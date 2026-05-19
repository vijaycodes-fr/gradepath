import { Router } from "express";
import { Role } from "@prisma/client";
import { authenticate } from "../../middleware/authenticate";
import { authorize } from "../../middleware/authorize";
import {
  addOrUpdateAttendance,
  addOrUpdateMark,
  addOrUpdateMarksBulk,
  adminAttendance,
  adminMarks,
  getMyAttendance,
  getMyMarks,
  getMyStudents,
  getSectionMarks,
  getSectionAttendance,
  addStudentToSection,
  removeStudentFromSection,
} from "./controller";

const router = Router();

// Faculty - manage their section
router.get("/faculty/students", authenticate, authorize(Role.FACULTY), getMyStudents);
router.post("/faculty/students", authenticate, authorize(Role.FACULTY), addStudentToSection);
router.delete("/faculty/students/:studentId", authenticate, authorize(Role.FACULTY), removeStudentFromSection);
router.get("/faculty/marks", authenticate, authorize(Role.FACULTY), getSectionMarks);
router.get("/faculty/attendance", authenticate, authorize(Role.FACULTY), getSectionAttendance);
router.post("/marks", authenticate, authorize(Role.FACULTY), addOrUpdateMark);
router.post("/marks/bulk", authenticate, authorize(Role.FACULTY), addOrUpdateMarksBulk);
router.post("/attendance", authenticate, authorize(Role.FACULTY), addOrUpdateAttendance);

// Student
router.get("/me/marks", authenticate, authorize(Role.STUDENT), getMyMarks);
router.get("/me/attendance", authenticate, authorize(Role.STUDENT), getMyAttendance);

// Admin
router.get("/admin/marks", authenticate, authorize(Role.ADMIN), adminMarks);
router.get("/admin/attendance", authenticate, authorize(Role.ADMIN), adminAttendance);

export default router;

