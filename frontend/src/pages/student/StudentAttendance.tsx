import { useEffect, useState } from "react";
import { PageHeader } from "../../components/ui/PageHeader";
import { SectionCard } from "../../components/ui/Cards";
import { getStudentDashboard } from "../../services/dashboard";

interface AttendanceRecord {
  subject: string;
  totalWorkingDays: number;
  presentDays: number;
  absentDays: number;
  percentage: number;
  records?: Array<{
    date: string;
    present: boolean;
  }>;
}

const StudentAttendance = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const summary = await getStudentDashboard();
        setAttendance(summary.attendance || []);
        setError(null);
      } catch (err: any) {
        setError(err?.response?.data?.message || "Failed to load attendance");
        setAttendance([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const getStatusColor = (percentage: number) => {
    if (percentage >= 75) return "text-green-600 bg-green-50 border-green-200";
    if (percentage >= 60) return "text-amber-600 bg-amber-50 border-amber-200";
    return "text-red-600 bg-red-50 border-red-200";
  };

  const getStatusLabel = (percentage: number) => {
    if (percentage >= 75) return "Good";
    if (percentage >= 60) return "Warning";
    return "Critical";
  };

  const overallAttendance = attendance.length > 0
    ? Math.round(attendance.reduce((sum, a) => sum + a.percentage, 0) / attendance.length)
    : 0;

  if (loading) {
    return (
      <>
        <PageHeader title="Attendance" subtitle="Subject-wise attendance tracking" />
        <main className="p-6">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <div className="w-8 h-8 border-2 border-slate-300 border-t-slate-600 rounded-full animate-spin mx-auto mb-3"></div>
              <p className="text-slate-500 text-sm">Loading attendance...</p>
            </div>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <PageHeader 
        title="Attendance" 
        subtitle="Subject-wise attendance tracking and compliance" 
      />
      
      <main className="p-6 space-y-6">
        {/* Overall Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white border border-slate-200 rounded-lg p-4">
            <div className="text-sm text-slate-600 mb-1">Overall Attendance</div>
            <div className={`text-3xl font-bold ${
              overallAttendance >= 75 ? "text-green-600" :
              overallAttendance >= 60 ? "text-amber-600" :
              "text-red-600"
            }`}>
              {overallAttendance}%
            </div>
            <div className="text-xs text-slate-500 mt-1">
              {overallAttendance >= 75 ? "On track" : "Below requirement"}
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-lg p-4">
            <div className="text-sm text-slate-600 mb-1">Total Subjects</div>
            <div className="text-3xl font-bold text-slate-900">{attendance.length}</div>
            <div className="text-xs text-slate-500 mt-1">Tracked subjects</div>
          </div>
          <div className="bg-white border border-slate-200 rounded-lg p-4">
            <div className="text-sm text-slate-600 mb-1">Subjects Below 75%</div>
            <div className={`text-3xl font-bold ${
              attendance.filter(a => a.percentage < 75).length > 0 ? "text-red-600" : "text-green-600"
            }`}>
              {attendance.filter(a => a.percentage < 75).length}
            </div>
            <div className="text-xs text-slate-500 mt-1">Requires attention</div>
          </div>
        </div>

        {/* Subject-wise Attendance Table */}
        {error ? (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
            <p className="font-medium">{error}</p>
          </div>
        ) : attendance.length > 0 ? (
          <SectionCard title="Subject-wise Attendance">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wide">Subject</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wide">Present</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wide">Absent</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wide">Total Classes</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wide">Percentage</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wide">Status</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wide">Progress</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {attendance.map((record) => {
                    const statusColor = getStatusColor(record.percentage);
                    const statusLabel = getStatusLabel(record.percentage);
                    return (
                      <tr key={record.subject} className="hover:bg-slate-50 transition-colors">
                        <td className="px-4 py-3 font-medium text-slate-900">{record.subject}</td>
                        <td className="px-4 py-3 text-green-600 font-medium">{record.presentDays}</td>
                        <td className="px-4 py-3 text-red-600 font-medium">{record.absentDays}</td>
                        <td className="px-4 py-3 text-slate-600">{record.totalWorkingDays}</td>
                        <td className="px-4 py-3">
                          <span className={`font-semibold ${
                            record.percentage >= 75 ? "text-green-600" :
                            record.percentage >= 60 ? "text-amber-600" :
                            "text-red-600"
                          }`}>
                            {record.percentage}%
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-1 rounded text-xs font-medium border ${statusColor}`}>
                            {statusLabel}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="w-32 h-2 bg-slate-200 rounded-full overflow-hidden">
                            <div
                              style={{ width: `${Math.min(record.percentage, 100)}%` }}
                              className={`h-full rounded-full transition-all ${
                                record.percentage >= 75 ? "bg-green-500" :
                                record.percentage >= 60 ? "bg-amber-500" :
                                "bg-red-500"
                              }`}
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Warnings */}
            {attendance.filter(a => a.percentage < 75).length > 0 && (
              <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                <div className="flex items-start gap-3">
                  <div className="text-amber-600 text-xl">⚠️</div>
                  <div>
                    <p className="font-medium text-amber-900 mb-1">
                      Attendance Warning
                    </p>
                    <p className="text-sm text-amber-700">
                      You have {attendance.filter(a => a.percentage < 75).length} subject(s) with attendance below 75%. 
                      Please ensure regular attendance to maintain eligibility.
                    </p>
                    <ul className="mt-2 text-sm text-amber-700 list-disc list-inside">
                      {attendance.filter(a => a.percentage < 75).map(a => (
                        <li key={a.subject}>{a.subject}: {a.percentage}%</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </SectionCard>
        ) : (
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-8 text-center">
            <p className="text-slate-600">No attendance data available</p>
            <p className="text-sm text-slate-500 mt-2">Attendance records will appear here once your faculty marks them.</p>
          </div>
        )}
      </main>
    </>
  );
};

export default StudentAttendance;

