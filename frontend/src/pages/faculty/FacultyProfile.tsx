import { useAuth } from "../../auth/AuthContext";
import { PageHeader } from "../../components/ui/PageHeader";
import { SectionCard } from "../../components/ui/Cards";
import { motion } from "framer-motion";

const FacultyProfile = () => {
  const { user, logout } = useAuth();

  return (
    <>
      <PageHeader title="Profile" subtitle="Manage your account settings" />
      <main className="p-6 lg:p-8">
        <div className="max-w-2xl">
          <SectionCard title="Account Information" delay={0.1}>
            <div className="space-y-6">
              <div className="flex items-center gap-6">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-3xl shadow-lg">
                  {user?.email?.charAt(0).toUpperCase() || "F"}
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-slate-900">Faculty Account</h3>
                  <p className="text-slate-500">{user?.email}</p>
                  <span className="inline-block mt-2 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                    FACULTY
                  </span>
                </div>
              </div>

              <div className="pt-6 border-t border-slate-200">
                <h4 className="font-medium text-slate-900 mb-4">Account Details</h4>
                <div className="space-y-3">
                  <div className="flex justify-between py-2">
                    <span className="text-slate-500">Email</span>
                    <span className="text-slate-900 font-medium">{user?.email}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-slate-500">Role</span>
                    <span className="text-slate-900 font-medium">Faculty</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-slate-500">User ID</span>
                    <span className="text-slate-500 font-mono text-sm">{user?.id}</span>
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-slate-200">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={logout}
                  className="w-full py-3 bg-red-50 text-red-600 rounded-xl font-semibold hover:bg-red-100 border border-red-200 transition-all"
                >
                  Sign Out
                </motion.button>
              </div>
            </div>
          </SectionCard>
        </div>
      </main>
    </>
  );
};

export default FacultyProfile;







