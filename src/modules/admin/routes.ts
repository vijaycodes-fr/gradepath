import { Router } from "express";
import { Role } from "@prisma/client";
import { authenticate } from "../../middleware/authenticate";
import { authorize } from "../../middleware/authorize";
import { prisma } from "../../utils/prisma";

const router = Router();

router.get(
  "/users",
  authenticate,
  authorize(Role.ADMIN),
  async (_req, res) => {
    const users = await prisma.user.findMany({
      select: { id: true, email: true, role: true, createdAt: true },
      orderBy: { createdAt: "desc" },
    });
    res.json(users);
  },
);

router.get(
  "/courses",
  authenticate,
  authorize(Role.ADMIN),
  async (_req, res) => {
    try {
      const courses = await prisma.course.findMany({
        include: { faculty: { select: { id: true, email: true, role: true } } },
      });
      res.json(courses);
    } catch {
      res.json([]);
    }
  },
);

// Database sync endpoint - creates missing tables
router.post("/sync-db", async (_req, res) => {
  try {
    // Create Faculty table
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "Faculty" (
        "id" TEXT NOT NULL PRIMARY KEY,
        "userId" TEXT NOT NULL UNIQUE REFERENCES "User"("id"),
        "name" TEXT,
        "department" TEXT NOT NULL,
        "year" INTEGER NOT NULL,
        "section" TEXT NOT NULL,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await prisma.$executeRawUnsafe(`
      CREATE INDEX IF NOT EXISTS "Faculty_dept_year_section_idx" ON "Faculty"("department", "year", "section")
    `);

    // Create Course table
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "Course" (
        "id" TEXT NOT NULL PRIMARY KEY,
        "name" TEXT NOT NULL,
        "code" TEXT NOT NULL UNIQUE,
        "facultyId" TEXT NOT NULL REFERENCES "User"("id"),
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await prisma.$executeRawUnsafe(`
      CREATE INDEX IF NOT EXISTS "Course_facultyId_idx" ON "Course"("facultyId")
    `);

    // Create Enrollment table
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "Enrollment" (
        "id" TEXT NOT NULL PRIMARY KEY,
        "studentId" TEXT NOT NULL REFERENCES "Student"("id"),
        "courseId" TEXT NOT NULL REFERENCES "Course"("id"),
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        UNIQUE("studentId", "courseId")
      )
    `);

    await prisma.$executeRawUnsafe(`
      CREATE INDEX IF NOT EXISTS "Enrollment_courseId_idx" ON "Enrollment"("courseId")
    `);

    // Drop old Mark table constraints if they exist and recreate
    try {
      await prisma.$executeRawUnsafe(`DROP TABLE IF EXISTS "Mark" CASCADE`);
    } catch { /* ignore */ }

    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "Mark" (
        "id" TEXT NOT NULL PRIMARY KEY,
        "studentId" TEXT NOT NULL REFERENCES "Student"("id"),
        "courseId" TEXT REFERENCES "Course"("id"),
        "subject" TEXT,
        "internalMarks" INTEGER NOT NULL,
        "externalMarks" INTEGER NOT NULL,
        "totalMarks" INTEGER NOT NULL,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        UNIQUE("studentId", "subject")
      )
    `);

    await prisma.$executeRawUnsafe(`
      CREATE INDEX IF NOT EXISTS "Mark_studentId_idx" ON "Mark"("studentId")
    `);

    // Drop old Attendance table and recreate with subject
    try {
      await prisma.$executeRawUnsafe(`DROP TABLE IF EXISTS "Attendance" CASCADE`);
    } catch { /* ignore */ }

    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "Attendance" (
        "id" TEXT NOT NULL PRIMARY KEY,
        "studentId" TEXT NOT NULL REFERENCES "Student"("id"),
        "courseId" TEXT REFERENCES "Course"("id"),
        "subject" TEXT,
        "totalClasses" INTEGER NOT NULL DEFAULT 0,
        "attendedClasses" INTEGER NOT NULL DEFAULT 0,
        "percentage" DOUBLE PRECISION DEFAULT 0,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        UNIQUE("studentId", "subject")
      )
    `);

    await prisma.$executeRawUnsafe(`
      CREATE INDEX IF NOT EXISTS "Attendance_studentId_idx" ON "Attendance"("studentId")
    `);

    // Add name column to Student if not exists
    await prisma.$executeRawUnsafe(`
      ALTER TABLE "Student" ADD COLUMN IF NOT EXISTS "name" TEXT
    `);

    // Create Announcement table
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "Announcement" (
        "id" TEXT NOT NULL PRIMARY KEY,
        "title" TEXT NOT NULL,
        "description" TEXT,
        "link" TEXT NOT NULL,
        "facultyId" TEXT NOT NULL REFERENCES "Faculty"("id"),
        "department" TEXT NOT NULL,
        "year" INTEGER NOT NULL,
        "section" TEXT NOT NULL,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "expiresAt" TIMESTAMP(3)
      )
    `);

    await prisma.$executeRawUnsafe(`
      CREATE INDEX IF NOT EXISTS "Announcement_section_idx" ON "Announcement"("department", "year", "section")
    `);

    // Create StudentLinkStatus table
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "StudentLinkStatus" (
        "id" TEXT NOT NULL PRIMARY KEY,
        "studentId" TEXT NOT NULL REFERENCES "Student"("id"),
        "announcementId" TEXT NOT NULL REFERENCES "Announcement"("id"),
        "completed" BOOLEAN NOT NULL DEFAULT false,
        "completedAt" TIMESTAMP(3),
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        UNIQUE("studentId", "announcementId")
      )
    `);

    await prisma.$executeRawUnsafe(`
      CREATE INDEX IF NOT EXISTS "StudentLinkStatus_announcementId_idx" ON "StudentLinkStatus"("announcementId")
    `);

    res.json({ message: "Database synced successfully" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Sync failed";
    res.status(500).json({ message, error: String(error) });
  }
});

export default router;

