import AutomaticJobs from "../components/AutomaticJobs";

import { Outlet } from "react-router-dom";
import { ShieldCheck } from "lucide-react";

import AdminSidebar from "../components/AdminSidebar";
import useAuth from "../hooks/useAuth";

export default function AdminLayout() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-slate-950 text-white flex">

      <AdminSidebar />

      <main className="flex-1 min-w-0">

        <header className="bg-slate-900 border-b border-slate-800 px-6 py-4 flex items-center justify-between">

          <div>
            <h2 className="text-xl font-semibold">
              Owner Workspace
            </h2>

            <p className="text-sm text-slate-400">
              Manage your platform and career
            </p>
          </div>

          <div className="flex items-center gap-3">

            <ShieldCheck
              size={24}
              className="text-green-400"
            />

            <div>
              <p className="font-medium">
                {user?.name}
              </p>

              <p className="text-xs text-green-400">
                Administrator
              </p>
            </div>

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
