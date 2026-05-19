import { Sidebar, DashboardIcon, UsersIcon, ChartIcon, CalendarIcon, LinkIcon, UserIcon, CodeIcon } from "./Sidebar";
import { useAuth } from "../../auth/AuthContext";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  const { user } = useAuth();
  const role = user?.role || "STUDENT";

  // Define sidebar items based on role with CORRECT paths for nested routes
  const getSidebarItems = () => {
    if (role === "FACULTY") {
      return [
        { id: "dashboard", label: "Dashboard", icon: <DashboardIcon />, path: "/faculty" },
        { id: "students", label: "Students", icon: <UsersIcon />, path: "/faculty/students" },
        { id: "marks", label: "Marks", icon: <ChartIcon />, path: "/faculty/marks" },
        { id: "attendance", label: "Attendance", icon: <CalendarIcon />, path: "/faculty/attendance" },
        { id: "leetcode", label: "LeetCode", icon: <CodeIcon />, path: "/faculty/leetcode" },
        { id: "links", label: "Links & Polls", icon: <LinkIcon />, path: "/faculty/links" },
        { id: "profile", label: "Profile", icon: <UserIcon />, path: "/faculty/profile" },
      ];
    }

    if (role === "ADMIN") {
      return [
        { id: "dashboard", label: "Dashboard", icon: <DashboardIcon />, path: "/admin" },
        { id: "students", label: "Students", icon: <UsersIcon />, path: "/admin/students" },
        { id: "faculty", label: "Faculty", icon: <UsersIcon />, path: "/admin/faculty" },
        { id: "courses", label: "Courses", icon: <ChartIcon />, path: "/admin/courses" },
        { id: "profile", label: "Profile", icon: <UserIcon />, path: "/admin/profile" },
      ];
    }

    // Student
    return [
      { id: "dashboard", label: "Dashboard", icon: <DashboardIcon />, path: "/student" },
      { id: "marks", label: "My Marks", icon: <ChartIcon />, path: "/student/marks" },
      { id: "attendance", label: "Attendance", icon: <CalendarIcon />, path: "/student/attendance" },
      { id: "leetcode", label: "LeetCode Activity", icon: <CodeIcon />, path: "/student/leetcode" },
      { id: "links", label: "Links", icon: <LinkIcon />, path: "/student/links" },
      { id: "profile", label: "Profile", icon: <UserIcon />, path: "/student/profile" },
    ];
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Clean institutional background */}
      <div className="fixed inset-0 bg-[linear-gradient(to_right,#E2E8F012_1px,transparent_1px),linear-gradient(to_bottom,#E2E8F012_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none opacity-60" />

      <Sidebar items={getSidebarItems()} userRole={role} />

      {/* Main Content Area */}
      <div className="ml-20 lg:ml-[280px] transition-all duration-300 relative min-h-screen">
        {/* Page Content */}
        <main className="p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
