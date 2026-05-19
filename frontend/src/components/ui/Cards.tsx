import type { ReactNode } from "react";

// Stat Card - Clean academic metric display
interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: ReactNode;
  variant?: "default" | "success" | "warning" | "info";
}

const variantStyles = {
  default: "border-gray-200 bg-white",
  success: "border-green-200 bg-green-50",
  warning: "border-amber-200 bg-amber-50",
  info: "border-blue-200 bg-blue-50",
};

const iconStyles = {
  default: "bg-navy-100 text-navy-600",
  success: "bg-green-100 text-green-600",
  warning: "bg-amber-100 text-amber-600",
  info: "bg-blue-100 text-blue-600",
};

export const StatCard = ({ 
  title, 
  value, 
  subtitle, 
  icon,
  variant = "default"
}: StatCardProps) => {
  return (
    <div className={`rounded-lg border p-5 ${variantStyles[variant]}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-600 font-medium">{title}</p>
          <p className="text-2xl font-semibold text-gray-900 mt-1">{value}</p>
          {subtitle && (
            <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
          )}
        </div>
        {icon && (
          <div className={`p-2.5 rounded-lg ${iconStyles[variant]}`}>
            {icon}
          </div>
        )}
      </div>
    </div>
  );
};

// Legacy MetricCard - maps to StatCard for backward compatibility
interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: ReactNode;
  trend?: { value: number; isPositive: boolean };
  gradient?: "purple" | "blue" | "cyan" | "green" | "amber" | "red";
  delay?: number;
}

export const MetricCard = ({ 
  title, 
  value, 
  subtitle, 
  icon,
}: MetricCardProps) => {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-600 font-medium">{title}</p>
          <p className="text-2xl font-semibold text-gray-900 mt-1">{value}</p>
          {subtitle && (
            <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
          )}
        </div>
        {icon && (
          <div className="p-2.5 rounded-lg bg-navy-100 text-navy-600">
            {icon}
          </div>
        )}
      </div>
    </div>
  );
};

// Section Card - Container for grouped content
interface SectionCardProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  action?: ReactNode;
  className?: string;
  delay?: number;
}

export const SectionCard = ({ 
  title, 
  subtitle, 
  children, 
  action, 
  className = ""
}: SectionCardProps) => {
  return (
    <div className={`bg-white border border-gray-200 rounded-lg ${className}`}>
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
        <div>
          <h3 className="text-base font-semibold text-gray-900">{title}</h3>
          {subtitle && (
            <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>
          )}
        </div>
        {action}
      </div>
      <div className="p-5">
        {children}
      </div>
    </div>
  );
};

// Student Card - List item for students
interface StudentCardProps {
  name: string;
  registerNumber: string;
  avatarInitial?: string;
  stats?: Array<{ label: string; value: string | number }>;
  onClick?: () => void;
  delay?: number;
}

export const StudentCard = ({ 
  name, 
  registerNumber, 
  avatarInitial, 
  stats, 
  onClick
}: StudentCardProps) => {
  return (
    <div
      onClick={onClick}
      className="bg-white border border-gray-200 rounded-lg p-4 cursor-pointer hover:border-navy-300 hover:shadow-sm transition-all"
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-navy-100 flex items-center justify-center flex-shrink-0">
          <span className="text-navy-700 font-semibold text-sm">
            {avatarInitial || name.charAt(0).toUpperCase()}
          </span>
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-gray-900 font-medium text-sm truncate">{name || "No Name"}</h4>
          <p className="text-gray-500 text-xs font-mono">{registerNumber}</p>
        </div>
        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </div>
      {stats && stats.length > 0 && (
        <div className="grid grid-cols-2 gap-3 mt-3 pt-3 border-t border-gray-100">
          {stats.map((stat, index) => (
            <div key={index}>
              <p className="text-gray-500 text-xs">{stat.label}</p>
              <p className="text-gray-900 font-medium text-sm">{stat.value}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// Assessment Card - For selecting assessments
interface AssessmentCardProps {
  title: string;
  status: "completed" | "partial" | "empty";
  subjectCount?: number;
  onClick?: () => void;
  delay?: number;
}

export const AssessmentCard = ({ 
  title, 
  status, 
  subjectCount = 0, 
  onClick
}: AssessmentCardProps) => {
  const statusStyles = {
    completed: "border-green-200 bg-green-50",
    partial: "border-amber-200 bg-amber-50",
    empty: "border-gray-200 bg-white",
  };

  const badgeStyles = {
    completed: "bg-green-100 text-green-700",
    partial: "bg-amber-100 text-amber-700",
    empty: "bg-gray-100 text-gray-600",
  };

  const statusLabel = {
    completed: "Complete",
    partial: `${subjectCount}/7 Entered`,
    empty: "Not Entered",
  };

  return (
    <button
      onClick={onClick}
      className={`w-full p-4 rounded-lg border text-left transition-all hover:shadow-sm ${statusStyles[status]}`}
    >
      <div className="flex items-center justify-between">
        <h4 className="text-gray-900 font-medium">{title}</h4>
        <span className={`text-xs font-medium px-2 py-1 rounded ${badgeStyles[status]}`}>
          {statusLabel[status]}
        </span>
      </div>
    </button>
  );
};

// Subject Mark Card - For entering marks per subject
interface SubjectMarkCardProps {
  subject: string;
  icon?: string;
  marks?: number;
  maxMarks: number;
  onChange?: (value: number) => void;
  isEditing?: boolean;
  isComplete?: boolean;
  delay?: number;
}

export const SubjectMarkCard = ({ 
  subject, 
  marks, 
  maxMarks, 
  onChange, 
  isEditing = false,
  isComplete = false
}: SubjectMarkCardProps) => {
  return (
    <div className={`p-4 rounded-lg border ${
      isComplete 
        ? "bg-green-50 border-green-200" 
        : "bg-white border-gray-200"
    }`}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-gray-900 font-medium text-sm">{subject}</span>
        {isComplete && (
          <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        )}
      </div>
      {isEditing ? (
        <div className="flex items-center gap-2">
          <input
            type="number"
            value={marks ?? ""}
            onChange={(e) => onChange?.(Number(e.target.value))}
            min={0}
            max={maxMarks}
            placeholder="0"
            className="w-20 px-3 py-2 bg-gray-50 border border-gray-300 rounded-md text-gray-900 text-center font-medium focus:outline-none focus:ring-2 focus:ring-navy-500 focus:border-navy-500"
          />
          <span className="text-gray-500 text-sm">/ {maxMarks}</span>
        </div>
      ) : (
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-semibold text-gray-900">{marks ?? "—"}</span>
          <span className="text-gray-500 text-sm">/ {maxMarks}</span>
        </div>
      )}
    </div>
  );
};

// Data Table Row - For tabular data
interface TableRowProps {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
}

export const TableRow = ({ children, onClick, className = "" }: TableRowProps) => {
  return (
    <tr 
      onClick={onClick}
      className={`border-b border-gray-100 hover:bg-gray-50 transition-colors ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      {children}
    </tr>
  );
};
