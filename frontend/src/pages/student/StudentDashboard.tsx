import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "../../components/ui/PageHeader";
import { StatCard, SectionCard } from "../../components/ui/Cards";
import { 
  getStudentDashboard,
  getStudentAnnouncements,
  type StudentAnnouncement,
} from "../../services/dashboard";
import { getMyLeetCodeStats, type LeetCodeStats } from "../../services/leetcode";

const StudentDashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [gpa, setGpa] = useState<number | undefined>();
  const [cgpa, setCgpa] = useState<number | undefined>();
  const [attendance, setAttendance] = useState<Array<{
    subject: string;
    totalWorkingDays: number;
    presentDays: number;
    absentDays: number;
    percentage: number;
  }>>([]);
  const [announcements, setAnnouncements] = useState<StudentAnnouncement[]>([]);
  const [leetCodeStats, setLeetCodeStats] = useState<LeetCodeStats | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const summary = await getStudentDashboard();
        setGpa(summary.gpa);
        setCgpa(summary.cgpa);
        setAttendance(summary.attendance || []);

        // Load announcements
        try {
          const anncs = await getStudentAnnouncements();
          setAnnouncements(anncs);
        } catch {
          // Ignore errors
        }

        // Load LeetCode stats
        try {
          const stats = await getMyLeetCodeStats();
          setLeetCodeStats(stats);
        } catch {
          // Ignore errors
        }
      } catch (err: any) {
        if (err?.response?.status !== 401) {
          setError("Failed to load dashboard");
        }
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const pendingCount = announcements.filter(a => !a.completed).length;

  const overallAttendance = useMemo(() => {
    if (attendance.length === 0) return 0;
    const total = attendance.reduce((sum, a) => sum + a.percentage, 0);
    return Math.round(total / attendance.length);
  }, [attendance]);

  if (loading) {
    return (
      <>
        <PageHeader title="Dashboard" subtitle="Overview of your academic performance" />
        <main className="p-6">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <div className="w-8 h-8 border-2 border-slate-300 border-t-slate-600 rounded-full animate-spin mx-auto mb-3"></div>
              <p className="text-slate-500 text-sm">Loading dashboard...</p>
            </div>
          </div>
        </main>
      </>
    );
  }

  if (error) {
    return (
      <>
        <PageHeader title="Dashboard" subtitle="Overview of your academic performance" />
        <main className="p-6">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
            <p className="font-medium">{error}</p>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <PageHeader 
        title="Dashboard" 
        subtitle="Overview of your academic performance" 
      />
      
      <main className="p-6 space-y-6">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="GPA"
            value={gpa !== undefined ? gpa.toFixed(2) : "—"}
            subtitle="Current semester"
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            }
          />
          <StatCard
            title="CGPA"
            value={cgpa !== undefined ? cgpa.toFixed(2) : "—"}
            subtitle="Cumulative"
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
              </svg>
            }
          />
          <StatCard
            title="Attendance"
            value={`${overallAttendance}%`}
            subtitle={overallAttendance >= 75 ? "On track" : "Below 75%"}
            variant={overallAttendance >= 75 ? "success" : "warning"}
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            }
          />
          <StatCard
            title="Pending Links"
            value={pendingCount}
            subtitle={pendingCount === 0 ? "All completed" : "Action required"}
            variant={pendingCount === 0 ? "success" : "warning"}
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
              </svg>
            }
          />
        </div>

        {/* Recent Activity Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Last LeetCode Contest */}
          <SectionCard 
            title="Last LeetCode Contest" 
            subtitle="Recent competitive programming activity"
            action={
              <button
                onClick={() => navigate("/student/leetcode")}
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                View All →
              </button>
            }
          >
            {leetCodeStats ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Contest:</span>
                  <span className="text-sm font-medium text-slate-900">
                    {leetCodeStats.lastContestName || "No contest attended yet"}
                  </span>
                </div>
                {leetCodeStats.lastContestDate && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">Date:</span>
                    <span className="text-sm text-slate-700">
                      {new Date(leetCodeStats.lastContestDate).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Status:</span>
                  <span
                    className={`text-sm font-medium ${
                      leetCodeStats.lastContestStatus === "ATTENDED"
                        ? "text-green-600"
                        : "text-gray-500"
                    }`}
                  >
                    {leetCodeStats.lastContestStatus === "ATTENDED" ? "✅ Attended" : "❌ Not Attended"}
                  </span>
                </div>
                {leetCodeStats.lastContestStatus === "ATTENDED" && leetCodeStats.lastContestProblemsSolved !== null && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">Problems Solved:</span>
                    <span className="text-sm font-semibold text-blue-600">
                      {leetCodeStats.lastContestProblemsSolved}
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-slate-500 text-center py-4">No LeetCode data available</p>
            )}
          </SectionCard>

          {/* Recent Marks Update */}
          <SectionCard 
            title="Recent Marks Update" 
            subtitle="Latest assessment scores"
            action={
              <button
                onClick={() => navigate("/student/marks")}
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                View All →
              </button>
            }
          >
            <div className="space-y-2">
              <p className="text-sm text-slate-600">
                View detailed marks breakdown by subject and assessment type.
              </p>
              <button
                onClick={() => navigate("/student/marks")}
                className="w-full mt-3 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition-colors"
              >
                View My Marks
              </button>
            </div>
          </SectionCard>
        </div>

        {/* Quick Links */}
        <SectionCard 
          title="Quick Actions" 
          subtitle="Navigate to detailed sections"
        >
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <button
              onClick={() => navigate("/student/marks")}
              className="p-4 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors text-left"
            >
              <div className="text-slate-400 mb-2">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <p className="text-sm font-medium text-slate-900">My Marks</p>
            </button>
            <button
              onClick={() => navigate("/student/attendance")}
              className="p-4 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors text-left"
            >
              <div className="text-slate-400 mb-2">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <p className="text-sm font-medium text-slate-900">Attendance</p>
            </button>
            <button
              onClick={() => navigate("/student/leetcode")}
              className="p-4 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors text-left"
            >
              <div className="text-slate-400 mb-2">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                </svg>
              </div>
              <p className="text-sm font-medium text-slate-900">LeetCode</p>
            </button>
            <button
              onClick={() => navigate("/student/links")}
              className="p-4 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors text-left"
            >
              <div className="text-slate-400 mb-2">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                </svg>
              </div>
              <p className="text-sm font-medium text-slate-900">Links</p>
            </button>
          </div>
        </SectionCard>
      </main>
    </>
  );
};

export default StudentDashboard;

