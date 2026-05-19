import { Router } from "express";
import authRoutes from "./modules/auth/routes";
import courseRoutes from "./modules/courses/routes";
import adminRoutes from "./modules/admin/routes";
import performanceRoutes from "./modules/performance/routes";
import dashboardRoutes from "./modules/dashboard/routes";
import announcementRoutes from "./modules/announcements/routes";
import leetcodeRoutes from "./modules/leetcode/routes";

const router = Router();

router.use("/auth", authRoutes);
router.use("/courses", courseRoutes);
router.use("/admin", adminRoutes);
router.use("/", performanceRoutes);
router.use("/dashboard", dashboardRoutes);
router.use("/announcements", announcementRoutes);
router.use("/leetcode", leetcodeRoutes);

export default router;

