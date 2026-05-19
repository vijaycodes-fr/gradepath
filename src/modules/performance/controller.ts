import { Role } from "@prisma/client";
import { Request, Response } from "express";
import { AuthenticatedRequest } from "../../middleware/authenticate";
import { prisma } from "../../utils/prisma";

const requireStudentProfile = async (userId: string) => {
  const student = await prisma.student.findUnique({ where: { userId } });
  if (!student) throw new Error("Student profile not found");
  return student;
};

const requireFacultyProfile = async (userId: string) => {
  try {
    const faculty = await prisma.faculty.findUnique({ where: { userId } });
    if (!faculty) throw new Error("Faculty profile not found");
    return faculty;
  } catch {
    throw new Error("Faculty profile not found");
  }
};

// Verify faculty can access student (same section)
const verifyFacultyCanAccessStudent = async (facultyId: string, studentId: string) => {
  const faculty = await requireFacultyProfile(facultyId);
  const student = await prisma.student.findUnique({ where: { id: studentId } });
  
  if (!student) {
    const err = new Error("Student not found");
    (err as any).status = 404;
    throw err;
  }

  // Check if faculty's section matches student's section
  if (
    faculty.department !== student.department ||
    faculty.year !== student.year ||
    faculty.section !== student.section
  ) {
    const err = new Error("You can only manage students in your section");
    (err as any).status = 403;
    throw err;
  }

  return { faculty, student };
};

// Predefined subjects for CSE Year 2
const CSE_SUBJECTS = [
  "Machine Learning",
  "Advanced Java Programming",
  "Aptitude",
  "Cyber Security",
  "Software Engineering",
  "Theory of Computation",
  "Computer Networks",
] as const;

export const addOrUpdateMark = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  try {
    const { studentId, subject, internalMarks, externalMarks } =
      req.body as {
        studentId?: string;
        subject?: string;
        internalMarks?: number;
        externalMarks?: number;
      };

    if (
      !studentId ||
      !subject ||
      internalMarks === undefined ||
      externalMarks === undefined
    ) {
      return res.status(400).json({
        message: "studentId, subject, internalMarks, externalMarks are required",
      });
    }

    // Verify faculty can access this student (same section)
    await verifyFacultyCanAccessStudent(req.user!.id, studentId);

    const totalMarks = Number(internalMarks) + Number(externalMarks);

    // Use subject-based marks (not course-based)
    const existingMark = await prisma.mark.findFirst({
      where: { studentId, subject },
    });

    let mark;
    if (existingMark) {
      mark = await prisma.mark.update({
        where: { id: existingMark.id },
        data: { internalMarks, externalMarks, totalMarks },
      });
    } else {
      mark = await prisma.mark.create({
        data: { 
          studentId, 
          subject,
          internalMarks, 
          externalMarks, 
          totalMarks,
        },
      });
    }

    return res.status(201).json(mark);
  } catch (error) {
    const status = (error as any).status ?? 500;
    const message = error instanceof Error ? error.message : "Failed to save mark";
    return res.status(status).json({ message });
  }
};

// Valid assessment types
const VALID_ASSESSMENT_TYPES = [
  "IA-1",
  "IA-2",
  "IA-3",
  "Model Exam",
  "Semester Exam",
  "Internal",
] as const;

// Bulk marks submission - all 7 subjects at once (Assessment-based)
export const addOrUpdateMarksBulk = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  try {
    const { studentId, assessmentType, subjects } = req.body as {
      studentId?: string;
      assessmentType?: string;
      subjects?: Array<{
        name: string;
        marks: number;
      }>;
    };

    if (!studentId || !subjects || !assessmentType) {
      return res.status(400).json({
        message: "studentId, assessmentType, and subjects array are required",
      });
    }

    // Verify faculty can access this student (same section)
    await verifyFacultyCanAccessStudent(req.user!.id, studentId);

    // Validate assessment type
    if (!VALID_ASSESSMENT_TYPES.includes(assessmentType as any)) {
      return res.status(400).json({
        message: `Invalid assessment type. Must be one of: ${VALID_ASSESSMENT_TYPES.join(", ")}`,
      });
    }

    // Validate exactly 7 subjects
    if (subjects.length !== 7) {
      return res.status(400).json({
        message: `Exactly 7 subjects are required. Received ${subjects.length} subjects.`,
      });
    }

    // Validate all subject names match predefined list
    const receivedSubjects = subjects.map((s) => s.name).sort();
    const expectedSubjects = (CSE_SUBJECTS as readonly string[]).slice().sort();

    const missingSubjects = expectedSubjects.filter(
      (subj) => !receivedSubjects.includes(subj)
    );
    const extraSubjects = receivedSubjects.filter(
      (subj) => !expectedSubjects.includes(subj)
    );

    if (missingSubjects.length > 0 || extraSubjects.length > 0) {
      return res.status(400).json({
        message: `Invalid subjects. Missing: ${missingSubjects.join(", ") || "none"}. Extra: ${extraSubjects.join(", ") || "none"}.`,
      });
    }

    // Determine max marks based on assessment type
    const maxMarks = assessmentType === "Model Exam" || assessmentType === "Semester Exam" ? 100 : 50;

    // Validate marks ranges
    for (const subject of subjects) {
      if (subject.marks < 0 || subject.marks > maxMarks) {
        return res.status(400).json({
          message: `Marks for ${subject.name} are out of range. Must be between 0 and ${maxMarks} for ${assessmentType}.`,
        });
      }
    }

    // Use transaction to ensure all marks are saved atomically
    const result = await prisma.$transaction(async (tx) => {
      const marks = [];
      for (const subject of subjects) {
        // Check if mark exists for this student, subject, and assessment type
        const existing = await tx.mark.findFirst({
          where: {
            studentId,
            subject: subject.name,
            assessmentType,
          },
        });

        if (existing) {
          // Update existing mark
          marks.push(
            await tx.mark.update({
              where: { id: existing.id },
              data: {
                marks: subject.marks,
                totalMarks: subject.marks, // For backward compatibility
                internalMarks: assessmentType === "Model Exam" || assessmentType === "Semester Exam" ? 0 : subject.marks,
                externalMarks: assessmentType === "Model Exam" || assessmentType === "Semester Exam" ? subject.marks : 0,
              },
            })
          );
        } else {
          // Create new mark
          marks.push(
            await tx.mark.create({
              data: {
                studentId,
                subject: subject.name,
                assessmentType,
                marks: subject.marks,
                totalMarks: subject.marks, // For backward compatibility
                internalMarks: assessmentType === "Model Exam" || assessmentType === "Semester Exam" ? 0 : subject.marks,
                externalMarks: assessmentType === "Model Exam" || assessmentType === "Semester Exam" ? subject.marks : 0,
              },
            })
          );
        }
      }
      return marks;
    });

    return res.status(201).json({
      message: `${assessmentType} marks saved successfully for all subjects.`,
      marks: result,
      count: result.length,
    });
  } catch (error) {
    const status = (error as any).status ?? 500;
    const message = error instanceof Error ? error.message : "Failed to save marks";
    return res.status(status).json({ message });
  }
};

// Mark attendance for a specific day
export const addOrUpdateAttendance = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  try {
    const { studentId, subject, date, present } =
      req.body as {
        studentId?: string;
        subject?: string;
        date?: string; // ISO date string (YYYY-MM-DD)
        present?: boolean;
      };

    if (!studentId || !subject || !date || present === undefined) {
      return res.status(400).json({
        message: "studentId, subject, date (YYYY-MM-DD), and present (boolean) are required",
      });
    }

    // Verify faculty can access this student (same section)
    await verifyFacultyCanAccessStudent(req.user!.id, studentId);

    // Parse and normalize date (set to start of day)
    const attendanceDate = new Date(date);
    attendanceDate.setHours(0, 0, 0, 0);

    // Check if it's a working day (Monday-Saturday)
    const dayOfWeek = attendanceDate.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
    if (dayOfWeek === 0) {
      return res.status(400).json({
        message: "Attendance can only be marked for Monday-Saturday (working days)",
      });
    }

    // Upsert attendance (create or update)
    const attendance = await prisma.attendance.upsert({
      where: {
        studentId_subject_date: {
          studentId,
          subject,
          date: attendanceDate,
        },
      },
      update: {
        present,
      },
      create: {
        studentId,
        subject,
        date: attendanceDate,
        present,
      },
    });

    return res.status(201).json({
      ...attendance,
      date: attendance.date.toISOString().split('T')[0], // Return as YYYY-MM-DD
    });
  } catch (error) {
    const status = (error as any).status ?? 500;
    const message =
      error instanceof Error ? error.message : "Failed to save attendance";
    return res.status(status).json({ message });
  }
};

export const getMyMarks = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const student = await requireStudentProfile(req.user!.id);
    const assessmentType = req.query.assessmentType as string | undefined;
    
    const where: any = { studentId: student.id };
    if (assessmentType) {
      where.assessmentType = assessmentType;
    }
    
    const marks = await prisma.mark.findMany({
      where,
      include: { course: true },
      orderBy: [
        { assessmentType: "asc" },
        { subject: "asc" },
        { updatedAt: "desc" },
      ],
    });
    
    return res.json(
      marks.map((m) => ({
        id: m.id,
        studentId: m.studentId,
        subject: m.subject,
        assessmentType: m.assessmentType,
        courseId: m.courseId,
        courseName: m.course?.name || m.subject || "Unknown",
        internalMarks: m.internalMarks,
        externalMarks: m.externalMarks,
        totalMarks: m.totalMarks,
        marks: m.marks ?? m.totalMarks,
        updatedAt: m.updatedAt,
      })),
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch";
    const status = message === "Student profile not found" ? 404 : 500;
    return res.status(status).json({ message });
  }
};

// Helper: Calculate attendance statistics for a date range
const calculateAttendanceStats = (
  attendanceRecords: Array<{ date: Date; present: boolean }>,
  startDate: Date,
  endDate: Date,
) => {
  // Count working days (Monday-Saturday) in range
  let totalWorkingDays = 0;
  let presentDays = 0;
  let absentDays = 0;
  
  const currentDate = new Date(startDate);
  const attendanceMap = new Map<string, boolean>();
  
  // Create map of attendance records
  attendanceRecords.forEach((record) => {
    const dateStr = record.date.toISOString().split('T')[0];
    attendanceMap.set(dateStr, record.present);
  });
  
  // Iterate through each day in range
  while (currentDate <= endDate) {
    const dayOfWeek = currentDate.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
    
    // Only count Monday-Saturday (working days)
    if (dayOfWeek >= 1 && dayOfWeek <= 6) {
      totalWorkingDays++;
      const dateStr = currentDate.toISOString().split('T')[0];
      const isPresent = attendanceMap.get(dateStr);
      
      if (isPresent === true) {
        presentDays++;
      } else if (isPresent === false) {
        absentDays++;
      }
      // If not marked, it's neither present nor absent (not counted)
    }
    
    currentDate.setDate(currentDate.getDate() + 1);
  }
  
  const percentage = totalWorkingDays > 0 
    ? Math.round((presentDays / totalWorkingDays) * 100) 
    : 0;
  
  return {
    totalWorkingDays,
    presentDays,
    absentDays,
    percentage,
  };
};

export const getMyAttendance = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  try {
    const student = await requireStudentProfile(req.user!.id);
    
    // Get date range (default: current week, or from query params)
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay() + 1); // Monday
    startOfWeek.setHours(0, 0, 0, 0);
    
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 5); // Saturday
    endOfWeek.setHours(23, 59, 59, 999);
    
    // Fetch all attendance records for this student
    const attendance = await prisma.attendance.findMany({
      where: { 
        studentId: student.id,
        date: {
          gte: startOfWeek,
          lte: endOfWeek,
        },
      },
      orderBy: { date: "desc" },
    });
    
    // Group by subject
    const bySubject = new Map<string, Array<{ date: Date; present: boolean }>>();
    attendance.forEach((a) => {
      if (!bySubject.has(a.subject)) {
        bySubject.set(a.subject, []);
      }
      bySubject.get(a.subject)!.push({ date: a.date, present: a.present });
    });
    
    // Calculate stats per subject
    const result = Array.from(bySubject.entries()).map(([subject, records]) => {
      const stats = calculateAttendanceStats(records, startOfWeek, endOfWeek);
      return {
        subject,
        ...stats,
        records: records.map((r) => ({
          date: r.date.toISOString().split('T')[0],
          present: r.present,
        })),
      };
    });
    
    return res.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch";
    const status = message === "Student profile not found" ? 404 : 500;
    return res.status(status).json({ message });
  }
};

export const adminMarks = async (_req: Request, res: Response) => {
  const marks = await prisma.mark.findMany({
    include: {
      course: { select: { id: true, name: true, code: true } },
      student: { select: { id: true, registerNumber: true } },
    },
    orderBy: { updatedAt: "desc" },
  });
  return res.json(marks);
};

export const adminAttendance = async (_req: Request, res: Response) => {
  try {
    const attendance = await prisma.attendance.findMany({
      include: {
        student: { select: { id: true, registerNumber: true, name: true } },
      },
      orderBy: { date: "desc" },
    });
    return res.json(
      attendance.map((a) => ({
        id: a.id,
        studentId: a.studentId,
        registerNumber: a.student.registerNumber,
        studentName: a.student.name,
        subject: a.subject,
        date: a.date.toISOString().split('T')[0],
        present: a.present,
        createdAt: a.createdAt,
      })),
    );
  } catch {
    return res.json([]);
  }
};

// Faculty: Get all students in my section
export const getMyStudents = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const faculty = await requireFacultyProfile(req.user!.id);
    
    const students = await prisma.student.findMany({
      where: {
        department: faculty.department,
        year: faculty.year,
        section: faculty.section,
      },
      orderBy: { registerNumber: "asc" },
    });

    return res.json({
      section: `${faculty.department} - Year ${faculty.year} - Section ${faculty.section}`,
      studentCount: students.length,
      students: students.map((s) => ({
        id: s.id,
        registerNumber: s.registerNumber,
        name: s.name || "—",
        department: s.department,
        year: s.year,
        section: s.section,
      })),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch students";
    const status = message === "Faculty profile not found" ? 404 : 500;
    return res.status(status).json({ message });
  }
};

// Faculty: Get marks for all students in my section
export const getSectionMarks = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const faculty = await requireFacultyProfile(req.user!.id);
    
    const students = await prisma.student.findMany({
      where: {
        department: faculty.department,
        year: faculty.year,
        section: faculty.section,
      },
      include: {
        marks: {
          orderBy: [
            { assessmentType: "asc" },
            { subject: "asc" },
          ],
        },
      },
      orderBy: { registerNumber: "asc" },
    });

    return res.json(
      students.map((s) => ({
        studentId: s.id,
        registerNumber: s.registerNumber,
        name: s.name || "—",
        marks: s.marks.map((m) => ({
          id: m.id,
          subject: m.subject,
          assessmentType: m.assessmentType,
          internalMarks: m.internalMarks,
          externalMarks: m.externalMarks,
          totalMarks: m.totalMarks,
          marks: m.marks ?? m.totalMarks,
          updatedAt: m.updatedAt,
        })),
      })),
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch marks";
    return res.status(500).json({ message });
  }
};

// Faculty: Get attendance for all students in my section
export const getSectionAttendance = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const faculty = await requireFacultyProfile(req.user!.id);
    
    // Get date range (default: current week)
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay() + 1); // Monday
    startOfWeek.setHours(0, 0, 0, 0);
    
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 5); // Saturday
    endOfWeek.setHours(23, 59, 59, 999);
    
    const students = await prisma.student.findMany({
      where: {
        department: faculty.department,
        year: faculty.year,
        section: faculty.section,
      },
      include: {
        attendance: {
          where: {
            date: {
              gte: startOfWeek,
              lte: endOfWeek,
            },
          },
        },
      },
      orderBy: { registerNumber: "asc" },
    });

    return res.json(
      students.map((s) => {
        // Group attendance by subject
        const bySubject = new Map<string, Array<{ date: Date; present: boolean }>>();
        s.attendance.forEach((a) => {
          if (!bySubject.has(a.subject)) {
            bySubject.set(a.subject, []);
          }
          bySubject.get(a.subject)!.push({ date: a.date, present: a.present });
        });
        
        // Calculate stats per subject
        const attendanceBySubject = Array.from(bySubject.entries()).map(([subject, records]) => {
          const stats = calculateAttendanceStats(records, startOfWeek, endOfWeek);
          return {
            subject,
            ...stats,
            records: records.map((r) => ({
              date: r.date.toISOString().split('T')[0],
              present: r.present,
            })),
          };
        });
        
        return {
          studentId: s.id,
          registerNumber: s.registerNumber,
          name: s.name || "—",
          attendance: attendanceBySubject,
        };
      }),
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch attendance";
    return res.status(500).json({ message });
  }
};

// Generate default password from register number
const generateDefaultPassword = (registerNumber: string): string => {
  // Password format: first 4 chars of register number + "@clg" + last 2 chars
  const prefix = registerNumber.slice(0, 4).toUpperCase();
  const suffix = registerNumber.slice(-2);
  return `${prefix}@clg${suffix}`;
};

// Faculty: Add a new student to their section
export const addStudentToSection = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const faculty = await requireFacultyProfile(req.user!.id);
    const { registerNumber, name, email, password } = req.body as {
      registerNumber?: string;
      name?: string;
      email?: string;
      password?: string;
    };

    if (!registerNumber || !email) {
      return res.status(400).json({ 
        message: "registerNumber and email are required" 
      });
    }

    // Use provided password or auto-generate from register number
    const finalPassword = password || generateDefaultPassword(registerNumber);

    // Check if register number already exists
    const existingStudent = await prisma.student.findUnique({
      where: { registerNumber },
    });
    if (existingStudent) {
      return res.status(409).json({ message: "Register number already exists" });
    }

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });
    if (existingUser) {
      return res.status(409).json({ message: "Email already in use" });
    }

    // Hash password
    const bcrypt = require("bcrypt");
    const passwordHash = await bcrypt.hash(finalPassword, 10);

    // Create user and student in transaction
    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email,
          passwordHash,
          role: "STUDENT",
        },
      });

      const student = await tx.student.create({
        data: {
          userId: user.id,
          registerNumber,
          name: name || null,
          department: faculty.department,
          year: faculty.year,
          section: faculty.section,
        },
      });

      return { user, student };
    });

    return res.status(201).json({
      message: "Student added successfully",
      student: {
        id: result.student.id,
        registerNumber: result.student.registerNumber,
        name: result.student.name,
        email: result.user.email,
        department: result.student.department,
        year: result.student.year,
        section: result.student.section,
      },
      // Return the password so faculty can share with student
      credentials: {
        email: result.user.email,
        password: finalPassword,
        note: "Share these credentials with the student. They can change password after first login.",
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to add student";
    return res.status(500).json({ message });
  }
};

// Faculty: Remove a student from their section
export const removeStudentFromSection = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const faculty = await requireFacultyProfile(req.user!.id);
    const { studentId } = req.params;

    // Verify the student exists and is in faculty's section
    const student = await prisma.student.findUnique({
      where: { id: studentId },
    });

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    if (
      student.department !== faculty.department ||
      student.year !== faculty.year ||
      student.section !== faculty.section
    ) {
      return res.status(403).json({ 
        message: "You can only remove students from your section" 
      });
    }

    // Delete student's marks and attendance first, then student, then user
    await prisma.$transaction(async (tx) => {
      // Delete related records
      await tx.mark.deleteMany({ where: { studentId } });
      await tx.attendance.deleteMany({ where: { studentId } });
      await tx.enrollment.deleteMany({ where: { studentId } });
      
      // Delete student
      const deletedStudent = await tx.student.delete({ where: { id: studentId } });
      
      // Delete user
      await tx.user.delete({ where: { id: deletedStudent.userId } });
    });

    return res.json({ message: "Student removed successfully" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to remove student";
    return res.status(500).json({ message });
  }
};

