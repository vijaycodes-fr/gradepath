import api from "../api/axios";

export interface Contest {
  id: string;
  contestId: string;
  name: string;
  type: "Weekly" | "Biweekly";
  startTime: string;
  endTime: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ContestAttendance {
  id: string;
  contestId: string;
  studentId: string;
  attended: boolean;
  rank: number | null;
  score: number | null;
  fetchedAt: string;
  createdAt: string;
  updatedAt: string;
  contest: {
    id: string;
    contestId: string;
    name: string;
    type: "Weekly" | "Biweekly";
    startTime: string;
    endTime: string | null;
  };
}

export interface ContestStatistics {
  contest: Contest;
  participation: {
    attended: number;
    total: number;
    percentage: number;
  };
}

export const getContests = async () => {
  const res = await api.get<Contest[]>("/leetcode/contests");
  return res.data;
};

export interface LeetCodeStats {
  id: string;
  studentId: string;
  username: string;
  totalSolved: number;
  easySolved: number;
  mediumSolved: number;
  hardSolved: number;
  contestRating: number | null;
  contestsAttended: number;
  lastContestName: string | null;
  lastContestDate: string | null;
  lastContestStatus: "ATTENDED" | "NOT_ATTENDED" | null;
  lastContestProblemsSolved: number | null;
  lastSyncedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

// Get current student's LeetCode stats (uses JWT to identify student)
export const getMyLeetCodeStats = async () => {
  const res = await api.get<LeetCodeStats>("/leetcode/stats/me");
  return res.data;
};

// Update current student's LeetCode username
export const updateMyLeetCodeUsername = async (username: string) => {
  const res = await api.put<{ message: string; username: string }>("/leetcode/stats/me", {
    username,
  });
  return res.data;
};

export const getStudentLeetCodeStats = async (studentId: string) => {
  const res = await api.get<LeetCodeStats>(`/leetcode/stats/${studentId}`);
  return res.data;
};

export const getStudentAttendance = async (studentId: string) => {
  const res = await api.get<ContestAttendance[]>(`/leetcode/attendance/${studentId}`);
  return res.data;
};

export const getContestStatistics = async () => {
  const res = await api.get<ContestStatistics[]>("/leetcode/statistics");
  return res.data;
};

export interface AttendanceSummary {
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

export const getAttendanceSummary = async (): Promise<AttendanceSummary> => {
  const res = await api.get<AttendanceSummary>("/leetcode/attendance/summary");
  return res.data;
};

