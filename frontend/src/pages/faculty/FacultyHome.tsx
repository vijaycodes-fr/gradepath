import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import { PageHeader } from "../../components/ui/PageHeader";
import { StatCard, SectionCard, StudentCard } from "../../components/ui/Cards";
import { LeetCodeCard } from "../../components/LeetCodeCard";
import {
  getFacultyStudents,
  getSectionMarks,
  getSectionAttendance,
  getFacultyAnnouncements,
  type SectionStudent,
  type StudentMarks,
  type StudentAttendance,
  type FacultyAnnouncement,
} from "../../services/dashboard";

const FacultyHome = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [sectionName, setSectionName] = useState<string>("");
  const [students, setStudents] = useState<SectionStudent[]>([]);
  const [marksData, setMarksData] = useState<StudentMarks[]>([]);
  const [attendanceData, setAttendanceData] = useState<StudentAttendance[]>([]);
  const [announcements, setAnnouncements] = useState<FacultyAnnouncement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const [sectionData, marks, attendance, anncs] = await Promise.all([
        getFacultyStudents(),
        getSectionMarks(),
        getSectionAttendance(),
        getFacultyAnnouncements().catch(() => []),
      ]);
      setSectionName(sectionData.section);
      setStudents(sectionData.students);
      setMarksData(marks);
      setAttendanceData(attendance);
      setAnnouncements(anncs);
      setError(null);
    } catch (err: any) {
      if (err?.response?.status === 401) logout();
      else if (err?.response?.status === 404) {
        setError("Faculty profile not found. Please complete your profile first.");
      } else {
        setError("Failed to load data");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Calculate summary metrics
  const metrics = useMemo(() => {
    const totalStudents = students.length;
    let totalMarks = 0;
    let marksCount = 0;
    let totalAttendance = 0;
    let attendanceCount = 0;

    marksData.forEach((s) => {
      s.marks.forEach((m) => {
        totalMarks += m.marks ?? m.totalMarks ?? 0;
        marksCount++;
      });
    });

    attendanceData.forEach((s) => {
      s.attendance.forEach((a) => {
        if (a.totalWorkingDays > 0) {
          totalAttendance += a.percentage;
          attendanceCount++;
        }
      });
    });

    return {
      totalStudents,
      avgMarks: marksCount > 0 ? (totalMarks / marksCount).toFixed(1) : "—",
      avgAttendance: attendanceCount > 0 ? (totalAttendance / attendanceCount).toFixed(0) + "%" : "—",
      pendingLinks: announcements.filter(a => a.completedCount < a.totalStudents).length,
    };
  }, [students, marksData, attendanceData, announcements]);

  if (loading) {
    return (
      <>
        <PageHeader title="Faculty Dashboard" subtitle={sectionName || "Loading..."} />
        <main className="p-6">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <div className="w-8 h-8 border-2 border-gray-300 border-t-navy-600 rounded-full animate-spin mx-auto mb-3"></div>
              <p className="text-gray-500 text-sm">Loading dashboard...</p>
            </div>
          </div>
        </main>
      </>
    );
  }

  if (error) {
    return (
      <>
        <PageHeader title="Faculty Dashboard" />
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
        title="Faculty Dashboard" 
        subtitle={sectionName}
      />
      
      <main className="p-6 space-y-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Students"
            value={metrics.totalStudents}
            subtitle="In your section"
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            }
          />
          <StatCard
            title="Average Marks"
            value={metrics.avgMarks}
            subtitle="Across assessments"
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            }
          />
          <StatCard
            title="Average Attendance"
            value={metrics.avgAttendance}
            subtitle="This semester"
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            }
          />
          <StatCard
            title="Pending Links"
            value={metrics.pendingLinks}
            subtitle="Awaiting completion"
            variant={metrics.pendingLinks > 0 ? "warning" : "success"}
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
              </svg>
            }
          />
        </div>

        {/* Students Section */}
        <SectionCard
          title="Students"
          subtitle={`${students.length} students enrolled`}
          action={
            <button
              onClick={() => navigate("/faculty/students")}
              className="text-sm font-medium text-navy-600 hover:text-navy-800"
            >
              View All →
            </button>
          }
        >
          {students.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No students in your section yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {students.slice(0, 6).map((student) => (
                <StudentCard
                  key={student.id}
                  name={student.name || "No Name"}
                  registerNumber={student.registerNumber}
                  onClick={() => navigate("/faculty/marks")}
                />
              ))}
            </div>
          )}
        </SectionCard>

        {/* LeetCode Contest Tracking */}
        <LeetCodeCard />

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={() => navigate("/faculty/marks")}
            className="p-5 bg-white border border-gray-200 rounded-lg text-left hover:border-navy-300 hover:shadow-sm transition-all"
          >
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mb-3">
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <h3 className="font-medium text-gray-900">Enter Marks</h3>
            <p className="text-sm text-gray-500 mt-1">Add assessment marks for students</p>
          </button>

          <button
            onClick={() => navigate("/faculty/attendance")}
            className="p-5 bg-white border border-gray-200 rounded-lg text-left hover:border-navy-300 hover:shadow-sm transition-all"
          >
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mb-3">
              <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="font-medium text-gray-900">Mark Attendance</h3>
            <p className="text-sm text-gray-500 mt-1">Record daily attendance</p>
          </button>

          <button
            onClick={() => navigate("/faculty/links")}
            className="p-5 bg-white border border-gray-200 rounded-lg text-left hover:border-navy-300 hover:shadow-sm transition-all"
          >
            <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center mb-3">
              <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
              </svg>
            </div>
            <h3 className="font-medium text-gray-900">Share Links</h3>
            <p className="text-sm text-gray-500 mt-1">Post links and track completion</p>
          </button>
        </div>
      </main>
    </>
  );
};

export default FacultyHome;
