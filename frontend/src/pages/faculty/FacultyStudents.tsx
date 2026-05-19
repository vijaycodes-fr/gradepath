import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../../auth/AuthContext";
import { PageHeader } from "../../components/ui/PageHeader";
import { SectionCard, StudentCard } from "../../components/ui/Cards";
import {
  getFacultyStudents,
  addStudentToSection,
  removeStudent,
  type SectionStudent,
} from "../../services/dashboard";

const FacultyStudents = () => {
  const { logout } = useAuth();
  const [sectionName, setSectionName] = useState<string>("");
  const [students, setStudents] = useState<SectionStudent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal states
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Add student form
  const [newRegNumber, setNewRegNumber] = useState("");
  const [newStudentName, setNewStudentName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newCredentials, setNewCredentials] = useState<{ email: string; password: string } | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const sectionData = await getFacultyStudents();
      setSectionName(sectionData.section);
      setStudents(sectionData.students);
      setError(null);
    } catch (err: any) {
      if (err?.response?.status === 401) logout();
      else if (err?.response?.status === 404) {
        setError("Faculty profile not found. Please complete your profile first.");
      } else {
        setError("Failed to load students");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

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
      <>
        <PageHeader title="Students" subtitle={sectionName || "Loading..."} />
        <main className="p-6 lg:p-8">
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-slate-600">Loading students...</p>
            </div>
          </div>
        </main>
      </>
    );
  }

  if (error) {
    return (
      <>
        <PageHeader title="Students" />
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
      <PageHeader title="Students" subtitle={`Manage students in ${sectionName}`} />
      <main className="p-6 lg:p-8">
        <SectionCard
          title="All Students"
          subtitle={`${students.length} students in your section`}
          delay={0.1}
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
                  onClick={() => {}}
                  delay={0.1 * index}
                />
              ))}
            </div>
          )}
        </SectionCard>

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
      </main>
    </>
  );
};

export default FacultyStudents;







