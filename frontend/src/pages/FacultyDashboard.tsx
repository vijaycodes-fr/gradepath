import { useEffect, useState, useMemo } from "react";
import type { FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../auth/AuthContext";
import { DashboardLayout } from "../components/ui/DashboardLayout";
import { MetricCard, SectionCard, StudentCard, AssessmentCard, SubjectMarkCard } from "../components/ui/Cards";
import { LeetCodeCard } from "../components/LeetCodeCard";
import {
  getFacultyStudents,
  getSectionMarks,
  getSectionAttendance,
  addAttendance,
  addStudentToSection,
  removeStudent,
  addMarksBulk,
  getFacultyAnnouncements,
  type SectionStudent,
  type StudentMarks,
  type StudentAttendance,
  type FacultyAnnouncement,
} from "../services/dashboard";

// Fixed subjects for CSE Year 2
const CSE_SUBJECTS = [
  { name: "Machine Learning", icon: "🤖" },
  { name: "Advanced Java Programming", icon: "☕" },
  { name: "Aptitude", icon: "🧠" },
  { name: "Cyber Security", icon: "🔐" },
  { name: "Software Engineering", icon: "⚙️" },
  { name: "Theory of Computation", icon: "📐" },
  { name: "Computer Networks", icon: "🌐" },
];

const ASSESSMENT_TYPES = [
  { value: "IA-1", label: "Internal Assessment 1" },
  { value: "IA-2", label: "Internal Assessment 2" },
  { value: "IA-3", label: "Internal Assessment 3" },
  { value: "Model Exam", label: "Model Exam" },
  { value: "Semester Exam", label: "Semester Exam" },
  { value: "Internal", label: "Internal" },
];

type ViewMode = "home" | "student-detail" | "marks-entry";

const FacultyDashboard = () => {
  const { logout } = useAuth();
  const [sectionName, setSectionName] = useState<string>("");
  const [students, setStudents] = useState<SectionStudent[]>([]);
  const [marksData, setMarksData] = useState<StudentMarks[]>([]);
  const [attendanceData, setAttendanceData] = useState<StudentAttendance[]>([]);
  const [announcements, setAnnouncements] = useState<FacultyAnnouncement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // View state
  const [viewMode, setViewMode] = useState<ViewMode>("home");
  const [selectedStudent, setSelectedStudent] = useState<SectionStudent | null>(null);
  const [selectedAssessment, setSelectedAssessment] = useState<string>("");

  // Marks entry state
  const [subjectMarks, setSubjectMarks] = useState<Record<string, number>>({});
  const [saveLoading, setSaveLoading] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  // Modal states
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [showAttendanceModal, setShowAttendanceModal] = useState(false);
  const [attendanceStudent, setAttendanceStudent] = useState<SectionStudent | null>(null);
  const [isPresent, setIsPresent] = useState(true);

  // Form states
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  // Add student form
  const [newRegNumber, setNewRegNumber] = useState("");
  const [newStudentName, setNewStudentName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newCredentials, setNewCredentials] = useState<{ email: string; password: string } | null>(null);

  // Attendance form
  const [attendanceSubject, setAttendanceSubject] = useState("");
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split("T")[0]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [sectionData, marks, attendance, anncs] = await Promise.all([
        getFacultyStudents(),
        getSectionMarks(),
        getSectionAttendance(),
        getFacultyAnnouncements().catch(() => []),
      ]);
      setSectionName(sectionData.section);
      setStudents(sectionData.students);
      setMarksData(marks);
      setAttendanceData(attendance);
      setAnnouncements(anncs);
      setError(null);
    } catch (err: any) {
      if (err?.response?.status === 401) logout();
      else if (err?.response?.status === 404) {
        setError("Faculty profile not found. Please complete your profile first.");
      } else {
        setError("Failed to load data");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Calculate metrics
  const metrics = useMemo(() => {
    const totalStudents = students.length;
    let totalMarks = 0;
    let marksCount = 0;
    let totalAttendance = 0;
    let attendanceCount = 0;

    marksData.forEach((s) => {
      s.marks.forEach((m) => {
        totalMarks += m.marks ?? m.totalMarks ?? 0;
        marksCount++;
      });
    });

    attendanceData.forEach((s) => {
      s.attendance.forEach((a) => {
        if (a.totalWorkingDays > 0) {
          totalAttendance += a.percentage;
          attendanceCount++;
        }
      });
    });

    return {
      totalStudents,
      avgMarks: marksCount > 0 ? (totalMarks / marksCount).toFixed(1) : "—",
      avgAttendance: attendanceCount > 0 ? (totalAttendance / attendanceCount).toFixed(1) + "%" : "—",
      pendingLinks: announcements.filter(a => a.completedCount < a.totalStudents).length,
    };
  }, [students, marksData, attendanceData, announcements]);

  // Get existing marks for selected student and assessment
  const existingMarks = useMemo(() => {
    if (!selectedStudent || !selectedAssessment) return {};
    const studentMarks = marksData.find((m) => m.studentId === selectedStudent.id);
    if (!studentMarks) return {};

    const marks: Record<string, number> = {};
    studentMarks.marks
      .filter((m) => m.assessmentType === selectedAssessment)
      .forEach((m) => {
        if (m.subject) {
          marks[m.subject] = m.marks ?? m.totalMarks ?? 0;
        }
      });
    return marks;
  }, [selectedStudent, selectedAssessment, marksData]);

  // Get assessment status for a student
  const getAssessmentStatus = (studentId: string, assessmentType: string) => {
    const studentMarks = marksData.find((m) => m.studentId === studentId);
    if (!studentMarks) return { status: "empty" as const, count: 0 };

    const marks = studentMarks.marks.filter((m) => m.assessmentType === assessmentType);
    if (marks.length === 0) return { status: "empty" as const, count: 0 };
    if (marks.length === 7) return { status: "completed" as const, count: 7 };
    return { status: "partial" as const, count: marks.length };
  };

  // Handle student selection
  const handleSelectStudent = (student: SectionStudent) => {
    setSelectedStudent(student);
    setSelectedAssessment("");
    setViewMode("student-detail");
  };

  // Handle assessment selection
  const handleSelectAssessment = (assessment: string) => {
    setSelectedAssessment(assessment);
    setSubjectMarks(existingMarks);
    setViewMode("marks-entry");
  };

  // Update subject marks when assessment changes
  useEffect(() => {
    if (selectedAssessment) {
      setSubjectMarks(existingMarks);
    }
  }, [selectedAssessment, existingMarks]);

  // Get max marks based on assessment type
  const getMaxMarks = () => {
    return selectedAssessment === "Model Exam" || selectedAssessment === "Semester Exam" ? 100 : 50;
  };

  // Check completion
  const completedCount = CSE_SUBJECTS.filter(
    (s) => subjectMarks[s.name] !== undefined && subjectMarks[s.name] >= 0 && subjectMarks[s.name] <= getMaxMarks()
  ).length;
  const isAllComplete = completedCount === 7;

  // Save marks
  const handleSaveMarks = async () => {
    if (!selectedStudent || !selectedAssessment || !isAllComplete) return;

    setSaveLoading(true);
    setSaveSuccess(null);

    try {
      await addMarksBulk({
        studentId: selectedStudent.id,
        assessmentType: selectedAssessment,
        subjects: CSE_SUBJECTS.map((s) => ({
          name: s.name,
          marks: subjectMarks[s.name],
        })),
      });
      setSaveSuccess("Marks saved successfully!");
      await loadData();
      setTimeout(() => {
        setViewMode("student-detail");
        setSaveSuccess(null);
      }, 1500);
    } catch (err: any) {
      setFormError(err?.response?.data?.message || "Failed to save marks");
    } finally {
      setSaveLoading(false);
    }
  };

  // Add student
  const handleAddStudent = async (e: FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError(null);

    try {
      const result = await addStudentToSection({
        registerNumber: newRegNumber,
        name: newStudentName,
        email: newEmail,
      });
      if (result.credentials) {
        setNewCredentials(result.credentials);
      }
      await loadData();
      setShowAddStudentModal(false);
      setNewRegNumber("");
      setNewStudentName("");
      setNewEmail("");
    } catch (err: any) {
      setFormError(err?.response?.data?.message || "Failed to add student");
    } finally {
      setFormLoading(false);
    }
  };

  // Mark attendance
  const handleMarkAttendance = async (e: FormEvent) => {
    e.preventDefault();
    if (!attendanceStudent) return;

    setFormLoading(true);
    setFormError(null);

    try {
      await addAttendance({
        studentId: attendanceStudent.id,
        subject: attendanceSubject,
        date: attendanceDate,
        present: isPresent,
      });
      setFormSuccess("Attendance marked!");
      await loadData();
      setTimeout(() => {
        setShowAttendanceModal(false);
        setFormSuccess(null);
      }, 1500);
    } catch (err: any) {
      setFormError(err?.response?.data?.message || "Failed to mark attendance");
    } finally {
      setFormLoading(false);
    }
  };

  // Remove student
  const handleRemoveStudent = async (student: SectionStudent) => {
    if (!confirm(`Remove ${student.registerNumber}? This will delete all their data.`)) return;
    try {
      await removeStudent(student.id);
      await loadData();
    } catch (err: any) {
      alert(err?.response?.data?.message || "Failed to remove student");
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Faculty Dashboard" subtitle={sectionName}>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-slate-600">Loading dashboard...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout title="Faculty Dashboard">
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-red-600">
          <p className="font-semibold">{error}</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout 
      title="Welcome back, faculty" 
      subtitle={sectionName ? `Performance Dashboard ${sectionName}` : "Performance Dashboard"}
    >
      <AnimatePresence mode="wait">
        {/* HOME VIEW */}
        {viewMode === "home" && (
          <motion.div
            key="home"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            {/* Metrics - Top Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <MetricCard
                title="Total Students"
                value={metrics.totalStudents}
                subtitle="In your section"
                gradient="purple"
                delay={0.1}
                icon={
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                }
              />
              <MetricCard
                title="Average Marks"
                value={metrics.avgMarks}
                subtitle="Across all assessments"
                gradient="blue"
                delay={0.2}
                icon={
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                }
              />
              <MetricCard
                title="Avg Attendance"
                value={metrics.avgAttendance}
                subtitle="This week"
                gradient="green"
                delay={0.3}
                icon={
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                }
              />
              <MetricCard
                title="Pending Links"
                value={metrics.pendingLinks}
                subtitle="Not completed by students"
                gradient="amber"
                delay={0.4}
                icon={
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                  </svg>
                }
              />
            </div>

            {/* Students Section - Below Metrics */}
            <SectionCard
              title="Students"
              subtitle={`${students.length} students in your section`}
              delay={0.5}
              action={
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowAddStudentModal(true)}
                  className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-medium text-sm shadow-md shadow-indigo-500/20 hover:shadow-lg transition-all"
                >
                  + Add Student
                </motion.button>
              }
            >
              {students.length === 0 ? (
                <p className="text-slate-500 text-center py-8">No students in your section yet.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {students.map((student, index) => (
                    <StudentCard
                      key={student.id}
                      name={student.name || "No Name"}
                      registerNumber={student.registerNumber}
                      onClick={() => handleSelectStudent(student)}
                      delay={0.1 * index}
                    />
                  ))}
                </div>
              )}
            </SectionCard>

            {/* LeetCode Contest Tracking */}
            <LeetCodeCard />
          </motion.div>
        )}

        {/* STUDENT DETAIL VIEW - Assessment Selection */}
        {viewMode === "student-detail" && selectedStudent && (
          <motion.div
            key="student-detail"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 mb-6 text-sm">
              <button onClick={() => setViewMode("home")} className="text-slate-500 hover:text-slate-900 transition-colors">
                Students
              </button>
              <span className="text-slate-400">/</span>
              <span className="text-slate-900 font-medium">{selectedStudent.registerNumber}</span>
            </div>

            <SectionCard
              title={`${selectedStudent.name || "No Name"}`}
              subtitle={`${selectedStudent.registerNumber} • Select an assessment to enter marks`}
              action={
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setAttendanceStudent(selectedStudent);
                      setIsPresent(true);
                      setShowAttendanceModal(true);
                    }}
                    className="px-4 py-2 bg-green-50 text-green-700 rounded-xl font-medium text-sm hover:bg-green-100 border border-green-200 transition-all"
                  >
                    ✓ Present
                  </button>
                  <button
                    onClick={() => {
                      setAttendanceStudent(selectedStudent);
                      setIsPresent(false);
                      setShowAttendanceModal(true);
                    }}
                    className="px-4 py-2 bg-red-50 text-red-700 rounded-xl font-medium text-sm hover:bg-red-100 border border-red-200 transition-all"
                  >
                    ✗ Absent
                  </button>
                  <button
                    onClick={() => handleRemoveStudent(selectedStudent)}
                    className="px-4 py-2 bg-slate-100 text-slate-600 rounded-xl font-medium text-sm hover:bg-red-50 hover:text-red-600 border border-slate-200 transition-all"
                  >
                    Remove
                  </button>
                </div>
              }
            >
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {ASSESSMENT_TYPES.map((assessment, index) => {
                  const { status, count } = getAssessmentStatus(selectedStudent.id, assessment.value);
                  return (
                    <AssessmentCard
                      key={assessment.value}
                      title={assessment.label}
                      status={status}
                      subjectCount={count}
                      onClick={() => handleSelectAssessment(assessment.value)}
                      delay={0.1 * index}
                    />
                  );
                })}
              </div>
            </SectionCard>
          </motion.div>
        )}

        {/* MARKS ENTRY VIEW */}
        {viewMode === "marks-entry" && selectedStudent && selectedAssessment && (
          <motion.div
            key="marks-entry"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 mb-6 text-sm">
              <button onClick={() => setViewMode("home")} className="text-slate-500 hover:text-slate-900 transition-colors">
                Students
              </button>
              <span className="text-slate-400">/</span>
              <button onClick={() => setViewMode("student-detail")} className="text-slate-500 hover:text-slate-900 transition-colors">
                {selectedStudent.registerNumber}
              </button>
              <span className="text-slate-400">/</span>
              <span className="text-slate-900 font-medium">{selectedAssessment}</span>
            </div>

            <SectionCard
              title={`${selectedAssessment} Marks`}
              subtitle={`${selectedStudent.name || selectedStudent.registerNumber} • Enter marks for all 7 subjects`}
            >
              {/* Progress Indicator */}
              <div className="mb-6 p-4 bg-slate-50 rounded-xl border border-slate-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-slate-900 font-medium">Progress</span>
                  <span className={`font-semibold ${isAllComplete ? 'text-green-600' : 'text-amber-600'}`}>
                    {completedCount} / 7 subjects
                  </span>
                </div>
                <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(completedCount / 7) * 100}%` }}
                    className={`h-full rounded-full ${isAllComplete ? 'bg-green-500' : 'bg-gradient-to-r from-indigo-500 to-purple-500'}`}
                  />
                </div>
              </div>

              {/* Subject Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                {CSE_SUBJECTS.map((subject, index) => {
                  const marks = subjectMarks[subject.name];
                  const isComplete = marks !== undefined && marks >= 0 && marks <= getMaxMarks();
                  return (
                    <SubjectMarkCard
                      key={subject.name}
                      subject={subject.name}
                      icon={subject.icon}
                      marks={marks}
                      maxMarks={getMaxMarks()}
                      isEditing={true}
                      isComplete={isComplete}
                      onChange={(value) => setSubjectMarks(prev => ({ ...prev, [subject.name]: value }))}
                      delay={0.05 * index}
                    />
                  );
                })}
              </div>

              {/* Save Button */}
              {saveSuccess && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-4 p-4 bg-green-50 border border-green-200 rounded-xl text-green-700 font-medium"
                >
                  {saveSuccess}
                </motion.div>
              )}

              <motion.button
                whileHover={{ scale: isAllComplete ? 1.02 : 1 }}
                whileTap={{ scale: isAllComplete ? 0.98 : 1 }}
                onClick={handleSaveMarks}
                disabled={!isAllComplete || saveLoading}
                className={`w-full py-4 rounded-xl font-semibold text-lg transition-all ${
                  isAllComplete
                    ? "bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-md shadow-green-500/20 hover:shadow-lg"
                    : "bg-slate-200 text-slate-400 cursor-not-allowed"
                }`}
              >
                {saveLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Saving...
                  </span>
                ) : isAllComplete ? (
                  "Save All Marks"
                ) : (
                  `Complete all 7 subjects to save (${7 - completedCount} remaining)`
                )}
              </motion.button>
            </SectionCard>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ADD STUDENT MODAL */}
      <AnimatePresence>
        {showAddStudentModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowAddStudentModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white border border-slate-200 rounded-2xl shadow-xl max-w-md w-full p-6"
            >
              <h2 className="text-2xl font-bold text-slate-900 mb-2">Add New Student</h2>
              <p className="text-slate-600 mb-6">Add to section: {sectionName}</p>

              <form onSubmit={handleAddStudent} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Register Number</label>
                  <input
                    type="text"
                    value={newRegNumber}
                    onChange={(e) => setNewRegNumber(e.target.value)}
                    placeholder="e.g., CSE2024001"
                    required
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Student Name</label>
                  <input
                    type="text"
                    value={newStudentName}
                    onChange={(e) => setNewStudentName(e.target.value)}
                    placeholder="e.g., John Doe"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Email</label>
                  <input
                    type="email"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="student@college.edu"
                    required
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>

                {formError && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                    {formError}
                  </div>
                )}

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowAddStudentModal(false)}
                    className="flex-1 px-4 py-3 bg-slate-100 text-slate-700 rounded-xl font-semibold hover:bg-slate-200 border border-slate-200 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={formLoading}
                    className="flex-1 px-4 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-semibold shadow-md shadow-indigo-500/20 hover:shadow-lg transition-all disabled:opacity-50"
                  >
                    {formLoading ? "Adding..." : "Add Student"}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CREDENTIALS MODAL */}
      <AnimatePresence>
        {newCredentials && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setNewCredentials(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white border border-slate-200 rounded-2xl shadow-xl max-w-md w-full p-6"
            >
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-slate-900">Student Added!</h2>
                <p className="text-slate-600 mt-2">Share these credentials with the student</p>
              </div>

              <div className="space-y-3 mb-6">
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <p className="text-slate-500 text-xs mb-1">Email</p>
                  <p className="text-slate-900 font-mono">{newCredentials.email}</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <p className="text-slate-500 text-xs mb-1">Password</p>
                  <p className="text-slate-900 font-mono">{newCredentials.password}</p>
                </div>
              </div>

              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-700 text-sm mb-4">
                ⚠️ Note down the password. It won't be shown again.
              </div>

              <button
                onClick={() => setNewCredentials(null)}
                className="w-full px-4 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-semibold"
              >
                Done
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ATTENDANCE MODAL */}
      <AnimatePresence>
        {showAttendanceModal && attendanceStudent && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowAttendanceModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white border border-slate-200 rounded-2xl shadow-xl max-w-md w-full p-6"
            >
              <h2 className="text-2xl font-bold text-slate-900 mb-2">Mark Attendance</h2>
              <p className="text-slate-600 mb-4">{attendanceStudent.registerNumber}</p>

              <div className={`p-4 rounded-xl mb-6 ${isPresent ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
                <p className={`font-semibold text-lg ${isPresent ? 'text-green-700' : 'text-red-700'}`}>
                  {isPresent ? '✓ Marking as PRESENT' : '✗ Marking as ABSENT'}
                </p>
              </div>

              <form onSubmit={handleMarkAttendance} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Subject</label>
                  <input
                    type="text"
                    value={attendanceSubject}
                    onChange={(e) => setAttendanceSubject(e.target.value)}
                    placeholder="e.g., Machine Learning"
                    required
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Date</label>
                  <input
                    type="date"
                    value={attendanceDate}
                    onChange={(e) => setAttendanceDate(e.target.value)}
                    required
                    max={new Date().toISOString().split("T")[0]}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>

                {formError && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                    {formError}
                  </div>
                )}
                {formSuccess && (
                  <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-green-600 text-sm">
                    {formSuccess}
                  </div>
                )}

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowAttendanceModal(false)}
                    className="flex-1 px-4 py-3 bg-slate-100 text-slate-700 rounded-xl font-semibold hover:bg-slate-200 border border-slate-200 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={formLoading}
                    className={`flex-1 px-4 py-3 rounded-xl font-semibold text-white transition-all ${
                      isPresent
                        ? "bg-gradient-to-r from-green-600 to-emerald-600"
                        : "bg-gradient-to-r from-red-600 to-pink-600"
                    } disabled:opacity-50`}
                  >
                    {formLoading ? "Saving..." : isPresent ? "Mark Present" : "Mark Absent"}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </DashboardLayout>
  );
};

export default FacultyDashboard;
