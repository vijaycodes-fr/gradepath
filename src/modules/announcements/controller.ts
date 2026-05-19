import { Response } from "express";
import { AuthenticatedRequest } from "../../middleware/authenticate";
import { prisma } from "../../utils/prisma";

const requireFacultyProfile = async (userId: string) => {
  const faculty = await prisma.faculty.findUnique({ where: { userId } });
  if (!faculty) throw new Error("Faculty profile not found");
  return faculty;
};

const requireStudentProfile = async (userId: string) => {
  const student = await prisma.student.findUnique({ where: { userId } });
  if (!student) throw new Error("Student profile not found");
  return student;
};

// Faculty: Create a new announcement/link
export const createAnnouncement = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const faculty = await requireFacultyProfile(req.user!.id);
    const { title, description, link, expiresAt } = req.body as {
      title?: string;
      description?: string;
      link?: string;
      expiresAt?: string;
    };

    if (!title || !link) {
      return res.status(400).json({ message: "title and link are required" });
    }

    const announcement = await prisma.announcement.create({
      data: {
        title,
        description: description || null,
        link,
        facultyId: faculty.id,
        department: faculty.department,
        year: faculty.year,
        section: faculty.section,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
      },
    });

    return res.status(201).json({
      message: "Announcement created",
      announcement,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create announcement";
    return res.status(500).json({ message });
  }
};

// Faculty: Get all announcements for their section
export const getFacultyAnnouncements = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const faculty = await requireFacultyProfile(req.user!.id);

    // Check if announcement table exists
    let announcements: any[] = [];
    let studentCount = 0;

    try {
      announcements = await (prisma as any).announcement.findMany({
        where: {
          department: faculty.department,
          year: faculty.year,
          section: faculty.section,
        },
        include: {
          statuses: {
            select: {
              studentId: true,
              completed: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      });

      studentCount = await prisma.student.count({
        where: {
          department: faculty.department,
          year: faculty.year,
          section: faculty.section,
        },
      });
    } catch (e) {
      // Table doesn't exist yet - return empty array
      console.log("Announcement table not available:", (e as Error).message);
      return res.json([]);
    }

    return res.json(
      announcements.map((a: any) => ({
        id: a.id,
        title: a.title,
        description: a.description,
        link: a.link,
        createdAt: a.createdAt,
        expiresAt: a.expiresAt,
        completedCount: a.statuses?.filter((s: any) => s.completed).length || 0,
        totalStudents: studentCount,
        statuses: a.statuses || [],
      })),
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch announcements";
    return res.status(500).json({ message });
  }
};

// Faculty: Delete an announcement
export const deleteAnnouncement = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const faculty = await requireFacultyProfile(req.user!.id);
    const { id } = req.params;

    const announcement = await prisma.announcement.findUnique({ where: { id } });
    if (!announcement) {
      return res.status(404).json({ message: "Announcement not found" });
    }

    if (announcement.facultyId !== faculty.id) {
      return res.status(403).json({ message: "You can only delete your own announcements" });
    }

    // Delete statuses first, then announcement
    await prisma.$transaction([
      prisma.studentLinkStatus.deleteMany({ where: { announcementId: id } }),
      prisma.announcement.delete({ where: { id } }),
    ]);

    return res.json({ message: "Announcement deleted" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to delete announcement";
    return res.status(500).json({ message });
  }
};

// Student: Get all announcements for their section
export const getStudentAnnouncements = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const student = await requireStudentProfile(req.user!.id);

    const announcements = await prisma.announcement.findMany({
      where: {
        department: student.department,
        year: student.year,
        section: student.section,
      },
      include: {
        faculty: {
          select: { name: true },
        },
        statuses: {
          where: { studentId: student.id },
          select: { completed: true, completedAt: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return res.json(
      announcements.map((a) => ({
        id: a.id,
        title: a.title,
        description: a.description,
        link: a.link,
        postedBy: a.faculty?.name || "Faculty",
        createdAt: a.createdAt,
        expiresAt: a.expiresAt,
        completed: a.statuses[0]?.completed || false,
        completedAt: a.statuses[0]?.completedAt || null,
      })),
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch announcements";
    return res.status(500).json({ message });
  }
};

// Student: Mark announcement as completed
export const markAnnouncementComplete = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const student = await requireStudentProfile(req.user!.id);
    const { id } = req.params;
    const { completed } = req.body as { completed?: boolean };

    // Verify announcement exists and is for student's section
    const announcement = await prisma.announcement.findUnique({ where: { id } });
    if (!announcement) {
      return res.status(404).json({ message: "Announcement not found" });
    }

    if (
      announcement.department !== student.department ||
      announcement.year !== student.year ||
      announcement.section !== student.section
    ) {
      return res.status(403).json({ message: "This announcement is not for your section" });
    }

    const status = await prisma.studentLinkStatus.upsert({
      where: {
        studentId_announcementId: {
          studentId: student.id,
          announcementId: id,
        },
      },
      update: {
        completed: completed ?? true,
        completedAt: completed ? new Date() : null,
      },
      create: {
        studentId: student.id,
        announcementId: id,
        completed: completed ?? true,
        completedAt: completed ? new Date() : null,
      },
    });

    return res.json({
      message: completed ? "Marked as completed" : "Marked as pending",
      status,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update status";
    return res.status(500).json({ message });
  }
};

