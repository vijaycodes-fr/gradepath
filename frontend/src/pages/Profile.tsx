import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import api from "../api/axios";
import { useAuth } from "../auth/AuthContext";
import { PageHeader } from "../components/ui/PageHeader";
import { SectionCard } from "../components/ui/Cards";

const ProfilePage = () => {
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get("/auth/me");
        setProfile(res.data);
      } catch (err: any) {
        if (err.response?.status === 401) logout();
        setError("Failed to load profile");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [logout]);

  if (loading) {
    return (
      <>
        <PageHeader title="Profile" />
        <main className="p-6 lg:p-8">
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-slate-400">Loading profile...</p>
            </div>
          </div>
        </main>
      </>
    );
  }

  if (error) {
    return (
      <>
        <PageHeader title="Profile" />
        <main className="p-6 lg:p-8">
          <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-6 text-red-400">
            <p className="font-semibold">{error}</p>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <PageHeader title="Profile" subtitle="Manage your account" />
      <main className="p-6 lg:p-8">
        <div className="max-w-2xl">
          {/* Profile Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-indigo-200 rounded-2xl p-8 mb-6"
          >
            <div className="flex items-center gap-6">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center ring-4 ring-white shadow-2xl">
                <span className="text-white font-bold text-4xl">
                  {user?.email?.charAt(0).toUpperCase() || "U"}
                </span>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-900">{user?.email?.split("@")[0] || "User"}</h2>
                <p className="text-slate-500 mt-1">{user?.email}</p>
                <span className={`inline-flex items-center mt-3 px-3 py-1 rounded-full text-sm font-medium ${
                  user?.role === "ADMIN" 
                    ? "bg-red-100 text-red-600" 
                    : user?.role === "FACULTY" 
                      ? "bg-blue-100 text-blue-600"
                      : "bg-green-100 text-green-600"
                }`}>
                  {user?.role}
                </span>
              </div>
            </div>
          </motion.div>

          {/* Profile Details */}
          <SectionCard title="Account Details" subtitle="Your profile information" delay={0.1}>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200">
                <div>
                  <p className="text-slate-500 text-sm">Email</p>
                  <p className="text-slate-900 font-medium">{profile?.email || user?.email}</p>
                </div>
                <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200">
                <div>
                  <p className="text-slate-500 text-sm">Role</p>
                  <p className="text-slate-900 font-medium capitalize">{(profile?.role || user?.role || "").toLowerCase()}</p>
                </div>
                <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200">
                <div>
                  <p className="text-slate-500 text-sm">User ID</p>
                  <p className="text-slate-700 font-mono text-sm">{profile?.id || "—"}</p>
                </div>
                <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
                </svg>
              </div>
            </div>
          </SectionCard>

          {/* Sign Out */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={logout}
            className="w-full mt-6 py-3 bg-red-50 text-red-600 rounded-xl font-semibold hover:bg-red-100 border border-red-200 transition-all"
          >
            Sign Out
          </motion.button>
        </div>
      </main>
    </>
  );
};

export default ProfilePage;
