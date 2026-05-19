import { useEffect, useState } from "react";
import { PageHeader } from "../../components/ui/PageHeader";
import { SectionCard } from "../../components/ui/Cards";
import { getMyLeetCodeStats, updateMyLeetCodeUsername, type LeetCodeStats } from "../../services/leetcode";

const StudentLeetCode = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<LeetCodeStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [leetcodeId, setLeetcodeId] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getMyLeetCodeStats();
        setStats(data);
        setLeetcodeId(data.username || "");
        setIsEditing(!data.username);
      } catch (err: any) {
        setError(err?.response?.data?.message || "Failed to load LeetCode data");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSave = async () => {
    if (!leetcodeId.trim()) {
      setSaveError("LeetCode username cannot be empty");
      return;
    }

    setIsSaving(true);
    setSaveError(null);
    setSaveSuccess(false);

    try {
      await updateMyLeetCodeUsername(leetcodeId.trim());
      setSaveSuccess(true);
      setIsEditing(false);
      
      // Reload stats after updating username
      const data = await getMyLeetCodeStats();
      setStats(data);
      
      // Clear success message after 3 seconds
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: any) {
      setSaveError(err?.response?.data?.message || "Failed to update LeetCode username");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setLeetcodeId(stats?.username || "");
    setIsEditing(false);
    setSaveError(null);
    setSaveSuccess(false);
  };

  if (loading) {
    return (
      <>
        <PageHeader title="LeetCode Analytics" subtitle="Loading..." />
        <main className="p-6">
          <div className="flex items-center justify-center py-12">
            <div className="w-8 h-8 border-2 border-slate-300 border-t-slate-600 rounded-full animate-spin"></div>
          </div>
        </main>
      </>
    );
  }

  if (error) {
    return (
      <>
        <PageHeader title="LeetCode Analytics" subtitle={error} />
        <main className="p-6">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
            <p>{error}</p>
          </div>
        </main>
      </>
    );
  }

  const lastSynced = stats?.lastSyncedAt
    ? new Date(stats.lastSyncedAt)
    : null;

  const lastContestName = stats?.lastContestName || "No contest attended yet";
  const lastContestDate = stats?.lastContestDate
    ? new Date(stats.lastContestDate)
    : null;
  const lastContestStatus = stats?.lastContestStatus || "NOT_ATTENDED";

  // Calculate relative time
  const getRelativeTime = (date: Date) => {
    const minutes = Math.round((Date.now() - date.getTime()) / 60000);
    if (minutes < 1) return "just now";
    if (minutes < 60) return `${minutes} minute${minutes > 1 ? "s" : ""} ago`;
    const hours = Math.round(minutes / 60);
    if (hours < 24) return `${hours} hour${hours > 1 ? "s" : ""} ago`;
    const days = Math.round(hours / 24);
    return `${days} day${days > 1 ? "s" : ""} ago`;
  };

  return (
    <>
      <PageHeader
        title="LeetCode Analytics"
        subtitle={
          lastSynced
            ? `Last synced: ${getRelativeTime(lastSynced)}`
            : "Data synced automatically from LeetCode"
        }
      />

      <main className="p-6">
        {/* LeetCode ID Input Section */}
        <SectionCard 
          title="LeetCode Username" 
          subtitle={stats?.username ? "Update your LeetCode username" : "Enter your LeetCode username to sync your data"}
          className="mb-6"
        >
          <div className="space-y-4">
            {saveSuccess && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-green-700 text-sm">
                ✓ LeetCode username updated successfully! Data will sync automatically.
              </div>
            )}
            {saveError && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-red-700 text-sm">
                {saveError}
              </div>
            )}
            <div className="flex items-center gap-3">
              <div className="flex-1">
                <input
                  type="text"
                  value={leetcodeId}
                  onChange={(e) => setLeetcodeId(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !isSaving) {
                      handleSave();
                    }
                  }}
                  placeholder="Enter your LeetCode username"
                  disabled={!isEditing || isSaving}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-slate-100 disabled:cursor-not-allowed"
                />
                <p className="text-xs text-slate-500 mt-2">
                  This is your LeetCode profile username (e.g., from leetcode.com/username)
                </p>
              </div>
              {isEditing ? (
                <div className="flex gap-2">
                  <button
                    onClick={handleSave}
                    disabled={isSaving || !leetcodeId.trim()}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors font-medium"
                  >
                    {isSaving ? "Saving..." : "Save"}
                  </button>
                  <button
                    onClick={handleCancel}
                    disabled={isSaving}
                    className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 disabled:bg-slate-100 disabled:cursor-not-allowed transition-colors font-medium"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setIsEditing(true)}
                  className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors font-medium"
                >
                  Edit
                </button>
              )}
            </div>
            {stats?.username && !isEditing && (
              <div className="pt-2 border-t border-slate-200">
                <a
                  href={`https://leetcode.com/${stats.username}/`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline text-sm font-medium inline-flex items-center gap-1"
                >
                  View profile on LeetCode →
                </a>
              </div>
            )}
          </div>
        </SectionCard>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Profile Info */}
        {stats?.username && (
          <SectionCard title="LeetCode Profile">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">Username:</span>
                <a
                  href={`https://leetcode.com/${stats.username}/`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline font-medium"
                >
                  {stats.username} →
                </a>
              </div>
              {stats.contestRating && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Contest Rating:</span>
                  <span className="text-sm font-semibold text-blue-600">
                    {stats.contestRating.toLocaleString()}
                  </span>
                </div>
              )}
            </div>
          </SectionCard>
        )}

        {/* Last Contest Section */}
        <SectionCard title="Last Contest">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-600">Contest:</span>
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
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">Problems Solved:</span>
                <span className="text-sm font-semibold text-blue-600">
                  {stats.lastContestProblemsSolved}
                </span>
              </div>
            )}
          </div>
        </SectionCard>

        {/* Problems Solved Section */}
        <SectionCard title="Problems Solved">
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <span className="text-sm text-slate-600">Total Solved:</span>
              <span className="text-2xl font-bold text-slate-900">
                {stats?.totalSolved || 0}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="text-center">
                <div className="text-xs text-slate-500 mb-1">Easy</div>
                <div className="text-lg font-semibold text-green-600">
                  {stats?.easySolved || 0}
                </div>
              </div>
              <div className="text-center">
                <div className="text-xs text-slate-500 mb-1">Medium</div>
                <div className="text-lg font-semibold text-amber-600">
                  {stats?.mediumSolved || 0}
                </div>
              </div>
              <div className="text-center">
                <div className="text-xs text-slate-500 mb-1">Hard</div>
                <div className="text-lg font-semibold text-red-600">
                  {stats?.hardSolved || 0}
                </div>
              </div>
            </div>
          </div>
        </SectionCard>

        {/* Contest Summary Section */}
        <SectionCard title="Contest Summary">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-600">Contests Attended:</span>
              <span className="text-lg font-semibold text-slate-900">
                {stats?.contestsAttended || 0}
              </span>
            </div>
            {stats?.contestRating ? (
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">Contest Rating:</span>
                <span className="text-lg font-semibold text-blue-600">
                  {stats.contestRating.toLocaleString()}
                </span>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">Contest Rating:</span>
                <span className="text-sm text-slate-400">Not available</span>
              </div>
            )}
          </div>
        </SectionCard>

        {/* Sync Info Footer */}
        <div className="md:col-span-2 lg:col-span-3 mt-4 bg-slate-50 border border-slate-200 rounded-lg p-3">
          <div className="text-xs text-slate-600 text-center">
            {lastSynced ? (
              <p>Data synced automatically from LeetCode • Last updated: {lastSynced.toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })} ({getRelativeTime(lastSynced)})</p>
            ) : (
              <p>Data will auto-sync from LeetCode</p>
            )}
          </div>
        </div>
        </div>
      </main>
    </>
  );
};

export default StudentLeetCode;
