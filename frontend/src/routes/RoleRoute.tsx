import { Navigate } from "react-router-dom";
import { useAuth, type Role } from "../auth/AuthContext";

interface RoleRouteProps {
  role: Role;
  children: React.ReactElement;
}

const RoleRoute = ({ role, children }: RoleRouteProps) => {
  const { isAuthenticated, user, loading } = useAuth();

  // Wait for auth context to finish restoring
  if (loading) return <div className="page">Loading...</div>;

  // If not authenticated, go to login
  if (!isAuthenticated) return <Navigate to="/login" replace />;

  // Authenticated but user not yet set: keep waiting (prevents early 403)
  if (!user) return <div className="page">Loading...</div>;

  const normalizedUserRole = String(user.role ?? "").trim().toUpperCase();
  const normalizedRequiredRole = String(role ?? "").trim().toUpperCase();

  // Role mismatch
  if (normalizedUserRole !== normalizedRequiredRole) {
    return <Navigate to="/not-authorized" replace />;
  }

  return children;
};

export default RoleRoute;

