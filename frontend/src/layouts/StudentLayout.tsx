import { Outlet } from "react-router-dom";
import { Sidebar, DashboardIcon, ChartIcon, CalendarIcon, LinkIcon, UserIcon, CodeIcon } from "../components/ui/Sidebar";

const StudentLayout = () => {
  const sidebarItems = [
    { id: "dashboard", label: "Dashboard", icon: <DashboardIcon />, path: "/student" },
    { id: "marks", label: "My Marks", icon: <ChartIcon />, path: "/student/marks" },
    { id: "attendance", label: "Attendance", icon: <CalendarIcon />, path: "/student/attendance" },
    { id: "leetcode", label: "LeetCode", icon: <CodeIcon />, path: "/student/leetcode" },
    { id: "links", label: "Links", icon: <LinkIcon />, path: "/student/links" },
    { id: "profile", label: "Profile", icon: <UserIcon />, path: "/student/profile" },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Clean institutional background */}
      <div className="fixed inset-0 bg-[linear-gradient(to_right,#E2E8F012_1px,transparent_1px),linear-gradient(to_bottom,#E2E8F012_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none opacity-60" />
      
      <Sidebar items={sidebarItems} userRole="STUDENT" />
      
      {/* Main Content - offset by sidebar width with proper responsiveness */}
      <div className="ml-20 lg:ml-[280px] min-h-screen transition-all duration-300 relative">
        <main className="p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default StudentLayout;
