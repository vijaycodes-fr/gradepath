import { useEffect, useState } from "react";
import { DashboardLayout } from "../../components/ui/DashboardLayout";
import { PageHeader } from "../../components/ui/PageHeader";
import { getAttendanceSummary } from "../../services/leetcode";
import api from "../../api/axios";

interface AttendanceSummary {
  summary: {
    totalStudents: number;
    studentsWithLeetCode: number;
    studentsWithoutLeetCode: number;
    overallParticipationRate: number;
    totalContestsTracked: number;
  };
  contests: Array<{
    contestId: string;
    contestName: string;
    contestType: string;
    contestDate: string;
    totalStudents: number;
    participated: number;
    participationRate: number;
  }>;
  studentDetails: Array<{
    studentId: string;
    studentName: string;
    registerNumber: string;
    leetcodeUsername: string;
    totalSolved: number;
    easySolved?: number;
    mediumSolved?: number;
    hardSolved?: number;
    contestRating: number | null;
    contestsAttended: number;
    lastContestName: string | null;
    lastContestDate: string | null;
    lastContestStatus: "ATTENDED" | "NOT_ATTENDED" | null;
    lastContestProblemsSolved: number | null;
    lastSyncedAt: string | null;
    attendances: Array<{
      contestName: string;
      contestType: string;
      contestDate: string;
      status: "Attended" | "Not Attended";
    }>;
  }>;
}

const FacultyLeetCode = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<AttendanceSummary | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<"idle" | "syncing" | "success" | "error">("idle");
  
  const [filterType] = useState<string>("all");
  const [filterDate] = useState<string>("");

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const summaryData = await getAttendanceSummary();
      setSummary(summaryData);
      if (summaryData.summary.totalStudents === 0) {
        setError("No students found in your section. Please verify your faculty profile settings.");
      }
    } catch (err: any) {
      console.error("Error loading LeetCode data:", err);
      const errorMsg = err?.response?.data?.message || err?.message || "Failed to load LeetCode data";
      if (err?.response?.status === 404) {
        setError("Faculty profile not found. Please contact administrator to set up your faculty profile.");
      } else {
        setError(errorMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleManualSync = async () => {
    try {
      setSyncing(true);
      setSyncStatus("syncing");
      await api.post("/leetcode/sync");
      setSyncStatus("success");
      setTimeout(() => {
        loadData();
        setSyncStatus("idle");
      }, 10000);
    } catch (err: any) {
      setSyncStatus("error");
      console.error("Sync error:", err);
      setTimeout(() => setSyncStatus("idle"), 3000);
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredContests = summary?.contests.filter((contest) => {
    if (filterType !== "all" && contest.contestType !== filterType) return false;
    if (filterDate && !contest.contestDate.startsWith(filterDate)) return false;
    return true;
  }) || [];

  // Calculate averages
  const avgProblemsSolved = summary?.studentDetails && summary.studentDetails.length > 0
    ? Math.round(summary.studentDetails.reduce((sum, s) => sum + s.totalSolved, 0) / summary.studentDetails.length)
    : 0;
  
  const totalContestsAttended = summary?.studentDetails.reduce((sum, s) => sum + s.contestsAttended, 0) || 0;

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-slate-200 border-t-slate-600 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-slate-600">Loading LeetCode data...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error && !summary) {
    return (
      <DashboardLayout>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
          <p className="font-semibold">{error}</p>
        </div>
      </DashboardLayout>
    );
  }

  const lastSynced = summary?.studentDetails?.[0]?.lastSyncedAt
    ? new Date(summary.studentDetails[0].lastSyncedAt)
    : null;

  return (
    <DashboardLayout>
      <div className="-m-6 lg:-m-8">
        <div className="-mx-6 lg:-mx-8 px-4">
          <PageHeader
            title="LeetCode Analytics"
            subtitle="Automated Competitive Programming Participation Tracking"
            actions={
              <button
                onClick={handleManualSync}
                disabled={syncing}
                className={`px-3 py-1.5 rounded-lg font-medium text-sm border transition-colors whitespace-nowrap ${
                  syncing || syncStatus === "syncing"
                    ? "bg-slate-400 text-white border-slate-500 cursor-not-allowed"
                    : syncStatus === "success"
                    ? "bg-green-600 text-white border-green-700 hover:bg-green-700"
                    : syncStatus === "error"
                    ? "bg-red-600 text-white border-red-700 hover:bg-red-700"
                    : "bg-blue-600 text-white border-blue-700 hover:bg-blue-700"
                }`}
              >
                {syncing || syncStatus === "syncing" ? "🔄 Syncing..." : syncStatus === "success" ? "✅ Synced" : syncStatus === "error" ? "❌ Error" : "🔄 Sync Now"}
              </button>
            }
          />
        </div>

        <div className="px-4 py-3">
          <div className="grid grid-cols-1 xl:grid-cols-[3fr_1fr] gap-3 items-start">
        {/* Left Column - Main Content: Combined Participation Container */}
        <div className="min-w-0 flex flex-col">
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden flex-1 flex flex-col">
            {/* Contest Participation Section */}
            <div className="border-b border-slate-200">
              <div className="px-3 py-2 bg-slate-50 border-b border-slate-200">
                <h2 className="text-xs font-semibold text-slate-900 uppercase tracking-wide">Contest Participation</h2>
              </div>
              {filteredContests.length === 0 ? (
                <div className="p-2.5">
                  <div className="bg-blue-50 border border-blue-200 rounded p-2 text-xs text-blue-700">
                    <p className="font-medium mb-0.5">No contests detected yet</p>
                    <p className="text-xs">Contest data will appear once students participate in LeetCode Weekly or Biweekly contests. Profile statistics are shown below.</p>
                  </div>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50 border-b border-slate-200 sticky top-0 z-10">
                      <tr>
                        <th className="px-2 py-1.5 text-left text-xs font-semibold text-slate-700">Contest</th>
                        <th className="px-2 py-1.5 text-left text-xs font-semibold text-slate-700">Type</th>
                        <th className="px-2 py-1.5 text-left text-xs font-semibold text-slate-700">Date</th>
                        <th className="px-2 py-1.5 text-left text-xs font-semibold text-slate-700">Participated</th>
                        <th className="px-2 py-1.5 text-left text-xs font-semibold text-slate-700">Rate</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {filteredContests.map((contest) => (
                        <tr key={contest.contestId} className="hover:bg-slate-50 transition-colors">
                          <td className="px-2 py-1.5 text-sm text-slate-900 font-medium">{contest.contestName}</td>
                          <td className="px-2 py-1.5 text-sm text-slate-600">{contest.contestType}</td>
                          <td className="px-2 py-1.5 text-sm text-slate-600">
                            {new Date(contest.contestDate).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </td>
                          <td className="px-2 py-1.5 text-sm text-slate-900">{contest.participated}/{contest.totalStudents}</td>
                          <td className="px-2 py-1.5">
                            <span className={`font-medium text-xs ${
                              contest.participationRate >= 50 ? "text-green-600" : "text-slate-600"
                            }`}>
                              {contest.participationRate.toFixed(1)}%
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Student Participation Section */}
            <div className="flex-1 flex flex-col min-h-0">
              <div className="px-3 py-2 bg-slate-50 border-b border-slate-200 flex-shrink-0">
                <h2 className="text-xs font-semibold text-slate-900 uppercase tracking-wide">Student Participation</h2>
              </div>
              {!summary?.studentDetails || summary.studentDetails.length === 0 ? (
                <div className="p-2.5 flex-shrink-0">
                  <div className="bg-slate-50 border border-slate-200 rounded p-2 text-xs text-slate-600">
                    <p>No student data available. Ensure students have their LeetCode usernames set in their profiles.</p>
                  </div>
                </div>
              ) : (
                <div className="flex-1 overflow-x-auto overflow-y-auto min-h-0">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50 border-b border-slate-200 sticky top-0 z-10">
                      <tr>
                        <th className="px-2 py-1.5 text-left text-xs font-semibold text-slate-700 whitespace-nowrap">Student</th>
                        <th className="px-2 py-1.5 text-left text-xs font-semibold text-slate-700 whitespace-nowrap">Reg. No.</th>
                        <th className="px-2 py-1.5 text-left text-xs font-semibold text-slate-700 whitespace-nowrap">LeetCode</th>
                        <th className="px-2 py-1.5 text-left text-xs font-semibold text-slate-700 whitespace-nowrap">Solved</th>
                        <th className="px-2 py-1.5 text-left text-xs font-semibold text-slate-700 whitespace-nowrap">Easy</th>
                        <th className="px-2 py-1.5 text-left text-xs font-semibold text-slate-700 whitespace-nowrap">Med</th>
                        <th className="px-2 py-1.5 text-left text-xs font-semibold text-slate-700 whitespace-nowrap">Hard</th>
                        <th className="px-2 py-1.5 text-left text-xs font-semibold text-slate-700 whitespace-nowrap">Rating</th>
                        <th className="px-2 py-1.5 text-left text-xs font-semibold text-slate-700 whitespace-nowrap">Contests</th>
                        <th className="px-2 py-1.5 text-left text-xs font-semibold text-slate-700 whitespace-nowrap">Last Contest</th>
                        <th className="px-2 py-1.5 text-left text-xs font-semibold text-slate-700 whitespace-nowrap">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {summary.studentDetails.map((student) => (
                        <tr key={student.studentId} className="hover:bg-slate-50 transition-colors">
                          <td className="px-2 py-1.5 text-sm text-slate-900 font-medium">{student.studentName}</td>
                          <td className="px-2 py-1.5 text-xs text-slate-600">{student.registerNumber}</td>
                          <td className="px-2 py-1.5">
                            {student.leetcodeUsername && student.leetcodeUsername !== "Not set" ? (
                              <a
                                href={`https://leetcode.com/${student.leetcodeUsername}/`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-600 hover:underline text-xs"
                              >
                                {student.leetcodeUsername}
                              </a>
                            ) : (
                              <span className="text-slate-400 text-xs">—</span>
                            )}
                          </td>
                          <td className="px-2 py-1.5 text-sm text-slate-900 font-semibold">{student.totalSolved || 0}</td>
                          <td className="px-2 py-1.5 text-sm text-green-600 font-medium">{student.easySolved || 0}</td>
                          <td className="px-2 py-1.5 text-sm text-amber-600 font-medium">{student.mediumSolved || 0}</td>
                          <td className="px-2 py-1.5 text-sm text-red-600 font-medium">{student.hardSolved || 0}</td>
                          <td className="px-2 py-1.5 text-sm text-slate-600">
                            {student.contestRating ? (
                              <span className="text-xs">{student.contestRating.toLocaleString()}</span>
                            ) : (
                              <span className="text-slate-400 text-xs">—</span>
                            )}
                          </td>
                          <td className="px-2 py-1.5 text-sm text-slate-600">{student.contestsAttended || 0}</td>
                          <td className="px-2 py-1.5 text-xs text-slate-600">
                            <div className="flex flex-col gap-0.5 min-w-[120px]">
                              <span className="font-medium truncate">{student.lastContestName || "—"}</span>
                              {student.lastContestStatus === "ATTENDED" && student.lastContestProblemsSolved !== null && (
                                <span className="text-blue-600">
                                  {student.lastContestProblemsSolved} solved
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-2 py-1.5">
                            {student.lastContestStatus ? (
                              <span
                                className={`text-xs font-medium px-1.5 py-0.5 rounded whitespace-nowrap ${
                                  student.lastContestStatus === "ATTENDED"
                                    ? "bg-green-100 text-green-700"
                                    : "bg-gray-100 text-gray-600"
                                }`}
                              >
                                {student.lastContestStatus === "ATTENDED" ? "Attended" : "Not Attended"}
                              </span>
                            ) : (
                              <span className="text-slate-400 text-xs">—</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column - Sidebar: Combined Summary + Sync Container */}
        <div className="min-w-0 flex flex-col gap-3">
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden flex-shrink-0">
            {/* Summary Section */}
            <div className="border-b border-slate-200">
              <div className="px-3 py-2 bg-slate-50 border-b border-slate-200">
                <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-wide">Summary</h3>
              </div>
              <div className="p-2.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0 flex-1">
                    <span className="text-slate-400 text-xs">👥</span>
                    <span className="text-xs text-slate-600 truncate">Total Students</span>
                  </div>
                  <span className="text-sm font-bold text-slate-900 whitespace-nowrap">{summary?.summary.totalStudents || 0}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0 flex-1">
                    <span className="text-slate-400 text-xs">🔗</span>
                    <span className="text-xs text-slate-600 truncate">With LeetCode ID</span>
                  </div>
                  <span className="text-sm font-bold text-slate-900 whitespace-nowrap">{summary?.summary.studentsWithLeetCode || 0}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0 flex-1">
                    <span className="text-slate-400 text-xs">📊</span>
                    <span className="text-xs text-slate-600 truncate">Avg Problems Solved</span>
                  </div>
                  <span className="text-sm font-bold text-slate-900 whitespace-nowrap">{avgProblemsSolved}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0 flex-1">
                    <span className="text-slate-400 text-xs">🏆</span>
                    <span className="text-xs text-slate-600 truncate">Total Contests Attended</span>
                  </div>
                  <span className="text-sm font-bold text-slate-900 whitespace-nowrap">{totalContestsAttended}</span>
                </div>
              </div>
            </div>

            {/* Sync Status Section */}
            <div>
              <div className="px-3 py-2 bg-slate-50 border-b border-slate-200">
                <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-wide">Sync Status</h3>
              </div>
              <div className="p-2.5 space-y-2">
                {lastSynced ? (
                  <div className="text-xs text-slate-600">
                    <p className="font-medium text-slate-900 mb-0.5">Last synced:</p>
                    <p className="text-xs">{lastSynced.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</p>
                    <p className="text-slate-500 text-xs mt-0.5">
                      {Math.round((Date.now() - lastSynced.getTime()) / 60000)} minutes ago
                    </p>
                  </div>
                ) : (
                  <div className="text-xs text-slate-600">
                    <p>No sync data available</p>
                  </div>
                )}
                <button
                  onClick={handleManualSync}
                  disabled={syncing}
                  className="w-full px-2 py-1.5 bg-blue-600 text-white rounded font-medium text-xs hover:bg-blue-700 border border-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {syncing ? "Syncing..." : "🔄 Sync Now"}
                </button>
              </div>
            </div>
          </div>

          {/* Info Card */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-2.5 flex-shrink-0">
            <h3 className="text-xs font-semibold text-blue-900 mb-1">Note</h3>
            <p className="text-xs text-blue-700 leading-relaxed">
              Contest participation is tracked automatically. Data updates weekly on Sundays. Students must have their LeetCode username set in their profile.
            </p>
          </div>
        </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default FacultyLeetCode;
