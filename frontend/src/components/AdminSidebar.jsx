
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Briefcase,
  BarChart3,
  Settings,
  Search,
  FileText,
  ClipboardList,
  MessageSquare,
  Target,
  User,
  LogOut,
} from "lucide-react";

import useAuth from "../hooks/useAuth";

const adminMenu = [
  {
    name: "Admin Overview",
    path: "/admin",
    icon: LayoutDashboard,
  },
  {
    name: "Manage Students",
    path: "/admin/students",
    icon: Users,
  },
  {
    name: "Manage Jobs",
    path: "/admin/jobs",
    icon: Briefcase,
  },
  {
    name: "Analytics",
    path: "/admin/analytics",
    icon: BarChart3,
  },
  {
    name: "System Settings",
    path: "/admin/settings",
    icon: Settings,
  },
];

const careerMenu = [
  {
    name: "My Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Find Jobs",
    path: "/jobs",
    icon: Search,
  },
  {
    name: "Resume Builder",
    path: "/resume",
    icon: FileText,
  },
  {
    name: "Application Tracker",
    path: "/applications",
    icon: ClipboardList,
  },
  {
    name: "Interview Preparation",
    path: "/interviews",
    icon: MessageSquare,
  },
  {
    name: "Skill Gap Analysis",
    path: "/skills",
    icon: Target,
  },
  {
    name: "My Profile",
    path: "/profile",
    icon: User,
  },
  {
    name: "My Settings",
    path: "/settings",
    icon: Settings,
  },
];

function MenuSection({ title, items }) {
  return (
    <div className="mb-6">

      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
        {title}
      </p>

      <nav className="space-y-1">

        {items.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-3 rounded-lg text-sm transition-colors ${
                isActive
                  ? "bg-blue-600 text-white"
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              }`
            }
          >
            <item.icon size={19} />
            {item.name}
          </NavLink>
        ))}

      </nav>

    </div>
  );
}

export default function AdminSidebar() {
  const { logout } = useAuth();

  return (
    <aside className="w-64 shrink-0 bg-slate-900 border-r border-slate-800 p-5 flex flex-col">

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-blue-400">
          CareerPilot AI
        </h1>

        <p className="text-xs text-slate-400 mt-2">
          Owner Workspace
        </p>
      </div>

      <MenuSection
        title="Admin Workspace"
        items={adminMenu}
      />

      <div className="border-t border-slate-800 mb-6" />

      <MenuSection
        title="My Career Workspace"
        items={careerMenu}
      />

      <button
        onClick={logout}
        className="mt-auto flex items-center gap-3 text-red-400 hover:bg-red-950 px-3 py-3 rounded-lg"
      >
        <LogOut size={20} />
        Logout
      </button>

    </aside>
  );
}
