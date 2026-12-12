import { Link } from "react-router-dom";
import { BriefcaseBusiness } from "lucide-react";

export default function Navbar() {
  return (
    <nav className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 bg-slate-950 px-6 py-5 text-white">
      <Link to="/" className="flex items-center gap-2 text-xl font-bold">
        <BriefcaseBusiness className="text-blue-400" />
        CareerPilot AI
      </Link>

      <div className="flex items-center gap-5">
        <Link to="/">Home</Link>
        <Link to="/login">Login</Link>
        <Link
          to="/register"
          className="rounded-lg bg-blue-600 px-4 py-2 hover:bg-blue-700"
        >
          Request Access
        </Link>
      </div>
    </nav>
  );
}