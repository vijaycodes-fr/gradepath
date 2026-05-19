import { Response } from "express";
import { AuthenticatedRequest } from "../../middleware/authenticate";
import { prisma } from "../../utils/prisma";

const ensureStudent = async (userId: string) => {
  const student = await prisma.student.findUnique({ where: { userId } });
  if (!student) {
    throw new Error("Student profile not found");
  }
  return student;
};

export const createCourse = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { name, code } = req.body as { name?: string; code?: string };
    if (!name || !code) {
      return res.status(400).json({ message: "Name and code are required" });
    }

    const course = await prisma.course.create({
      data: {
        name,
        code,
        facultyId: req.user!.id,
      },
    });

    return res.status(201).json(course);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to create course";
    return res.status(500).json({ message });
  }
};

export const listAllCourses = async (_req: AuthenticatedRequest, res: Response) => {
  try {
    const courses = await prisma.course.findMany({
      include: {
        faculty: { select: { id: true, email: true } },
      },
    });
    return res.json(courses);
  } catch (error) {
    return res.json([]); // Return empty if table doesn't exist
  }
};

export const enrollStudent = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { studentId, courseId } = req.body as {
      studentId?: string;
      courseId?: string;
    };

    if (!studentId || !courseId) {
      return res.status(400).json({ message: "studentId and courseId are required" });
    }

    // Verify student exists
    const student = await prisma.student.findUnique({ where: { id: studentId } });
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    // Verify course exists
    const course = await prisma.course.findUnique({ where: { id: courseId } });
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    // Create enrollment (upsert to avoid duplicates)
    const enrollment = await prisma.enrollment.upsert({
      where: { studentId_courseId: { studentId, courseId } },
      update: {},
      create: { studentId, courseId },
    });

    return res.status(201).json({ message: "Student enrolled", enrollment });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to enroll student";
    return res.status(500).json({ message });
  }
};

export const getMyCourses = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  try {
    const student = await ensureStudent(req.user!.id);
    const enrollments = await prisma.enrollment.findMany({
      where: { studentId: student.id },
      include: { course: true },
    });
    return res.json(enrollments.map((e) => e.course));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch";
    const status = message === "Student profile not found" ? 404 : 500;
    return res.status(status).json({ message });
  }
};

