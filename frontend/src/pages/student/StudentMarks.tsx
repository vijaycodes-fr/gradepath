import { useEffect, useState } from "react";
import { PageHeader } from "../../components/ui/PageHeader";
import { SectionCard, SubjectMarkCard } from "../../components/ui/Cards";
import { getStudentMarks } from "../../services/dashboard";

const ASSESSMENT_TYPES = [
  { value: "IA-1", label: "IA-1" },
  { value: "IA-2", label: "IA-2" },
  { value: "IA-3", label: "IA-3" },
  { value: "Model Exam", label: "Model" },
  { value: "Semester Exam", label: "Semester" },
  { value: "Internal", label: "Internal" },
];

interface MarkEntry {
  id: string;
  studentId: string;
  subject: string;
  assessmentType: string;
  courseId: string | null;
  courseName: string;
  internalMarks: number;
  externalMarks: number;
  totalMarks: number;
  marks: number;
  updatedAt: string;
}

const StudentMarks = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedAssessment, setSelectedAssessment] = useState<string>("IA-1");
  const [marks, setMarks] = useState<MarkEntry[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const data = await getStudentMarks(selectedAssessment);
        setMarks(data);
        setError(null);
      } catch (err: any) {
        setError(err?.response?.data?.message || "Failed to load marks");
        setMarks([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [selectedAssessment]);

  const maxMarks = selectedAssessment === "Model Exam" || selectedAssessment === "Semester Exam" ? 100 : 50;

  if (loading) {
    return (
      <>
        <PageHeader title="My Marks" subtitle="Academic performance by subject" />
        <main className="p-6">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <div className="w-8 h-8 border-2 border-slate-300 border-t-slate-600 rounded-full animate-spin mx-auto mb-3"></div>
              <p className="text-slate-500 text-sm">Loading marks...</p>
            </div>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <PageHeader 
        title="My Marks" 
        subtitle="Academic performance by subject and assessment type" 
      />
      
      <main className="p-6 space-y-6">
        {/* Assessment Type Filter */}
        <SectionCard title="Select Assessment Type">
          <div className="flex flex-wrap gap-2">
            {ASSESSMENT_TYPES.map((assessment) => (
              <button
                key={assessment.value}
                onClick={() => setSelectedAssessment(assessment.value)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  selectedAssessment === assessment.value
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {assessment.label}
              </button>
            ))}
          </div>
        </SectionCard>

        {/* Marks Display */}
        {error ? (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
            <p className="font-medium">{error}</p>
          </div>
        ) : marks.length > 0 ? (
          <div>
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-slate-900 mb-1">
                {selectedAssessment} Results
              </h3>
              <p className="text-sm text-slate-600">
                {marks.length} subject{marks.length !== 1 ? "s" : ""} • Maximum marks: {maxMarks}
              </p>
            </div>

            {/* Subject Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {marks.map((mark) => (
                <SubjectMarkCard
                  key={mark.id}
                  subject={mark.subject}
                  marks={mark.marks}
                  maxMarks={maxMarks}
                  isComplete={true}
                />
              ))}
            </div>

            {/* Detailed Table View */}
            <SectionCard title="Detailed Breakdown" className="mt-6">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wide">Subject</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wide">Internal</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wide">External</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wide">Total</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wide">Percentage</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wide">Updated</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {marks.map((mark) => {
                      const percentage = maxMarks > 0 ? Math.round((mark.marks / maxMarks) * 100) : 0;
                      return (
                        <tr key={mark.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-4 py-3 font-medium text-slate-900">{mark.subject}</td>
                          <td className="px-4 py-3 text-slate-600">{mark.internalMarks}</td>
                          <td className="px-4 py-3 text-slate-600">{mark.externalMarks}</td>
                          <td className="px-4 py-3 font-semibold text-slate-900">{mark.marks}</td>
                          <td className="px-4 py-3">
                            <span className={`font-medium ${
                              percentage >= 80 ? "text-green-600" :
                              percentage >= 60 ? "text-blue-600" :
                              percentage >= 40 ? "text-amber-600" :
                              "text-red-600"
                            }`}>
                              {percentage}%
                            </span>
                          </td>
                          <td className="px-4 py-3 text-xs text-slate-500">
                            {new Date(mark.updatedAt).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </SectionCard>
          </div>
        ) : (
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-8 text-center">
            <p className="text-slate-600">No marks available for {selectedAssessment}</p>
            <p className="text-sm text-slate-500 mt-2">Marks will appear here once your faculty enters them.</p>
          </div>
        )}
      </main>
    </>
  );
};

export default StudentMarks;

