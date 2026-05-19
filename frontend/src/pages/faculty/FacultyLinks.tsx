import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../../auth/AuthContext";
import { PageHeader } from "../../components/ui/PageHeader";
import { SectionCard } from "../../components/ui/Cards";
import {
  getFacultyAnnouncements,
  getFacultyStudents,
  createAnnouncement,
  deleteAnnouncement,
  type FacultyAnnouncement,
  type SectionStudent,
} from "../../services/dashboard";

const FacultyLinks = () => {
  const { logout } = useAuth();
  const [announcements, setAnnouncements] = useState<FacultyAnnouncement[]>([]);
  const [students, setStudents] = useState<SectionStudent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formTitle, setFormTitle] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formLink, setFormLink] = useState("");
  const [expandedLink, setExpandedLink] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const [anncs, sectionData] = await Promise.all([
        getFacultyAnnouncements(),
        getFacultyStudents(),
      ]);
      setAnnouncements(anncs);
      setStudents(sectionData.students);
      setError(null);
    } catch (err: any) {
      if (err?.response?.status === 401) logout();
      else {
        setError("Failed to load links");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCreateLink = async (e: FormEvent) => {
    e.preventDefault();
    if (!formTitle || !formLink) {
      setFormError("Title and link are required");
      return;
    }

    setFormLoading(true);
    setFormError(null);

    try {
      await createAnnouncement({
        title: formTitle,
        description: formDescription || undefined,
        link: formLink,
      });
      setFormTitle("");
      setFormDescription("");
      setFormLink("");
      setShowAddModal(false);
      await loadData();
    } catch (err: any) {
      setFormError(err?.response?.data?.message || "Failed to create link");
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteLink = async (id: string) => {
    if (!confirm("Are you sure you want to delete this link?")) return;

    try {
      await deleteAnnouncement(id);
      await loadData();
    } catch (err: any) {
      alert(err?.response?.data?.message || "Failed to delete link");
    }
  };

  // Get students who haven't completed a specific announcement
  const getIncompleteStudents = (announcement: FacultyAnnouncement) => {
    if (!announcement.statuses || announcement.completedCount === announcement.totalStudents) {
      return [];
    }
    
    // Get student IDs who have completed
    const completedStudentIds = new Set(
      announcement.statuses
        .filter(s => s.completed)
        .map(s => s.studentId)
    );
    
    // Return students who haven't completed
    return students.filter(student => !completedStudentIds.has(student.id));
  };
  
  const getIncompleteCount = (announcement: FacultyAnnouncement) => {
    return Math.max(0, announcement.totalStudents - announcement.completedCount);
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return (
      <>
        <PageHeader title="Links & Polls" subtitle="Loading..." />
        <main className="p-6 lg:p-8">
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-slate-600">Loading links...</p>
            </div>
          </div>
        </main>
      </>
    );
  }

  if (error) {
    return (
      <>
        <PageHeader title="Links & Polls" />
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
      <PageHeader title="Links & Polls" subtitle="Manage external links and track completion" />
      <main className="p-6 lg:p-8">
        <SectionCard
          title="All Links"
          subtitle={`${announcements.length} links created`}
          delay={0.1}
          action={
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-medium text-sm shadow-md shadow-indigo-500/20 hover:shadow-lg transition-all"
            >
              + Add Link
            </motion.button>
          }
        >
          {announcements.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                </svg>
              </div>
              <p className="text-slate-500">No links created yet.</p>
              <p className="text-slate-400 text-sm mt-1">Create a link to share with students.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {announcements.map((announcement, index) => {
                const incompleteCount = getIncompleteCount(announcement);
                const incompleteStudents = getIncompleteStudents(announcement);
                const isExpanded = expandedLink === announcement.id;
                
                return (
                  <motion.div
                    key={announcement.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 * index }}
                    className="p-4 bg-white border border-slate-200 rounded-xl hover:shadow-md transition-all"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <h4 className="font-semibold text-slate-900">{announcement.title}</h4>
                          <button
                            onClick={() => handleDeleteLink(announcement.id)}
                            className="text-red-500 hover:text-red-700 text-sm"
                            title="Delete link"
                          >
                            🗑️
                          </button>
                        </div>
                        {announcement.description && (
                          <p className="text-sm text-slate-500 mt-1">{announcement.description}</p>
                        )}
                        {announcement.link && (
                          <a
                            href={announcement.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-indigo-600 hover:text-indigo-700 mt-2 inline-block break-all"
                          >
                            {announcement.link}
                          </a>
                        )}
                        {incompleteCount > 0 && (
                          <button
                            onClick={() => setExpandedLink(isExpanded ? null : announcement.id)}
                            className="mt-3 text-sm text-amber-600 hover:text-amber-700 font-medium flex items-center gap-2"
                          >
                            <span>{isExpanded ? "▼" : "▶"}</span>
                            <span>{incompleteCount} student(s) not completed - Click to view</span>
                          </button>
                        )}
                      </div>
                      <div className="text-right ml-4">
                        <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                          announcement.completedCount === announcement.totalStudents
                            ? 'bg-green-100 text-green-700'
                            : 'bg-amber-100 text-amber-700'
                        }`}>
                          {announcement.completedCount}/{announcement.totalStudents}
                        </div>
                        <p className="text-xs text-slate-400 mt-1">completed</p>
                      </div>
                    </div>
                    
                    {/* Incomplete Students List */}
                    {isExpanded && incompleteCount > 0 && (
                      <div className="mt-4 pt-4 border-t border-slate-200">
                        <h5 className="text-sm font-semibold text-slate-700 mb-3">
                          Students Not Completed ({incompleteCount}):
                        </h5>
                        {incompleteStudents.length > 0 ? (
                          <div className="space-y-2 max-h-64 overflow-y-auto">
                            {incompleteStudents.map((student) => (
                              <div
                                key={student.id}
                                className="flex items-center justify-between p-2 bg-amber-50 rounded-lg border border-amber-200"
                              >
                                <div>
                                  <p className="text-sm font-medium text-slate-900">
                                    {student.name || "No Name"}
                                  </p>
                                  <p className="text-xs text-slate-500">{student.registerNumber}</p>
                                </div>
                                <span className="text-xs text-amber-600 font-medium px-2 py-1 bg-amber-100 rounded">
                                  Pending
                                </span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
                            <p className="text-sm text-amber-700">
                              Unable to determine specific students. {incompleteCount} student(s) have not marked this link as completed.
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          )}
        </SectionCard>

        {/* Add Link Modal */}
        <AnimatePresence>
          {showAddModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => setShowAddModal(false)}
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-white border border-slate-200 rounded-2xl shadow-xl max-w-md w-full p-6"
              >
                <h2 className="text-2xl font-bold text-slate-900 mb-4">Create New Link</h2>
                
                <form onSubmit={handleCreateLink} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Title <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formTitle}
                      onChange={(e) => setFormTitle(e.target.value)}
                      placeholder="e.g., Hackathon Registration"
                      required
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Description (Optional)
                    </label>
                    <textarea
                      value={formDescription}
                      onChange={(e) => setFormDescription(e.target.value)}
                      placeholder="Add a description..."
                      rows={3}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Link URL <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="url"
                      value={formLink}
                      onChange={(e) => setFormLink(e.target.value)}
                      placeholder="https://example.com"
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
                      onClick={() => {
                        setShowAddModal(false);
                        setFormError(null);
                        setFormTitle("");
                        setFormDescription("");
                        setFormLink("");
                      }}
                      className="flex-1 px-4 py-3 bg-slate-100 text-slate-700 rounded-xl font-semibold hover:bg-slate-200 border border-slate-200 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={formLoading}
                      className="flex-1 px-4 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all disabled:opacity-50"
                    >
                      {formLoading ? "Creating..." : "Create Link"}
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

export default FacultyLinks;




