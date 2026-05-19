import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../../auth/AuthContext";
import { PageHeader } from "../../components/ui/PageHeader";
import { SectionCard, StudentCard } from "../../components/ui/Cards";
import {
  getFacultyStudents,
  getSectionAttendance,
  addAttendance,
  type SectionStudent,
  type StudentAttendance,
} from "../../services/dashboard";

const FacultyAttendance = () => {
  const { logout } = useAuth();
  const [sectionName, setSectionName] = useState<string>("");
  const [students, setStudents] = useState<SectionStudent[]>([]);
  const [attendanceData, setAttendanceData] = useState<StudentAttendance[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal states
  const [showAttendanceModal, setShowAttendanceModal] = useState(false);
  const [attendanceStudent, setAttendanceStudent] = useState<SectionStudent | null>(null);
  const [isPresent, setIsPresent] = useState(true);

  // Form states
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split("T")[0]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [sectionData, attendance] = await Promise.all([
        getFacultyStudents(),
        getSectionAttendance(),
      ]);
      setSectionName(sectionData.section);
      setStudents(sectionData.students);
      setAttendanceData(attendance);
      setError(null);
    } catch (err: any) {
      if (err?.response?.status === 401) logout();
      else if (err?.response?.status === 404) {
        setError("Faculty profile not found.");
      } else {
        setError("Failed to load attendance data");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const getStudentAttendance = (studentId: string) => {
    const student = attendanceData.find(a => a.studentId === studentId);
    if (!student || student.attendance.length === 0) return null;
    
    const total = student.attendance.reduce((acc, a) => ({
      present: acc.present + a.presentDays,
      total: acc.total + a.totalWorkingDays,
    }), { present: 0, total: 0 });

    if (total.total === 0) return null;
    return {
      percentage: Math.round((total.present / total.total) * 100),
      present: total.present,
      total: total.total,
    };
  };

  const handleMarkAttendance = async (e: FormEvent) => {
    e.preventDefault();
    if (!attendanceStudent) return;

    setFormLoading(true);
    setFormError(null);

    try {
      await addAttendance({
        studentId: attendanceStudent.id,
        subject: "General", // Default subject since field is removed from UI
        date: attendanceDate,
        present: isPresent,
      });
      setFormSuccess("Attendance marked!");
      // Don't close modal immediately - allow marking multiple days
      // Keep current date so user can change it for next entry
      await loadData();
      setTimeout(() => {
        setFormSuccess(null);
      }, 2000);
    } catch (err: any) {
      setFormError(err?.response?.data?.message || "Failed to mark attendance");
    } finally {
      setFormLoading(false);
    }
  };

  const openAttendanceModal = (student: SectionStudent, present: boolean) => {
    setAttendanceStudent(student);
    setIsPresent(present);
    // Always reset date to today when opening modal
    setAttendanceDate(new Date().toISOString().split("T")[0]);
    setShowAttendanceModal(true);
    setFormError(null);
    setFormSuccess(null);
  };

  if (loading) {
    return (
      <>
        <PageHeader title="Attendance" subtitle="Loading..." />
        <main className="p-6 lg:p-8">
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-slate-600">Loading attendance data...</p>
            </div>
          </div>
        </main>
      </>
    );
  }

  if (error) {
    return (
      <>
        <PageHeader title="Attendance" />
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
      <PageHeader title="Attendance" subtitle={`Mark attendance for ${sectionName}`} />
      <main className="p-6 lg:p-8">
        <SectionCard
          title="Student Attendance"
          subtitle={`${students.length} students in your section`}
          delay={0.1}
        >
          {students.length === 0 ? (
            <p className="text-slate-500 text-center py-8">No students in your section.</p>
          ) : (
            <div className="space-y-4">
              {students.map((student, index) => {
                const attendance = getStudentAttendance(student.id);
                return (
                  <motion.div
                    key={student.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 * index }}
                    className="flex items-center justify-between p-4 bg-white border border-slate-200 rounded-xl hover:shadow-md transition-all"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold">
                        {(student.name || student.registerNumber).charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h4 className="font-semibold text-slate-900">{student.name || "No Name"}</h4>
                        <p className="text-sm text-slate-500">{student.registerNumber}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      {attendance ? (
                        <div className="text-right mr-4">
                          <p className={`font-bold ${attendance.percentage >= 75 ? 'text-green-600' : 'text-red-600'}`}>
                            {attendance.percentage}%
                          </p>
                          <p className="text-xs text-slate-500">{attendance.present}/{attendance.total} days</p>
                        </div>
                      ) : (
                        <p className="text-sm text-slate-400 mr-4">No records</p>
                      )}
                      
                      <div className="flex gap-2">
                        <button
                          onClick={() => openAttendanceModal(student, true)}
                          className="px-3 py-2 bg-green-50 text-green-700 rounded-lg font-medium text-sm hover:bg-green-100 border border-green-200 transition-all"
                        >
                          ✓ Present
                        </button>
                        <button
                          onClick={() => openAttendanceModal(student, false)}
                          className="px-3 py-2 bg-red-50 text-red-700 rounded-lg font-medium text-sm hover:bg-red-100 border border-red-200 transition-all"
                        >
                          ✗ Absent
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </SectionCard>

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
                <p className="text-slate-600 mb-4">{attendanceStudent.name || attendanceStudent.registerNumber}</p>

                <div className={`p-4 rounded-xl mb-6 ${isPresent ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
                  <p className={`font-semibold text-lg ${isPresent ? 'text-green-700' : 'text-red-700'}`}>
                    {isPresent ? '✓ Marking as PRESENT' : '✗ Marking as ABSENT'}
                  </p>
                </div>

                <form onSubmit={handleMarkAttendance} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Date: <span className="text-slate-500 font-normal">{new Date(attendanceDate).toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</span>
                    </label>
                    <input
                      type="date"
                      value={attendanceDate}
                      onChange={(e) => setAttendanceDate(e.target.value)}
                      required
                      max={new Date().toISOString().split("T")[0]}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                    <p className="text-xs text-slate-500 mt-1">Date automatically set to today. Change if marking for a different day.</p>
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
      </main>
    </>
  );
};

export default FacultyAttendance;




