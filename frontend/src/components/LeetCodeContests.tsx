import { useEffect, useState } from "react";
import { getMyLeetCodeStats, type LeetCodeStats } from "../services/leetcode";
import { SectionCard } from "./ui/Cards";

interface LeetCodeContestsProps {
  // No props needed - uses JWT to identify student
}

export const LeetCodeContests = ({}: LeetCodeContestsProps) => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<LeetCodeStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        // Always use /me endpoint for students (uses JWT)
        const data = await getMyLeetCodeStats();
        setStats(data);
      } catch (err) {
        setError("Failed to load LeetCode data");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return (
      <SectionCard title="LeetCode Activity" subtitle="Loading...">
        <div className="flex items-center justify-center py-8">
          <div className="w-6 h-6 border-2 border-gray-300 border-t-slate-600 rounded-full animate-spin"></div>
        </div>
      </SectionCard>
    );
  }

  if (error) {
    return (
      <SectionCard title="LeetCode Activity" subtitle={error}>
        <div className="text-center py-8 text-gray-500">{error}</div>
      </SectionCard>
    );
  }

  // Always show meaningful data, never empty
  const lastSynced = stats?.lastSyncedAt
    ? new Date(stats.lastSyncedAt)
    : null;

  const lastContestName = stats?.lastContestName || "No contests tracked yet";
  const lastContestDate = stats?.lastContestDate
    ? new Date(stats.lastContestDate)
    : null;
  const lastContestStatus = stats?.lastContestStatus || "NOT_ATTENDED";

  return (
    <SectionCard
      title="LeetCode Activity"
      subtitle={
        lastSynced
          ? `Data synced automatically from LeetCode (last updated: ${lastSynced.toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })})`
          : "Data synced automatically from LeetCode"
      }
    >
      <div className="space-y-4">
                {/* Last Contest Section */}
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                  <h4 className="text-sm font-semibold text-slate-700 mb-3">Last Contest</h4>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-600">Contest Name:</span>
                      <span className="text-sm font-medium text-slate-900">{lastContestName}</span>
                    </div>
                    {lastContestDate && (
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-slate-600">Date:</span>
                        <span className="text-sm text-slate-700">
                          {lastContestDate.toLocaleDateString("en-US", {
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
                          lastContestStatus === "ATTENDED"
                            ? "text-green-600"
                            : "text-gray-500"
                        }`}
                      >
                        {lastContestStatus === "ATTENDED" ? "✅ Attended" : "❌ Not Attended"}
                      </span>
                    </div>
                    {lastContestStatus === "ATTENDED" && stats?.lastContestProblemsSolved !== null && stats?.lastContestProblemsSolved !== undefined && (
                      <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                        <span className="text-sm text-slate-600">Problems Solved:</span>
                        <span className="text-sm font-semibold text-blue-600">
                          {stats.lastContestProblemsSolved}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

        {/* Problems Solved Section */}
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
          <h4 className="text-sm font-semibold text-slate-700 mb-3">Problems Solved</h4>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-600">Total Solved:</span>
              <span className="text-base font-semibold text-slate-900">
                {stats?.totalSolved || 0}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200">
              <div className="text-center">
                <div className="text-xs text-slate-500 mb-1">Easy</div>
                <div className="text-sm font-medium text-green-600">
                  {stats?.easySolved || 0}
                </div>
              </div>
              <div className="text-center">
                <div className="text-xs text-slate-500 mb-1">Medium</div>
                <div className="text-sm font-medium text-amber-600">
                  {stats?.mediumSolved || 0}
                </div>
              </div>
              <div className="text-center">
                <div className="text-xs text-slate-500 mb-1">Hard</div>
                <div className="text-sm font-medium text-red-600">
                  {stats?.hardSolved || 0}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Contest Summary Section */}
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
          <h4 className="text-sm font-semibold text-slate-700 mb-3">Contest Summary</h4>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-600">Total Contests Attended:</span>
              <span className="text-sm font-medium text-slate-900">
                {stats?.contestsAttended || 0}
              </span>
            </div>
            {stats?.contestRating && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">Contest Rating:</span>
                <span className="text-sm font-semibold text-blue-600">
                  {stats.contestRating.toLocaleString()}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Last Synced Info */}
        {lastSynced && (
          <div className="text-xs text-slate-500 text-center pt-2 border-t border-slate-200">
            Last synced {Math.round((Date.now() - lastSynced.getTime()) / 60000)} minutes ago
          </div>
        )}
        {!lastSynced && (
          <div className="text-xs text-slate-500 text-center pt-2 border-t border-slate-200">
            Data will auto-sync from LeetCode
          </div>
        )}
      </div>
    </SectionCard>
  );
};

