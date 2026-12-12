import AutomaticJobs from "../components/AutomaticJobs";

import { Outlet } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import AdminSidebar from "../components/AdminSidebar";
import useAuth from "../hooks/useAuth";

export default function DashboardLayout() {
  const { user } = useAuth();

  const isAdmin = user?.role === "admin";

  return (
    <div className="min-h-screen bg-slate-950 text-white flex">

      {isAdmin ? <AdminSidebar /> : <Sidebar />}

      <main className="flex-1 min-w-0">

        <header className="bg-slate-900 border-b border-slate-800 px-6 py-4 flex items-center justify-between">

          <div>
            <h2 className="text-xl font-semibold">
              My Career Workspace
            </h2>

            <p className="text-sm text-slate-400">
              Plan, prepare and grow your career
            </p>
          </div>

          <div className="text-right">

            <p className="font-medium">
              {user?.name}
            </p>

            <p className="text-xs text-slate-400">
              {isAdmin ? "Administrator" : "Student"}
            </p>

          </div>

        </header>

        <div className="p-6">
          <AutomaticJobs compact />
          <Outlet />
        </div>

      </main>

    </div>
  );
}
