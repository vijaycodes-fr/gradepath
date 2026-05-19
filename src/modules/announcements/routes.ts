import { Router } from "express";
import { Role } from "@prisma/client";
import { authenticate } from "../../middleware/authenticate";
import { authorize } from "../../middleware/authorize";
import {
  createAnnouncement,
  getFacultyAnnouncements,
  deleteAnnouncement,
  getStudentAnnouncements,
  markAnnouncementComplete,
} from "./controller";

const router = Router();

// Faculty routes
router.post("/", authenticate, authorize(Role.FACULTY), createAnnouncement);
router.get("/faculty", authenticate, authorize(Role.FACULTY), getFacultyAnnouncements);
router.delete("/:id", authenticate, authorize(Role.FACULTY), deleteAnnouncement);

// Student routes
router.get("/student", authenticate, authorize(Role.STUDENT), getStudentAnnouncements);
router.patch("/:id/complete", authenticate, authorize(Role.STUDENT), markAnnouncementComplete);

export default router;

