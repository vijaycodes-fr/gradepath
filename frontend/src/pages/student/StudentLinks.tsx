import { useEffect, useState } from "react";
import { PageHeader } from "../../components/ui/PageHeader";
import { SectionCard } from "../../components/ui/Cards";
import { 
  getStudentAnnouncements,
  markAnnouncementComplete,
  type StudentAnnouncement,
} from "../../services/dashboard";

const StudentLinks = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [announcements, setAnnouncements] = useState<StudentAnnouncement[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const data = await getStudentAnnouncements();
        setAnnouncements(data);
        setError(null);
      } catch (err: any) {
        setError(err?.response?.data?.message || "Failed to load links");
        setAnnouncements([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleToggleComplete = async (id: string, currentStatus: boolean) => {
    try {
      await markAnnouncementComplete(id, !currentStatus);
      setAnnouncements(prev => prev.map(a => 
        a.id === id 
          ? { ...a, completed: !currentStatus, completedAt: !currentStatus ? new Date().toISOString() : null }
          : a
      ));
    } catch {
      alert("Failed to update status");
    }
  };

  const pendingCount = announcements.filter(a => !a.completed).length;
  const completedCount = announcements.filter(a => a.completed).length;

  if (loading) {
    return (
      <>
        <PageHeader title="Links & Registrations" subtitle="Faculty-posted tasks and links" />
        <main className="p-6">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <div className="w-8 h-8 border-2 border-slate-300 border-t-slate-600 rounded-full animate-spin mx-auto mb-3"></div>
              <p className="text-slate-500 text-sm">Loading links...</p>
            </div>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <PageHeader 
        title="Links & Registrations" 
        subtitle="Faculty-posted tasks and links" 
      />
      
      <main className="p-6 space-y-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white border border-slate-200 rounded-lg p-4">
            <div className="text-sm text-slate-600 mb-1">Total Links</div>
            <div className="text-3xl font-bold text-slate-900">{announcements.length}</div>
          </div>
          <div className="bg-white border border-slate-200 rounded-lg p-4">
            <div className="text-sm text-slate-600 mb-1">Pending</div>
            <div className={`text-3xl font-bold ${pendingCount > 0 ? "text-amber-600" : "text-slate-900"}`}>
              {pendingCount}
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-lg p-4">
            <div className="text-sm text-slate-600 mb-1">Completed</div>
            <div className="text-3xl font-bold text-green-600">{completedCount}</div>
          </div>
        </div>

        {/* Links List */}
        {error ? (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
            <p className="font-medium">{error}</p>
          </div>
        ) : announcements.length > 0 ? (
          <SectionCard title="All Links & Tasks">
            <div className="space-y-4">
              {announcements.map((announcement) => (
                <div
                  key={announcement.id}
                  className={`p-5 rounded-lg border transition-colors ${
                    announcement.completed
                      ? "bg-green-50 border-green-200"
                      : "bg-white border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="text-lg font-semibold text-slate-900">{announcement.title}</h4>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
                          announcement.completed
                            ? "bg-green-100 text-green-700"
                            : "bg-amber-100 text-amber-700"
                        }`}>
                          {announcement.completed ? "Completed" : "Pending"}
                        </span>
                      </div>
                      
                      {announcement.description && (
                        <p className="text-slate-600 text-sm mb-3">{announcement.description}</p>
                      )}
                      
                      <div className="flex items-center gap-4 mb-3">
                        <a
                          href={announcement.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-700 text-sm font-medium break-all underline"
                        >
                          {announcement.link}
                        </a>
                      </div>
                      
                      <div className="flex items-center gap-4 text-xs text-slate-500">
                        <span>Posted by: {announcement.postedBy}</span>
                        <span>•</span>
                        <span>Posted: {new Date(announcement.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}</span>
                        {announcement.completed && announcement.completedAt && (
                          <>
                            <span>•</span>
                            <span className="text-green-600">
                              Completed: {new Date(announcement.completedAt).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              })}
                            </span>
                          </>
                        )}
                        {announcement.expiresAt && (
                          <>
                            <span>•</span>
                            <span className={new Date(announcement.expiresAt) < new Date() ? "text-red-600" : ""}>
                              Expires: {new Date(announcement.expiresAt).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              })}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                    
                    <button
                      onClick={() => handleToggleComplete(announcement.id, announcement.completed)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                        announcement.completed
                          ? "bg-slate-100 text-slate-700 hover:bg-slate-200"
                          : "bg-slate-900 text-white hover:bg-slate-800"
                      }`}
                    >
                      {announcement.completed ? "Mark Pending" : "Mark Complete"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>
        ) : (
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-8 text-center">
            <p className="text-slate-600">No links or announcements available</p>
            <p className="text-sm text-slate-500 mt-2">Links posted by your faculty will appear here.</p>
          </div>
        )}
      </main>
    </>
  );
};

export default StudentLinks;

