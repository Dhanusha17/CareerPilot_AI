import { Clock } from "lucide-react";
import { Link } from "react-router-dom";
import useAuth from "../hooks/useAuth";

export default function PendingApproval() {
  const { logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">

      <div className="bg-slate-900 p-8 rounded-xl text-center max-w-md">

        <Clock
          size={48}
          className="text-yellow-400 mx-auto"
        />

        <h1 className="text-2xl font-bold text-white mt-4">
          Account Pending Approval
        </h1>

        <p className="text-slate-400 mt-4">
          Your account requires administrator approval.
        </p>

        <Link
          to="/login"
          onClick={logout}
          className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg mt-6"
        >
          Back to Login
        </Link>

      </div>
    </div>
  );
}