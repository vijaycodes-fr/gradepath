import { Role } from "@prisma/client";
import { prisma } from "../../utils/prisma";
import { computeCgpa, computeGpa, courseGpa } from "./gpa";

const ATTENDANCE_THRESHOLD = 75;

export const getStudentDashboardData = async (userId: string) => {
  // First check if student profile exists
  const student = await prisma.student.findUnique({
    where: { userId },
  });
  
  if (!student) {
    const err = new Error("Student profile not found");
    (err as any).status = 404;
    throw err;
  }

  // Try to get enrollments, marks, and attendance - handle missing tables gracefully
  let enrollments: any[] = [];
  let marks: any[] = [];
  let attendance: any[] = [];

  try {
    enrollments = await prisma.enrollment.findMany({
      where: { studentId: student.id },
      include: { course: true },
    });
  } catch {
    console.log("Enrollment table not available");
  }

  try {
    marks = await prisma.mark.findMany({
      where: { studentId: student.id },
      include: { course: true },
      orderBy: { updatedAt: "desc" },
    });
  } catch {
    console.log("Mark table not available");
  }

  try {
    // Get current week attendance
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay() + 1); // Monday
    startOfWeek.setHours(0, 0, 0, 0);
    
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 5); // Saturday
    endOfWeek.setHours(23, 59, 59, 999);
    
    attendance = await prisma.attendance.findMany({
      where: { 
        studentId: student.id,
        date: {
          gte: startOfWeek,
          lte: endOfWeek,
        },
      },
      orderBy: { date: "desc" },
    });
  } catch {
    console.log("Attendance table not available");
  }

  const totals = marks.map((m) => m.totalMarks);
  const gpa = computeGpa(totals);
  const cgpa = computeCgpa(totals);

  // Calculate attendance statistics per subject
  const bySubject = new Map<string, Array<{ date: Date; present: boolean }>>();
  attendance.forEach((a: any) => {
    if (!bySubject.has(a.subject)) {
      bySubject.set(a.subject, []);
    }
    bySubject.get(a.subject)!.push({ date: a.date, present: a.present });
  });

  const today = new Date();
  const startOfWeek = new Date(today);
  startOfWeek.setDate(today.getDate() - today.getDay() + 1);
  startOfWeek.setHours(0, 0, 0, 0);
  
  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate() + 5);
  endOfWeek.setHours(23, 59, 59, 999);

  // Helper function to calculate stats
  const calculateStats = (records: Array<{ date: Date; present: boolean }>) => {
    let totalWorkingDays = 0;
    let presentDays = 0;
    let absentDays = 0;
    
    const currentDate = new Date(startOfWeek);
    const attendanceMap = new Map<string, boolean>();
    
    records.forEach((record) => {
      const dateStr = record.date.toISOString().split('T')[0];
      attendanceMap.set(dateStr, record.present);
    });
    
    while (currentDate <= endOfWeek) {
      const dayOfWeek = currentDate.getDay();
      if (dayOfWeek >= 1 && dayOfWeek <= 6) {
        totalWorkingDays++;
        const dateStr = currentDate.toISOString().split('T')[0];
        const isPresent = attendanceMap.get(dateStr);
        if (isPresent === true) presentDays++;
        else if (isPresent === false) absentDays++;
      }
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    const percentage = totalWorkingDays > 0 
      ? Math.round((presentDays / totalWorkingDays) * 100) 
      : 0;
    
    return { totalWorkingDays, presentDays, absentDays, percentage };
  };

  const attendanceBySubject = Array.from(bySubject.entries()).map(([subject, records]) => {
    const stats = calculateStats(records);
    return {
      subject,
      ...stats,
    };
  });

  const attendanceWarnings = attendanceBySubject
    .filter((a) => a.percentage < ATTENDANCE_THRESHOLD)
    .map((a) => ({
      subject: a.subject,
      percentage: a.percentage,
    }));

  return {
    studentId: student.id,
    courses: enrollments.map((e: any) => ({
      id: e.course?.id || "",
      name: e.course?.name || "Unknown",
      code: e.course?.code || "",
    })),
    marks: marks.map((m: any) => ({
      id: m.id,
      studentId: m.studentId,
      subject: m.subject,
      assessmentType: m.assessmentType || "IA-1", // Default to IA-1 for backward compatibility
      courseId: m.courseId,
      courseName: m.course?.name || m.subject || "Unknown",
      internalMarks: m.internalMarks,
      externalMarks: m.externalMarks,
      totalMarks: m.totalMarks,
      marks: m.marks ?? m.totalMarks,
      updatedAt: m.updatedAt,
    })),
    attendance: attendanceBySubject,
    gpa,
    cgpa,
    attendanceWarnings,
  };
};

export const getFacultyDashboardData = async (userId: string) => {
  let courses: Array<{ id: string; name: string; code: string }> = [];
  
  try {
    courses = await prisma.course.findMany({
      where: { facultyId: userId },
      select: { id: true, name: true, code: true },
    });
  } catch {
    console.log("Course table not available");
    return { courses: [], summary: [] };
  }

  if (!courses.length) {
    return { courses: [], summary: [] };
  }

  // Simplified: return courses without complex aggregations when tables might be missing
  const summary = courses.map((c) => ({
    courseId: c.id,
    courseName: c.name,
    courseCode: c.code,
    studentCount: 0,
    averageMarks: 0,
    averageAttendance: 0,
  }));

  // Try to get actual counts
  for (const s of summary) {
    try {
      const enrollmentCount = await prisma.enrollment.count({
        where: { courseId: s.courseId },
      });
      s.studentCount = enrollmentCount;
    } catch {
      // Table doesn't exist
    }

    try {
      const marksData = await prisma.mark.findMany({
        where: { courseId: s.courseId },
        select: { totalMarks: true },
      });
      if (marksData.length > 0) {
        s.averageMarks = Number(
          (marksData.reduce((sum, m) => sum + m.totalMarks, 0) / marksData.length).toFixed(2)
        );
      }
    } catch {
      // Table doesn't exist
    }

    try {
      // Calculate attendance for this course's enrolled students
      // Since attendance is now day-based, we calculate percentage from present/total records
      const attendanceRecords = await prisma.attendance.findMany({
        where: { subject: s.courseName },
      });
      if (attendanceRecords.length > 0) {
        const presentCount = attendanceRecords.filter(a => a.present).length;
        s.averageAttendance = Number(
          ((presentCount / attendanceRecords.length) * 100).toFixed(2)
        );
      }
    } catch {
      // Table doesn't exist
    }
  }

  return { courses, summary };
};

export const getAdminDashboardData = async () => {
  const studentCount = await prisma.student.count();
  const facultyCount = await prisma.user.count({ where: { role: Role.FACULTY } });
  
  let courses: Array<{ id: string; name: string; code: string }> = [];
  try {
    courses = await prisma.course.findMany({
      select: { id: true, name: true, code: true },
    });
  } catch {
    console.log("Course table not available");
  }

  const coursePerformance = courses.map((c) => ({
    courseId: c.id,
    courseName: c.name,
    courseCode: c.code,
    averageMarks: 0,
    averageAttendance: 0,
  }));

  // Try to get marks data for top performers
  let marks: Array<{ studentId: string; totalMarks: number; student: { registerNumber: string; department: string } }> = [];
  try {
    marks = await prisma.mark.findMany({
      include: {
        student: {
          select: { id: true, registerNumber: true, department: true },
        },
      },
    });
  } catch {
    console.log("Mark table not available for top performers");
  }

  const studentTotals = new Map<
    string,
    { total: number; courses: number; registerNumber: string; department: string }
  >();

  for (const m of marks) {
    const entry = studentTotals.get(m.studentId) ?? {
      total: 0,
      courses: 0,
      registerNumber: m.student?.registerNumber || "Unknown",
      department: m.student?.department || "Unknown",
    };
    entry.total += courseGpa(m.totalMarks);
    entry.courses += 1;
    studentTotals.set(m.studentId, entry);
  }

  const topPerformers = Array.from(studentTotals.entries())
    .map(([studentId, data]) => ({
      studentId,
      registerNumber: data.registerNumber,
      department: data.department,
      cgpa:
        data.courses > 0 ? Number((data.total / data.courses).toFixed(2)) : 0,
    }))
    .sort((a, b) => b.cgpa - a.cgpa)
    .slice(0, 10);

  return {
    totals: {
      students: studentCount,
      faculty: facultyCount,
      courses: courses.length,
    },
    coursePerformance,
    topPerformers,
  };
};
