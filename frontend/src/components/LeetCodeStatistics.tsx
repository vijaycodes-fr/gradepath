import { useEffect, useState } from "react";
import { getContestStatistics, type ContestStatistics } from "../services/leetcode";
import { SectionCard } from "./ui/Cards";

export const LeetCodeStatistics = () => {
  const [loading, setLoading] = useState(true);
  const [statistics, setStatistics] = useState<ContestStatistics[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getContestStatistics();
        setStatistics(data);
      } catch (err) {
        setError("Failed to load contest statistics");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return (
      <SectionCard title="LeetCode Contest Participation" subtitle="Loading...">
        <div className="flex items-center justify-center py-8">
          <div className="w-6 h-6 border-2 border-gray-300 border-t-navy-600 rounded-full animate-spin"></div>
        </div>
      </SectionCard>
    );
  }

  if (error) {
    return (
      <SectionCard title="LeetCode Contest Participation" subtitle={error}>
        <div className="text-center py-8 text-gray-500">{error}</div>
      </SectionCard>
    );
  }

  const overallParticipation =
    statistics.length > 0
      ? statistics.reduce((sum, s) => sum + s.participation.percentage, 0) /
        statistics.length
      : 0;

  return (
    <SectionCard
      title="LeetCode Contest Participation"
      subtitle={`Average participation: ${overallParticipation.toFixed(1)}%`}
    >
      {statistics.length > 0 ? (
        <div className="space-y-4">
          {statistics.map((stat) => (
            <div
              key={stat.contest.id}
              className="p-4 bg-white border border-gray-200 rounded-lg"
            >
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex-1 min-w-0">
                  <h4 className="text-gray-900 font-medium">
                    {stat.contest.name}
                  </h4>
                  <p className="text-gray-600 text-sm mt-1">
                    {new Date(stat.contest.startTime).toLocaleDateString(
                      "en-US",
                      {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      },
                    )}
                    {" · "}
                    {stat.contest.type}
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-navy-900">
                    {stat.participation.percentage.toFixed(0)}%
                  </div>
                  <div className="text-sm text-gray-500">
                    {stat.participation.attended} / {stat.participation.total}
                  </div>
                </div>
              </div>
              <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  style={{ width: `${stat.participation.percentage}%` }}
                  className="h-full bg-navy-600 rounded-full transition-all"
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-gray-500 text-center py-8">
          No contest statistics available
        </p>
      )}
    </SectionCard>
  );
};

