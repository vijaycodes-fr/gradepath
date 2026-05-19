import { Request, Response } from "express";
import { AuthenticatedRequest } from "../../middleware/authenticate";
import { prisma } from "../../utils/prisma";

/**
 * Get all contests
 */
export const getContests = async (_req: Request, res: Response) => {
  try {
    const contests = await prisma.contest.findMany({
      orderBy: {
        startTime: "desc",
      },
      select: {
        id: true,
        contestId: true,
        name: true,
        type: true,
        startTime: true,
        endTime: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return res.json(contests);
  } catch (error) {
    console.error("Error fetching contests:", error);
    return res.status(500).json({ message: "Failed to fetch contests" });
  }
};

/**
 * Get current user's LeetCode stats (for students viewing their own data)
 * Returns FLATTENED data structure for easy frontend consumption
 */
export const getMyLeetCodeStats = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  try {
    if (req.user?.role !== "STUDENT") {
      return res.status(403).json({ message: "Forbidden" });
    }

    // Find student by userId
    const student = await prisma.student.findUnique({
      where: { userId: req.user.id },
      include: {
        leetCodeStats: true,
      },
    });

    if (!student) {
      return res.status(404).json({ message: "Student profile not found" });
    }

    const stats = student.leetCodeStats as any; // Type assertion until Prisma client regenerates

    // Return FLATTENED structure (no nesting)
            return res.json({
              id: stats?.id || "",
              studentId: student.id,
              username: stats?.username || "",
              totalSolved: stats?.totalSolved ?? 0,
              easySolved: stats?.easySolved ?? 0,
              mediumSolved: stats?.mediumSolved ?? 0,
              hardSolved: stats?.hardSolved ?? 0,
              contestRating: stats?.contestRating ?? null,
              contestsAttended: stats?.contestsAttended ?? 0,
              lastContestName: stats?.lastContestName ?? null,
              lastContestDate: stats?.lastContestDate ?? null,
              lastContestStatus: stats?.lastContestStatus ?? null,
              lastContestProblemsSolved: stats?.lastContestProblemsSolved ?? null,
              lastSyncedAt: stats?.lastSyncedAt ?? stats?.updatedAt ?? null,
              createdAt: stats?.createdAt?.toISOString() || new Date().toISOString(),
              updatedAt: stats?.updatedAt?.toISOString() || new Date().toISOString(),
            });
  } catch (error) {
    console.error("Error fetching my LeetCode stats:", error);
    return res.status(500).json({ message: "Failed to fetch LeetCode stats" });
  }
};

/**
 * Get LeetCode stats for a specific student
 */
export const getStudentLeetCodeStats = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  try {
    const { studentId } = req.params;

    // Special case: "me" means current user
    if (studentId === "me") {
      return getMyLeetCodeStats(req, res);
    }

    // Verify the student exists
    const student = await prisma.student.findUnique({
      where: { id: studentId },
      include: {
        user: true,
        leetCodeStats: true,
      },
    });

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    // Check authorization: students can only view their own data
    if (req.user?.role === "STUDENT" && student.userId !== req.user.id) {
      return res.status(403).json({ message: "Forbidden" });
    }

    // Return LeetCodeStats or default values
    const stats = student.leetCodeStats || {
      id: "",
      studentId: student.id,
      username: "",
      totalSolved: 0,
      easySolved: 0,
      mediumSolved: 0,
      hardSolved: 0,
      contestRating: null,
      contestsAttended: 0,
      lastContestName: null,
      lastContestDate: null,
      lastContestStatus: null,
      lastSyncedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    return res.json(stats);
  } catch (error) {
    console.error("Error fetching student LeetCode stats:", error);
    return res.status(500).json({ message: "Failed to fetch LeetCode stats" });
  }
};

/**
 * Get contest attendance for a specific student
 */
export const getStudentAttendance = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  try {
    const { studentId } = req.params;

    // Verify the student exists
    const student = await prisma.student.findUnique({
      where: { id: studentId },
      include: {
        user: true,
      },
    });

    if (!student) {
      console.error(`Student not found for studentId: ${studentId}, userId: ${req.user?.id}`);
      return res.status(404).json({ message: `Student with ID ${studentId} not found` });
    }

    // Check authorization: students can only view their own data
    if (req.user?.role === "STUDENT" && student.userId !== req.user.id) {
      return res.status(403).json({ message: "Forbidden" });
    }

    const attendances = await prisma.contestAttendance.findMany({
      where: {
        studentId,
      },
      select: {
        id: true,
        contestId: true,
        studentId: true,
        attended: true,
        rank: true,
        score: true,
        fetchedAt: true,
        createdAt: true,
        updatedAt: true,
        contest: {
          select: {
            id: true,
            contestId: true,
            name: true,
            type: true,
            startTime: true,
            endTime: true,
          },
        },
      },
      orderBy: {
        contest: {
          startTime: "desc",
        },
      },
    });

    return res.json(attendances);
  } catch (error) {
    console.error("Error fetching student attendance:", error);
    return res.status(500).json({ message: "Failed to fetch attendance" });
  }
};

/**
 * Get contest statistics for faculty dashboard
 */
export const getContestStatistics = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  try {
    // Get faculty's section
    const faculty = await prisma.faculty.findUnique({
      where: { userId: req.user!.id },
    });

    if (!faculty) {
      return res.status(404).json({ message: "Faculty not found" });
    }

    // Get students in faculty's section
    const students = await prisma.student.findMany({
      where: {
        department: faculty.department,
        year: faculty.year,
        section: faculty.section,
      },
      select: {
        id: true,
      },
    });

    // Get recent contests (last 10)
    const contests = await prisma.contest.findMany({
      orderBy: { startTime: "desc" },
      take: 10,
      select: {
        id: true,
        contestId: true,
        name: true,
        type: true,
        startTime: true,
        endTime: true,
      },
    });

    // Calculate statistics for each contest
    const stats = await Promise.all(
      contests.map(async (contest: {
        id: string;
        contestId: string;
        name: string;
        type: string;
        startTime: Date;
        endTime: Date | null;
      }) => {
        const attendances = await prisma.contestAttendance.findMany({
          where: {
            contestId: contest.id,
            studentId: {
              in: students.map((s) => s.id),
            },
          },
        });

        const attendedCount = attendances.filter((a: { attended: boolean }) => a.attended).length;
        const totalCount = students.length;

        return {
          contest: {
            id: contest.id,
            contestId: contest.contestId,
            name: contest.name,
            type: contest.type,
            startTime: contest.startTime,
            endTime: contest.endTime,
          },
          participation: {
            attended: attendedCount,
            total: totalCount,
            percentage: totalCount > 0 ? (attendedCount / totalCount) * 100 : 0,
          },
        };
      }),
    );

    return res.json(stats);
  } catch (error) {
    console.error("Error fetching contest statistics:", error);
    return res.status(500).json({ message: "Failed to fetch statistics" });
  }
};

/**
 * Get attendance summary for faculty view
 * This endpoint provides a summary of contest participation across all students
 */
export const getAttendanceSummary = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  try {
    // Get faculty's section
    const faculty = await prisma.faculty.findUnique({
      where: { userId: req.user!.id },
    });

    if (!faculty) {
      console.error(`Faculty not found for userId: ${req.user!.id}`);
      return res.status(404).json({ 
        message: "Faculty profile not found. Please ensure your faculty profile is set up correctly." 
      });
    }

    console.log(`Fetching LeetCode summary for faculty: ${faculty.department} - Year ${faculty.year} - Section ${faculty.section}`);

    // Get students in faculty's section
    const students = await prisma.student.findMany({
      where: {
        department: faculty.department,
        year: faculty.year,
        section: faculty.section,
      },
      select: {
        id: true,
        name: true,
        registerNumber: true,
        leetCodeStats: true,
      },
    });

    console.log(`Found ${students.length} students in section ${faculty.department} - Year ${faculty.year} - Section ${faculty.section}`);

    // Calculate overall statistics
    const totalStudents = students.length;
    const studentsWithLeetCode = students.filter((s) => s.leetCodeStats !== null && s.leetCodeStats !== undefined).length;

    // If no students found, return empty but valid response
    if (totalStudents === 0) {
      return res.json({
        summary: {
          totalStudents: 0,
          studentsWithLeetCode: 0,
          studentsWithoutLeetCode: 0,
          overallParticipationRate: 0,
          totalContestsTracked: 0,
        },
        contests: [],
        studentDetails: [],
      });
    }

    // Get all contests
    const allContests = await prisma.contest.findMany({
      orderBy: { startTime: "desc" },
      take: 20, // Last 20 contests
      select: {
        id: true,
        contestId: true,
        name: true,
        type: true,
        startTime: true,
        endTime: true,
      },
    });

    // Calculate participation per contest
    const contestSummaries = await Promise.all(
      allContests.map(async (contest: {
        id: string;
        contestId: string;
        name: string;
        type: string;
        startTime: Date;
        endTime: Date | null;
      }) => {
        const attendances = await prisma.contestAttendance.findMany({
          where: {
            contestId: contest.id,
            studentId: {
              in: students.map((s) => s.id),
            },
          },
        });

        const attendedCount = attendances.filter((a: { attended: boolean }) => a.attended).length;
        const totalCount = totalStudents;

        return {
          contestId: contest.contestId,
          contestName: contest.name,
          contestType: contest.type,
          contestDate: contest.startTime,
          totalStudents: totalCount,
          participated: attendedCount,
          participationRate: totalCount > 0 ? (attendedCount / totalCount) * 100 : 0,
        };
      }),
    );

    // Calculate overall participation rate
    const overallParticipation = contestSummaries.length > 0
      ? contestSummaries.reduce((sum: number, c: { participationRate: number }) => sum + c.participationRate, 0) / contestSummaries.length
      : 0;

    // Get detailed student attendance for table view
    const studentAttendanceDetails = await Promise.all(
      students.map(async (student) => {
        const attendances = await prisma.contestAttendance.findMany({
          where: {
            studentId: student.id,
          },
          include: {
            contest: {
              select: {
                id: true,
                contestId: true,
                name: true,
                type: true,
                startTime: true,
              },
            },
          },
          orderBy: {
            contest: {
              startTime: "desc",
            },
          },
        });

        // Get LeetCodeStats for this student
        const leetCodeStats = await prisma.leetCodeStats.findUnique({
          where: { studentId: student.id },
        }) as any; // Type assertion needed until Prisma client regenerates

        return {
          studentId: student.id,
          studentName: student.name || "No Name",
          registerNumber: student.registerNumber,
          leetcodeUsername: leetCodeStats?.username || "Not set",
          totalSolved: leetCodeStats?.totalSolved || 0,
          easySolved: leetCodeStats?.easySolved || 0,
          mediumSolved: leetCodeStats?.mediumSolved || 0,
          hardSolved: leetCodeStats?.hardSolved || 0,
          contestRating: leetCodeStats?.contestRating ?? null,
          contestsAttended: leetCodeStats?.contestsAttended ?? 0,
          lastContestName: leetCodeStats?.lastContestName ?? null,
          lastContestDate: leetCodeStats?.lastContestDate ?? null,
          lastContestStatus: leetCodeStats?.lastContestStatus ?? null,
          lastContestProblemsSolved: leetCodeStats?.lastContestProblemsSolved ?? null,
          lastSyncedAt: leetCodeStats?.lastSyncedAt ?? null,
          attendances: attendances.map((a) => ({
            contestName: a.contest.name,
            contestType: a.contest.type,
            contestDate: a.contest.startTime,
            status: a.attended ? "Attended" : "Not Attended",
          })),
        };
      }),
    );

    return res.json({
      summary: {
        totalStudents,
        studentsWithLeetCode,
        studentsWithoutLeetCode: totalStudents - studentsWithLeetCode,
        overallParticipationRate: overallParticipation,
        totalContestsTracked: allContests.length,
      },
      contests: contestSummaries,
      studentDetails: studentAttendanceDetails,
    });
  } catch (error: any) {
    console.error("Error fetching attendance summary:", error);
    // Provide more detailed error message
    const errorMessage = error?.message || "Failed to fetch attendance summary";
    return res.status(500).json({ 
      message: `Error loading LeetCode data: ${errorMessage}. Please check server logs for details.` 
    });
  }
};

/**
 * Update current user's LeetCode username (for students)
 */
export const updateMyLeetCodeUsername = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  try {
    if (req.user?.role !== "STUDENT") {
      return res.status(403).json({ message: "Forbidden" });
    }

    const { username } = req.body;

    if (!username || typeof username !== "string" || username.trim().length === 0) {
      return res.status(400).json({ message: "LeetCode username is required" });
    }

    // Validate username format (alphanumeric, underscores, hyphens)
    const usernameRegex = /^[a-zA-Z0-9_-]+$/;
    if (!usernameRegex.test(username.trim())) {
      return res.status(400).json({ 
        message: "Invalid LeetCode username format. Only alphanumeric characters, underscores, and hyphens are allowed." 
      });
    }

    // Find student by userId
    const student = await prisma.student.findUnique({
      where: { userId: req.user.id },
    });

    if (!student) {
      return res.status(404).json({ message: "Student profile not found" });
    }

    // Check if LeetCodeStats already exists
    const existingStats = await prisma.leetCodeStats.findUnique({
      where: { studentId: student.id },
    });

    if (existingStats) {
      // Update existing record
      await prisma.leetCodeStats.update({
        where: { studentId: student.id },
        data: { 
          username: username.trim(),
          // Reset stats when username changes (will be synced on next sync)
          totalSolved: 0,
          easySolved: 0,
          mediumSolved: 0,
          hardSolved: 0,
          contestRating: null,
          contestsAttended: 0,
          lastContestName: null,
          lastContestDate: null,
          lastContestStatus: null,
          lastContestProblemsSolved: null,
          lastSyncedAt: null,
        },
      });
    } else {
      // Create new record
      await prisma.leetCodeStats.create({
        data: {
          studentId: student.id,
          username: username.trim(),
          totalSolved: 0,
          easySolved: 0,
          mediumSolved: 0,
          hardSolved: 0,
        },
      });
    }

    return res.json({ 
      message: "LeetCode username updated successfully",
      username: username.trim(),
    });
  } catch (error) {
    console.error("Error updating LeetCode username:", error);
    return res.status(500).json({ message: "Failed to update LeetCode username" });
  }
};

/**
 * Manual trigger for contest sync (for testing)
 */
export const manualSync = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  try {
    // Only allow faculty/admin to trigger manual sync
    if (req.user?.role !== "FACULTY" && req.user?.role !== "ADMIN") {
      return res.status(403).json({ message: "Forbidden" });
    }

    // Import sync function
    const { syncContestData } = await import("./service");

    // Run sync in background (don't wait for completion)
    syncContestData()
      .then(() => {
        console.log("Manual sync completed successfully");
      })
      .catch((error) => {
        console.error("Manual sync error:", error);
      });

    return res.json({
      message: "LeetCode sync started. This may take 1-2 minutes. Check server logs for progress.",
    });
  } catch (error) {
    console.error("Error triggering manual sync:", error);
    return res.status(500).json({ message: "Failed to trigger sync" });
  }
};

