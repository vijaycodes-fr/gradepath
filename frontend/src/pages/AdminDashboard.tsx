import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { PageHeader } from "../components/ui/PageHeader";
import { MetricCard, SectionCard } from "../components/ui/Cards";
import { getAdminSummary, type AdminSummary } from "../services/dashboard";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const COLORS = ['#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#ec4899'];

const AdminDashboard = () => {
  const [data, setData] = useState<AdminSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const summary = await getAdminSummary();
        setData(summary);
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

  if (loading) {
    return (
      <>
        <PageHeader title="Admin Dashboard" subtitle="System Overview" />
        <main className="p-6 lg:p-8">
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-red-500/30 border-t-red-500 rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-slate-400">Loading admin dashboard...</p>
            </div>
          </div>
        </main>
      </>
    );
  }

  if (error || !data) {
    return (
      <>
        <PageHeader title="Admin Dashboard" />
        <main className="p-6 lg:p-8">
          <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-6 text-red-400">
            <p className="font-semibold">{error || "No data available"}</p>
          </div>
        </main>
      </>
    );
  }

  const chartData = data.coursePerformance?.map(c => ({
    name: c.courseCode,
    marks: c.averageMarks || 0,
    attendance: c.averageAttendance || 0,
  })) || [];

  const pieData = [
    { name: 'Students', value: data.totals.students },
    { name: 'Faculty', value: data.totals.faculty },
    { name: 'Courses', value: data.totals.courses },
  ].filter(d => d.value > 0);

  return (
    <>
      <PageHeader title="Admin Dashboard" subtitle="System Overview & Analytics" />
      <main className="p-6 lg:p-8">
        {/* Top Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <MetricCard
          title="Total Students"
          value={data.totals.students}
          subtitle="Registered in system"
          gradient="purple"
          delay={0.1}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          }
        />
        <MetricCard
          title="Total Faculty"
          value={data.totals.faculty}
          subtitle="Active instructors"
          gradient="blue"
          delay={0.2}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          }
        />
        <MetricCard
          title="Total Courses"
          value={data.totals.courses}
          subtitle="In curriculum"
          gradient="green"
          delay={0.3}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          }
        />
        <MetricCard
          title="System Health"
          value="Online"
          subtitle="All services running"
          gradient="cyan"
          delay={0.4}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          }
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Course Performance Chart */}
        <SectionCard title="Course Performance" subtitle="Average marks by course" delay={0.5} className="lg:col-span-2">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <defs>
                  <linearGradient id="marksBar" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8b5cf6"/>
                    <stop offset="100%" stopColor="#6366f1"/>
                  </linearGradient>
                  <linearGradient id="attendanceBar" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#06b6d4"/>
                    <stop offset="100%" stopColor="#0891b2"/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1e293b",
                    border: "1px solid #334155",
                    borderRadius: "12px",
                  }}
                />
                <Bar dataKey="marks" fill="url(#marksBar)" radius={[8, 8, 0, 0]} name="Avg Marks" />
                <Bar dataKey="attendance" fill="url(#attendanceBar)" radius={[8, 8, 0, 0]} name="Avg Attendance" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-slate-400 text-center py-12">No course performance data</p>
          )}
        </SectionCard>

        {/* Distribution Pie Chart */}
        <SectionCard title="Distribution" subtitle="System overview" delay={0.6}>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) => `${name}: ${((percent ?? 0) * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {pieData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1e293b",
                    border: "1px solid #334155",
                    borderRadius: "12px",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-slate-400 text-center py-12">No data available</p>
          )}
        </SectionCard>
      </div>

      {/* Course Performance Table */}
      <SectionCard title="Detailed Performance" subtitle="All courses at a glance" delay={0.7}>
        {data.coursePerformance && data.coursePerformance.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-700/50">
                  <th className="text-left py-4 px-4 text-sm font-semibold text-slate-400">Course</th>
                  <th className="text-left py-4 px-4 text-sm font-semibold text-slate-400">Code</th>
                  <th className="text-right py-4 px-4 text-sm font-semibold text-slate-400">Avg Marks</th>
                  <th className="text-right py-4 px-4 text-sm font-semibold text-slate-400">Avg Attendance</th>
                  <th className="text-right py-4 px-4 text-sm font-semibold text-slate-400">Status</th>
                </tr>
              </thead>
              <tbody>
                {data.coursePerformance.map((c, index) => (
                  <motion.tr
                    key={c.courseId}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.8 + index * 0.05 }}
                    className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors"
                  >
                    <td className="py-4 px-4 text-white font-medium">{c.courseName}</td>
                    <td className="py-4 px-4 text-slate-400 font-mono text-sm">{c.courseCode}</td>
                    <td className="py-4 px-4 text-right">
                      <span className="inline-flex items-center px-3 py-1 rounded-lg bg-purple-500/20 text-purple-400 font-semibold text-sm">
                        {c.averageMarks?.toFixed(1) ?? "—"}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-right">
                      <span className="inline-flex items-center px-3 py-1 rounded-lg bg-cyan-500/20 text-cyan-400 font-semibold text-sm">
                        {c.averageAttendance?.toFixed(1) ?? "—"}%
                      </span>
                    </td>
                    <td className="py-4 px-4 text-right">
                      <span className={`inline-flex items-center px-3 py-1 rounded-lg text-sm font-medium ${
                        (c.averageMarks ?? 0) >= 40 
                          ? "bg-green-500/20 text-green-400" 
                          : "bg-amber-500/20 text-amber-400"
                      }`}>
                        {(c.averageMarks ?? 0) >= 40 ? "Good" : "Needs Attention"}
                      </span>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-slate-400 text-center py-12">No course data available</p>
        )}
      </SectionCard>
      </main>
    </>
  );
};

export default AdminDashboard;
