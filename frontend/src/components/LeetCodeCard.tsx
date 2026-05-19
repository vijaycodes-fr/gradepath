import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { SectionCard } from "./ui/Cards";
import { getAttendanceSummary, type AttendanceSummary } from "../services/leetcode";

export const LeetCodeCard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<AttendanceSummary | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const summaryData = await getAttendanceSummary();
        setData(summaryData);
      } catch (err: any) {
        console.error("Failed to load LeetCode summary:", err);
        // Don't show error in card - just show empty state
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <SectionCard
      title="LeetCode Contest Tracking"
      subtitle="Automated Competitive Programming Participation"
      action={
        <button
          onClick={() => navigate("/faculty/leetcode")}
          className="px-4 py-2 bg-slate-600 text-white rounded-lg font-medium text-sm hover:bg-slate-700 border border-slate-700 transition-colors"
        >
          View LeetCode Participation
        </button>
      }
    >
      {loading ? (
        <div className="flex items-center justify-center py-8">
          <div className="w-6 h-6 border-2 border-slate-300 border-t-slate-600 rounded-full animate-spin"></div>
        </div>
      ) : data ? (
        <div className="space-y-4">
          {/* Summary Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
              <p className="text-xs text-slate-600 mb-1">Total Contests</p>
              <p className="text-xl font-semibold text-slate-900">
                {data.summary.totalContestsTracked}
              </p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
              <p className="text-xs text-slate-600 mb-1">Students Tracked</p>
              <p className="text-xl font-semibold text-slate-900">
                {data.summary.studentsWithLeetCode}
              </p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
              <p className="text-xs text-slate-600 mb-1">Participation %</p>
              <p className="text-xl font-semibold text-slate-900">
                {data.summary.overallParticipationRate.toFixed(1)}%
              </p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
              <p className="text-xs text-slate-600 mb-1">Total Students</p>
              <p className="text-xl font-semibold text-slate-900">
                {data.summary.totalStudents}
              </p>
            </div>
          </div>

          {/* Section Summary */}
          {data.studentDetails && data.studentDetails.length > 0 && (
            <div className="border-t border-slate-200 pt-4">
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <p className="text-xs text-blue-600 mb-1">Average Problems Solved</p>
                  <p className="text-lg font-semibold text-blue-900">
                    {Math.round(
                      data.studentDetails.reduce((sum, s) => sum + s.totalSolved, 0) /
                        data.studentDetails.length
                    )}
                  </p>
                </div>
                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                  <p className="text-xs text-green-600 mb-1">Total Contests Attended</p>
                  <p className="text-lg font-semibold text-green-900">
                    {data.studentDetails.reduce((sum, s) => sum + s.contestsAttended, 0)}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Student Summary Table */}
          {data.studentDetails && data.studentDetails.length > 0 && (
            <div className="border-t border-slate-200 pt-4">
              <h4 className="text-sm font-semibold text-slate-700 mb-3">Student Overview</h4>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="px-3 py-2 text-left text-xs font-semibold text-slate-700">Student</th>
                      <th className="px-3 py-2 text-left text-xs font-semibold text-slate-700">Register No.</th>
                    <th className="px-3 py-2 text-left text-xs font-semibold text-slate-700">LeetCode</th>
                    <th className="px-3 py-2 text-left text-xs font-semibold text-slate-700">Solved</th>
                    <th className="px-3 py-2 text-left text-xs font-semibold text-slate-700">Contests</th>
                    <th className="px-3 py-2 text-left text-xs font-semibold text-slate-700">Rating</th>
                    <th className="px-3 py-2 text-left text-xs font-semibold text-slate-700">Last Contest</th>
                    <th className="px-3 py-2 text-left text-xs font-semibold text-slate-700">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {data.studentDetails.slice(0, 5).map((student) => (
                      <tr key={student.studentId} className="hover:bg-slate-50">
                        <td className="px-3 py-2 text-slate-900">{student.studentName}</td>
                        <td className="px-3 py-2 text-slate-600">{student.registerNumber}</td>
                        <td className="px-3 py-2">
                          {student.leetcodeUsername && student.leetcodeUsername !== "Not set" ? (
                            <a
                              href={`https://leetcode.com/${student.leetcodeUsername}/`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:underline"
                            >
                              {student.leetcodeUsername}
                            </a>
                          ) : (
                            <span className="text-slate-400">Not set</span>
                          )}
                        </td>
                        <td className="px-3 py-2 text-slate-900 font-medium">{student.totalSolved}</td>
                        <td className="px-3 py-2 text-slate-600">{student.contestsAttended}</td>
                        <td className="px-3 py-2 text-slate-600">
                          {student.contestRating ? student.contestRating.toLocaleString() : "—"}
                        </td>
                        <td className="px-3 py-2 text-slate-600">
                          {student.lastContestName || "—"}
                        </td>
                        <td className="px-3 py-2">
                          {student.lastContestStatus ? (
                            <span
                              className={`text-xs font-medium px-2 py-1 rounded ${
                                student.lastContestStatus === "ATTENDED"
                                  ? "bg-green-100 text-green-700"
                                  : "bg-gray-100 text-gray-600"
                              }`}
                            >
                              {student.lastContestStatus === "ATTENDED" ? "Attended" : "Not Attended"}
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {data.studentDetails.length > 5 && (
                <p className="text-xs text-slate-500 mt-2 text-center">
                  Showing 5 of {data.studentDetails.length} students
                </p>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="text-center py-8 text-slate-500">
          <p className="text-sm">Loading LeetCode data...</p>
        </div>
      )}
    </SectionCard>
  );
};


