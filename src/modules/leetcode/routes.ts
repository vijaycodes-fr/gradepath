import { Router } from "express";
import { Role } from "@prisma/client";
import { authenticate } from "../../middleware/authenticate";
import { authorize } from "../../middleware/authorize";
import {
  getContests,
  getStudentAttendance,
  getStudentLeetCodeStats,
  getMyLeetCodeStats,
  getContestStatistics,
  getAttendanceSummary,
  manualSync,
  updateMyLeetCodeUsername,
} from "./controller";

const router = Router();

// Get all contests (authenticated users)
router.get("/contests", authenticate, getContests);

// Get attendance summary for faculty view (MUST come before /attendance/:studentId to avoid route conflicts)
router.get(
  "/attendance/summary",
  authenticate,
  authorize(Role.FACULTY),
  getAttendanceSummary,
);

// Get attendance for a specific student
router.get("/attendance/:studentId", authenticate, getStudentAttendance);

// Get current user's LeetCode stats (for students) (MUST come before /stats/:studentId)
router.get("/stats/me", authenticate, getMyLeetCodeStats);

// Update current user's LeetCode username (for students)
router.put("/stats/me", authenticate, updateMyLeetCodeUsername);

// Get LeetCode stats for a specific student
router.get("/stats/:studentId", authenticate, getStudentLeetCodeStats);

// Get contest statistics (faculty only) - alternative endpoint
router.get(
  "/statistics",
  authenticate,
  authorize(Role.FACULTY),
  getContestStatistics,
);

// Manual sync trigger (faculty/admin only)
router.post(
  "/sync",
  authenticate,
  authorize([Role.FACULTY, Role.ADMIN]),
  manualSync,
);

export default router;

