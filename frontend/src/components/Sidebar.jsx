
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Briefcase,
  FileText,
  ClipboardList,
  MessageSquare,
  Target,
  User,
  Settings,
  LogOut,
} from "lucide-react";

import useAuth from "../hooks/useAuth";

const menu = [
  { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { name: "Find Jobs", path: "/jobs", icon: Briefcase },
  { name: "Resume Builder", path: "/resume", icon: FileText },
  { name: "Application Tracker", path: "/applications", icon: ClipboardList },
  { name: "Interview Preparation", path: "/interviews", icon: MessageSquare },
  { name: "Skill Gap Analysis", path: "/skills", icon: Target },
  { name: "My Profile", path: "/profile", icon: User },
  { name: "Settings", path: "/settings", icon: Settings },
];

export default function Sidebar() {
  const { logout } = useAuth();

  return (
    <aside className="w-64 shrink-0 bg-slate-900 border-r border-slate-800 p-5 flex flex-col">

      <h1 className="text-2xl font-bold text-blue-400 mb-8">
        CareerPilot AI
      </h1>

      <nav className="space-y-2 flex-1">
        {menu.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 p-3 rounded-lg ${
                isActive
                  ? "bg-blue-600 text-white"
                  : "text-slate-400 hover:bg-slate-800"
              }`
            }
          >
            <item.icon size={20} />
            {item.name}
          </NavLink>
        ))}
      </nav>

      <button
        onClick={logout}
        className="flex items-center gap-3 text-red-400 p-3 mt-6"
      >
        <LogOut size={20} />
        Logout
      </button>

    </aside>
  );
}
