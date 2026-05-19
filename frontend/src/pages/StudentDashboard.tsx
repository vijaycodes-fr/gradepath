import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../auth/AuthContext";
import { PageHeader } from "../components/ui/PageHeader";
import { StatCard, SectionCard, SubjectMarkCard } from "../components/ui/Cards";
import { LeetCodeContests } from "../components/LeetCodeContests";
import { 
  getStudentDashboard,
  getStudentMarks,
  getStudentAnnouncements,
  markAnnouncementComplete,
  type StudentAnnouncement,
} from "../services/dashboard";

const ASSESSMENT_TYPES = [
  { value: "IA-1", label: "IA-1" },
  { value: "IA-2", label: "IA-2" },
  { value: "IA-3", label: "IA-3" },
  { value: "Model Exam", label: "Model" },
  { value: "Semester Exam", label: "Semester" },
  { value: "Internal", label: "Internal" },
];

const StudentDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [, setCourses] = useState<Array<{ id: string; name: string; code: string }>>([]);
  const [studentId, setStudentId] = useState<string>("");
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
  const [selectedAssessment, setSelectedAssessment] = useState<string>("IA-1");
  const [assessmentMarks, setAssessmentMarks] = useState<Array<{
    id: string;
    subject: string;
    assessmentType: string;
    marks: number;
  }>>([]);

  const loadAnnouncements = async () => {
    try {
      const anncs = await getStudentAnnouncements();
      setAnnouncements(anncs);
    } catch {
      // Ignore errors
    }
  };

  const loadAssessmentMarks = async (assessmentType: string) => {
    try {
      const marksData = await getStudentMarks(assessmentType);
      setAssessmentMarks(marksData.map(m => ({
        id: m.id,
        subject: m.subject,
        assessmentType: m.assessmentType,
        marks: m.marks ?? m.totalMarks,
      })));
    } catch {
      setAssessmentMarks([]);
    }
  };

  useEffect(() => {
    const load = async () => {
      try {
        const summary = await getStudentDashboard();
        setCourses(summary.courses || []);
        setStudentId(summary.studentId);
        setGpa(summary.gpa);
        setCgpa(summary.cgpa);
        setAttendance(summary.attendance || []);
        await loadAnnouncements();
        await loadAssessmentMarks(selectedAssessment);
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

  useEffect(() => {
    if (!loading) {
      loadAssessmentMarks(selectedAssessment);
    }
  }, [selectedAssessment]);

  const handleToggleComplete = async (id: string, currentStatus: boolean) => {
    try {
      await markAnnouncementComplete(id, !currentStatus);
      await loadAnnouncements();
    } catch {
      alert("Failed to update status");
    }
  };

  const pendingCount = announcements.filter(a => !a.completed).length;

  const overallAttendance = useMemo(() => {
    if (attendance.length === 0) return 0;
    const total = attendance.reduce((sum, a) => sum + a.percentage, 0);
    return Math.round(total / attendance.length);
  }, [attendance]);

  const attendanceWarnings = useMemo(
    () => attendance.filter((a) => (a.percentage ?? 0) < 75),
    [attendance],
  );

  if (loading) {
    return (
      <>
        <PageHeader title="Student Dashboard" />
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
        <PageHeader title="Student Dashboard" />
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
        title="Student Dashboard" 
        subtitle={`Welcome, ${user?.email?.split('@')[0] || 'Student'}`} 
      />
      
      <main className="p-6 space-y-6">
        {/* Summary Cards */}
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

        {/* Marks by Assessment */}
        <SectionCard 
          title="Marks by Assessment" 
          subtitle="Select an assessment to view your scores"
          action={
            <div className="flex gap-1">
              {ASSESSMENT_TYPES.map((assessment) => (
                <button
                  key={assessment.value}
                  onClick={() => setSelectedAssessment(assessment.value)}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    selectedAssessment === assessment.value
                      ? "bg-navy-900 text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {assessment.label}
                </button>
              ))}
            </div>
          }
        >
          {assessmentMarks.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {assessmentMarks.map((mark) => (
                <SubjectMarkCard
                  key={mark.id}
                  subject={mark.subject}
                  marks={mark.marks}
                  maxMarks={selectedAssessment === "Model Exam" || selectedAssessment === "Semester Exam" ? 100 : 50}
                  isComplete={true}
                />
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">No marks available for {selectedAssessment}</p>
          )}
        </SectionCard>

        {/* LeetCode Activity */}
        <LeetCodeContests />

        {/* Attendance Summary */}
        <SectionCard 
          title="Attendance Summary" 
          subtitle="Subject-wise attendance this semester"
        >
          {attendance.length > 0 ? (
            <div className="space-y-3">
              {attendance.map((a) => (
                <div key={a.subject} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                  <div className="flex-1 min-w-0">
                    <p className="text-gray-900 font-medium text-sm truncate">{a.subject}</p>
                    <p className="text-gray-500 text-xs">
                      {a.presentDays} / {a.totalWorkingDays} classes
                    </p>
                  </div>
                  <div className="w-24">
                    <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        style={{ width: `${a.percentage}%` }}
                        className={`h-full rounded-full transition-all ${
                          a.percentage >= 75 ? 'bg-green-500' : 'bg-red-500'
                        }`}
                      />
                    </div>
                  </div>
                  <span className={`text-sm font-semibold w-12 text-right ${
                    a.percentage >= 75 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {a.percentage}%
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">No attendance data available</p>
          )}

          {attendanceWarnings.length > 0 && (
            <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
              <p className="text-amber-700 text-sm font-medium">
                ⚠️ Attendance below 75% in {attendanceWarnings.length} subject(s)
              </p>
            </div>
          )}
        </SectionCard>

        {/* Links & Announcements */}
        <SectionCard 
          title="Links & Registrations" 
          subtitle="From your faculty"
        >
          {announcements.length > 0 ? (
            <div className="space-y-3">
              {announcements.map((a) => (
                <div
                  key={a.id}
                  className={`p-4 rounded-lg border ${
                    a.completed
                      ? "bg-green-50 border-green-200"
                      : "bg-white border-gray-200"
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="text-gray-900 font-medium">{a.title}</h4>
                        <span className={`text-xs font-medium px-2 py-0.5 rounded ${
                          a.completed
                            ? "bg-green-100 text-green-700"
                            : "bg-amber-100 text-amber-700"
                        }`}>
                          {a.completed ? "Completed" : "Pending"}
                        </span>
                      </div>
                      {a.description && (
                        <p className="text-gray-600 text-sm mb-2">{a.description}</p>
                      )}
                      <a
                        href={a.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-navy-600 hover:text-navy-800 text-sm break-all"
                      >
                        {a.link}
                      </a>
                      <p className="text-gray-400 text-xs mt-2">
                        Posted by {a.postedBy} · {new Date(a.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <button
                      onClick={() => handleToggleComplete(a.id, a.completed)}
                      className={`px-3 py-1.5 rounded-md text-sm font-medium whitespace-nowrap ${
                        a.completed
                          ? "bg-gray-100 text-gray-600 hover:bg-gray-200"
                          : "bg-navy-900 text-white hover:bg-navy-800"
                      }`}
                    >
                      {a.completed ? "Undo" : "Mark Complete"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">No links or announcements</p>
          )}
        </SectionCard>

      </main>
    </>
  );
};

export default StudentDashboard;
