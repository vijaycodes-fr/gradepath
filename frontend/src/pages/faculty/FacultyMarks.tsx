import { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../../auth/AuthContext";
import { PageHeader } from "../../components/ui/PageHeader";
import { SectionCard, StudentCard, AssessmentCard, SubjectMarkCard } from "../../components/ui/Cards";
import {
  getFacultyStudents,
  getSectionMarks,
  addMarksBulk,
  type SectionStudent,
  type StudentMarks,
} from "../../services/dashboard";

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

type ViewMode = "students" | "assessments" | "marks-entry";

const FacultyMarks = () => {
  const { logout } = useAuth();
  const [sectionName, setSectionName] = useState<string>("");
  const [students, setStudents] = useState<SectionStudent[]>([]);
  const [marksData, setMarksData] = useState<StudentMarks[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // View state
  const [viewMode, setViewMode] = useState<ViewMode>("students");
  const [selectedStudent, setSelectedStudent] = useState<SectionStudent | null>(null);
  const [selectedAssessment, setSelectedAssessment] = useState<string>("");

  // Marks entry state
  const [subjectMarks, setSubjectMarks] = useState<Record<string, number>>({});
  const [saveLoading, setSaveLoading] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const [sectionData, marks] = await Promise.all([
        getFacultyStudents(),
        getSectionMarks(),
      ]);
      setSectionName(sectionData.section);
      setStudents(sectionData.students);
      setMarksData(marks);
      setError(null);
    } catch (err: any) {
      if (err?.response?.status === 401) logout();
      else if (err?.response?.status === 404) {
        setError("Faculty profile not found.");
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

  const handleSelectStudent = (student: SectionStudent) => {
    setSelectedStudent(student);
    setSelectedAssessment("");
    setViewMode("assessments");
  };

  const handleSelectAssessment = (assessment: string) => {
    setSelectedAssessment(assessment);
    setViewMode("marks-entry");
  };

  useEffect(() => {
    if (selectedAssessment) {
      setSubjectMarks(existingMarks);
    }
  }, [selectedAssessment, existingMarks]);

  const getMaxMarks = () => {
    return selectedAssessment === "Model Exam" || selectedAssessment === "Semester Exam" ? 100 : 50;
  };

  const completedCount = CSE_SUBJECTS.filter(
    (s) => subjectMarks[s.name] !== undefined && subjectMarks[s.name] >= 0 && subjectMarks[s.name] <= getMaxMarks()
  ).length;
  const isAllComplete = completedCount === 7;

  const handleSaveMarks = async () => {
    if (!selectedStudent || !selectedAssessment || !isAllComplete) return;

    setSaveLoading(true);
    setSaveSuccess(null);
    setFormError(null);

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
        setViewMode("assessments");
        setSaveSuccess(null);
      }, 1500);
    } catch (err: any) {
      setFormError(err?.response?.data?.message || "Failed to save marks");
    } finally {
      setSaveLoading(false);
    }
  };

  if (loading) {
    return (
      <>
        <PageHeader title="Marks Management" subtitle="Loading..." />
        <main className="p-6 lg:p-8">
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-slate-600">Loading marks data...</p>
            </div>
          </div>
        </main>
      </>
    );
  }

  if (error) {
    return (
      <>
        <PageHeader title="Marks Management" />
        <main className="p-6 lg:p-8">
          <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-red-600">
            <p className="font-semibold">{error}</p>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <PageHeader 
        title="Marks Management" 
        subtitle={`Enter and manage marks for ${sectionName}`} 
      />
      <main className="p-6 lg:p-8">
        <AnimatePresence mode="wait">
          {/* STUDENTS VIEW */}
          {viewMode === "students" && (
            <motion.div
              key="students"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <SectionCard
                title="Select a Student"
                subtitle={`${students.length} students in your section`}
                delay={0.1}
              >
                {students.length === 0 ? (
                  <p className="text-slate-500 text-center py-8">No students in your section.</p>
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
            </motion.div>
          )}

          {/* ASSESSMENTS VIEW */}
          {viewMode === "assessments" && selectedStudent && (
            <motion.div
              key="assessments"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <div className="flex items-center gap-2 mb-6 text-sm">
                <button onClick={() => setViewMode("students")} className="text-slate-500 hover:text-slate-900 transition-colors">
                  Students
                </button>
                <span className="text-slate-400">/</span>
                <span className="text-slate-900 font-medium">{selectedStudent.registerNumber}</span>
              </div>

              <SectionCard
                title={selectedStudent.name || selectedStudent.registerNumber}
                subtitle="Select an assessment to enter marks"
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
              <div className="flex items-center gap-2 mb-6 text-sm">
                <button onClick={() => setViewMode("students")} className="text-slate-500 hover:text-slate-900 transition-colors">
                  Students
                </button>
                <span className="text-slate-400">/</span>
                <button onClick={() => setViewMode("assessments")} className="text-slate-500 hover:text-slate-900 transition-colors">
                  {selectedStudent.registerNumber}
                </button>
                <span className="text-slate-400">/</span>
                <span className="text-slate-900 font-medium">{selectedAssessment}</span>
              </div>

              <SectionCard
                title={`${selectedAssessment} Marks`}
                subtitle={`${selectedStudent.name || selectedStudent.registerNumber} • Enter marks for all 7 subjects`}
              >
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

                {saveSuccess && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-4 p-4 bg-green-50 border border-green-200 rounded-xl text-green-700 font-medium"
                  >
                    {saveSuccess}
                  </motion.div>
                )}

                {formError && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 font-medium"
                  >
                    {formError}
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
      </main>
    </>
  );
};

export default FacultyMarks;







