import api from "../api/axios";

export interface Course {
  id: string;
  name: string;
  code: string;
}

export interface PerformanceSummary {
  gpa?: number;
  cgpa?: number;
  marks?: Array<{
    courseId: string;
    courseName: string;
    totalMarks: number;
    internalMarks?: number;
    externalMarks?: number;
  }>;
  attendance?: Array<{
    courseId: string;
    courseName: string;
    percentage: number;
    attendedClasses?: number;
    totalClasses?: number;
  }>;
}

export interface StudentDashboardSummary {
  studentId: string;
  courses: Course[];
  marks: Array<{
    id?: string;
    studentId?: string;
    courseId: string;
    courseName: string;
    subject?: string;
    assessmentType?: string;
    totalMarks: number;
    marks?: number;
    internalMarks?: number;
    externalMarks?: number;
    updatedAt?: string;
  }>;
  attendance: Array<{
    subject: string;
    totalWorkingDays: number;
    presentDays: number;
    absentDays: number;
    percentage: number;
    records?: Array<{
      date: string;
      present: boolean;
    }>;
  }>;
  gpa: number;
  cgpa: number;
  attendanceWarnings: Array<{
    courseId: string;
    courseName: string;
    percentage: number;
  }>;
}

export interface AdminSummary {
  totals: { students: number; faculty: number; courses: number };
  coursePerformance?: Array<{
    courseId: string;
    courseName: string;
    courseCode: string;
    averageMarks?: number;
    averageAttendance?: number;
  }>;
}

export interface FacultyCourse {
  id: string;
  name: string;
  code: string;
  studentCount?: number;
  averageMarks?: number;
  averageAttendance?: number;
}

// Student in faculty's section
export interface SectionStudent {
  id: string;
  registerNumber: string;
  name: string;
  department: string;
  year: number;
  section: string;
}

export interface FacultySection {
  section: string;
  studentCount: number;
  students: SectionStudent[];
}

export interface StudentMarks {
  studentId: string;
  registerNumber: string;
  name?: string;
  marks: Array<{
    id?: string;
    subject: string;
    assessmentType: string;
    internalMarks: number;
    externalMarks: number;
    totalMarks: number;
    marks?: number; // Single marks value for assessment-based entries
    updatedAt?: string;
  }>;
}

export interface StudentAttendance {
  studentId: string;
  registerNumber: string;
  name?: string;
  attendance: Array<{
    subject: string;
    totalWorkingDays: number;
    presentDays: number;
    absentDays: number;
    percentage: number;
    records: Array<{
      date: string; // YYYY-MM-DD
      present: boolean;
    }>;
  }>;
}

export const getStudentDashboard = async () => {
  const res = await api.get<StudentDashboardSummary>("/dashboard/student");
  return res.data;
};

// Get student marks filtered by assessment type
export const getStudentMarks = async (assessmentType?: string) => {
  const params = assessmentType ? { assessmentType } : {};
  const res = await api.get<Array<{
    id: string;
    studentId: string;
    subject: string;
    assessmentType: string;
    courseId: string | null;
    courseName: string;
    internalMarks: number;
    externalMarks: number;
    totalMarks: number;
    marks: number;
    updatedAt: string;
  }>>("/me/marks", { params });
  return res.data;
};

export const getFacultyCourses = async () => {
  const res = await api.get<FacultyCourse[]>("/courses");
  return res.data;
};

// Faculty section management
export const getFacultyStudents = async () => {
  const res = await api.get<FacultySection>("/faculty/students");
  return res.data;
};

export const getSectionMarks = async () => {
  const res = await api.get<StudentMarks[]>("/faculty/marks");
  return res.data;
};

export const getSectionAttendance = async () => {
  const res = await api.get<StudentAttendance[]>("/faculty/attendance");
  return res.data;
};

export const addMarks = async (data: {
  studentId: string;
  subject: string;
  internalMarks: number;
  externalMarks: number;
}) => {
  const res = await api.post("/marks", data);
  return res.data;
};

// Bulk marks submission (all 7 subjects at once) - Assessment-based
export const addMarksBulk = async (data: {
  studentId: string;
  assessmentType: string;
  subjects: Array<{
    name: string;
    marks: number;
  }>;
}) => {
  const res = await api.post("/marks/bulk", data);
  return res.data;
};

export const addAttendance = async (data: {
  studentId: string;
  subject: string;
  date: string; // YYYY-MM-DD format
  present: boolean;
}) => {
  const res = await api.post("/attendance", data);
  return res.data;
};

// Add new student to section
export const addStudentToSection = async (data: {
  registerNumber: string;
  name?: string;
  email: string;
  password?: string;
}) => {
  const res = await api.post<{
    message: string;
    student: SectionStudent;
    credentials: {
      email: string;
      password: string;
      note: string;
    };
  }>("/faculty/students", data);
  return res.data;
};

// Remove student from section
export const removeStudent = async (studentId: string) => {
  const res = await api.delete(`/faculty/students/${studentId}`);
  return res.data;
};

// ============= ANNOUNCEMENTS =============

export interface FacultyAnnouncement {
  id: string;
  title: string;
  description: string | null;
  link: string;
  createdAt: string;
  expiresAt: string | null;
  completedCount: number;
  totalStudents: number;
  statuses?: Array<{
    studentId: string;
    completed: boolean;
  }>;
}

export interface StudentAnnouncement {
  id: string;
  title: string;
  description: string | null;
  link: string;
  postedBy: string;
  createdAt: string;
  expiresAt: string | null;
  completed: boolean;
  completedAt: string | null;
}

// Faculty: Get announcements
export const getFacultyAnnouncements = async () => {
  const res = await api.get<FacultyAnnouncement[]>("/announcements/faculty");
  return res.data;
};

// Faculty: Create announcement
export const createAnnouncement = async (data: {
  title: string;
  description?: string;
  link: string;
  expiresAt?: string;
}) => {
  const res = await api.post("/announcements", data);
  return res.data;
};

// Faculty: Delete announcement
export const deleteAnnouncement = async (id: string) => {
  const res = await api.delete(`/announcements/${id}`);
  return res.data;
};

// Student: Get announcements
export const getStudentAnnouncements = async () => {
  const res = await api.get<StudentAnnouncement[]>("/announcements/student");
  return res.data;
};

// Student: Mark announcement as complete
export const markAnnouncementComplete = async (id: string, completed: boolean) => {
  const res = await api.patch(`/announcements/${id}/complete`, { completed });
  return res.data;
};

export const getAdminSummary = async () => {
  const res = await api.get<AdminSummary>("/dashboard/admin");
  return res.data;
};

