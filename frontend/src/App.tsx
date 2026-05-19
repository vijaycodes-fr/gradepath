import { Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./auth/AuthContext";
import ProtectedRoute from "./routes/ProtectedRoute";
import RoleRoute from "./routes/RoleRoute";
import LoginPage from "./pages/Login";
import NotFoundPage from "./pages/NotFound";
import NotAuthorizedPage from "./pages/NotAuthorized";
import "./App.css";

// Layouts
import FacultyLayout from "./layouts/FacultyLayout";
import StudentLayout from "./layouts/StudentLayout";
import AdminLayout from "./layouts/AdminLayout";

// Faculty pages
import FacultyHome from "./pages/faculty/FacultyHome";
import FacultyStudents from "./pages/faculty/FacultyStudents";
import FacultyMarks from "./pages/faculty/FacultyMarks";
import FacultyAttendance from "./pages/faculty/FacultyAttendance";
import FacultyLinks from "./pages/faculty/FacultyLinks";
import FacultyProfile from "./pages/faculty/FacultyProfile";
import FacultyLeetCode from "./pages/faculty/FacultyLeetCode";

// Student pages
import StudentDashboard from "./pages/student/StudentDashboard";
import StudentMarks from "./pages/student/StudentMarks";
import StudentAttendance from "./pages/student/StudentAttendance";
import StudentLeetCode from "./pages/student/StudentLeetCode";
import StudentLinks from "./pages/student/StudentLinks";

// Admin pages (using existing component for now)
import AdminDashboard from "./pages/AdminDashboard";

// Shared pages
import ProfilePage from "./pages/Profile";

const AppRoutes = () => {
  const { user, isAuthenticated } = useAuth();

  const redirectByRole = () => {
    if (!user) return "/login";
    if (user.role === "ADMIN") return "/admin";
    if (user.role === "FACULTY") return "/faculty";
    return "/student";
  };

  return (
    <Routes>
      {/* Public */}
      <Route
        path="/login"
        element={
          isAuthenticated ? <Navigate to={redirectByRole()} replace /> : <LoginPage />
        }
      />
      <Route path="/not-authorized" element={<NotAuthorizedPage />} />

      {/* Protected Routes */}
      <Route element={<ProtectedRoute />}>
        {/* Faculty Routes - Nested under FacultyLayout */}
        <Route
          path="/faculty"
          element={
            <RoleRoute role="FACULTY">
              <FacultyLayout />
            </RoleRoute>
          }
        >
          <Route index element={<FacultyHome />} />
          <Route path="dashboard" element={<Navigate to="/faculty" replace />} />
          <Route path="students" element={<FacultyStudents />} />
          <Route path="marks" element={<FacultyMarks />} />
          <Route path="attendance" element={<FacultyAttendance />} />
          <Route path="links" element={<FacultyLinks />} />
          <Route path="leetcode" element={<FacultyLeetCode />} />
          <Route path="profile" element={<FacultyProfile />} />
        </Route>

        {/* Student Routes - Nested under StudentLayout */}
        <Route
          path="/student"
          element={
            <RoleRoute role="STUDENT">
              <StudentLayout />
            </RoleRoute>
          }
        >
          <Route index element={<StudentDashboard />} />
          <Route path="dashboard" element={<Navigate to="/student" replace />} />
          <Route path="marks" element={<StudentMarks />} />
          <Route path="attendance" element={<StudentAttendance />} />
          <Route path="leetcode" element={<StudentLeetCode />} />
          <Route path="links" element={<StudentLinks />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>

        {/* Admin Routes - Nested under AdminLayout */}
        <Route
          path="/admin"
          element={
            <RoleRoute role="ADMIN">
              <AdminLayout />
            </RoleRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="dashboard" element={<Navigate to="/admin" replace />} />
          <Route path="students" element={<AdminDashboard />} />
          <Route path="faculty" element={<AdminDashboard />} />
          <Route path="courses" element={<AdminDashboard />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>

        {/* Legacy redirects */}
        <Route path="/student/dashboard" element={<Navigate to="/student" replace />} />
        <Route path="/faculty/dashboard" element={<Navigate to="/faculty" replace />} />
        <Route path="/admin/dashboard" element={<Navigate to="/admin" replace />} />
        
        {/* Shared Profile route (fallback) */}
        <Route path="/profile" element={<ProfilePage />} />
        
        {/* Root redirect */}
        <Route path="/" element={<Navigate to={redirectByRole()} replace />} />
      </Route>

      {/* Fallback - 404 */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};

const App = () => (
  <AuthProvider>
    <AppRoutes />
  </AuthProvider>
);

export default App;
