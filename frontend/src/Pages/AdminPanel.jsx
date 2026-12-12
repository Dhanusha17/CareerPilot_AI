
import { useState, useEffect, useCallback } from "react";
import {
  Users,
  Clock,
  CheckCircle,
  XCircle,
  ShieldOff,
  LogOut,
  RefreshCw,
} from "lucide-react";

import useAuth from "../hooks/useAuth";

import {
  getStudents,
  getStatistics,
  updateStudentStatus,
} from "../services/adminService";

export default function AdminPanel() {
  const { user, token, logout } = useAuth();

  const [students, setStudents] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [studentData, statistics] =
        await Promise.all([
          getStudents(token),
          getStatistics(token),
        ]);

      setStudents(studentData);
      setStats(statistics);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to load administrator data."
      );
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleStatus = async (id, status) => {
    if (!window.confirm(`Change account status to ${status}?`)) {
      return;
    }

    setBusy(id);
    setError("");
    setMessage("");

    try {
      await updateStudentStatus(id, status, token);

      await loadData();

      setMessage("Student status updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to update student status."
      );
    } finally {
      setBusy(null);
    }
  };

  const filteredStudents = students.filter((student) => {
    const matchesSearch =
      student.name.toLowerCase().includes(
        search.toLowerCase()
      ) ||
      student.email.toLowerCase().includes(
        search.toLowerCase()
      );

    const matchesFilter =
      filter === "all" || student.status === filter;

    return matchesSearch && matchesFilter;
  });

  const cards = [
    {
      title: "Total Students",
      value: stats.total,
      icon: Users,
      color: "text-blue-400",
    },
    {
      title: "Pending Requests",
      value: stats.pending,
      icon: Clock,
      color: "text-yellow-400",
    },
    {
      title: "Approved",
      value: stats.approved,
      icon: CheckCircle,
      color: "text-green-400",
    },
    {
      title: "Rejected",
      value: stats.rejected,
      icon: XCircle,
      color: "text-red-400",
    },
    {
      title: "Revoked",
      value: stats.revoked,
      icon: ShieldOff,
      color: "text-orange-400",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6">

      <header className="flex flex-wrap justify-between items-center gap-4 mb-8">

        <div>
          <h1 className="text-3xl font-bold text-blue-400">
            CareerPilot AI
          </h1>

          <p className="text-slate-400">
            Administrator Panel
          </p>

          <p className="mt-2">
            Welcome, {user?.name}
          </p>
        </div>

        <button
          onClick={logout}
          className="bg-red-600 px-4 py-2 rounded-lg flex items-center gap-2"
        >
          <LogOut size={18} />
          Logout
        </button>

      </header>

      {error && (
        <div className="bg-red-950 text-red-300 p-4 rounded-lg mb-4">
          {error}
        </div>
      )}

      {message && (
        <div className="bg-green-950 text-green-300 p-4 rounded-lg mb-4">
          {message}
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">

        {cards.map((card) => (
          <div
            key={card.title}
            className="bg-slate-900 border border-slate-800 rounded-xl p-5"
          >
            <card.icon
              className={card.color}
              size={25}
            />

            <p className="text-slate-400 mt-3">
              {card.title}
            </p>

            <h2 className={`text-3xl font-bold mt-2 ${card.color}`}>
              {card.value ?? "—"}
            </h2>
          </div>
        ))}

      </div>

      <section className="bg-slate-900 border border-slate-800 rounded-xl p-5">

        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">

          <h2 className="text-xl font-bold">
            Manage Student Accounts
          </h2>

          <button
            onClick={loadData}
            disabled={loading}
            className="bg-blue-600 px-4 py-2 rounded-lg flex items-center gap-2 disabled:opacity-50"
          >
            <RefreshCw size={18} />
            Refresh
          </button>

        </div>

        <div className="flex flex-wrap gap-4 mb-6">

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or email"
            className="flex-1 bg-slate-800 p-3 rounded-lg"
          />

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="bg-slate-800 p-3 rounded-lg"
          >
            <option value="all">All Students</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="revoked">Revoked</option>
          </select>

        </div>

        {loading ? (
          <p className="text-slate-400">
            Loading students...
          </p>
        ) : filteredStudents.length === 0 ? (
          <p className="text-slate-400">
            No student accounts found.
          </p>
        ) : (
          <div className="overflow-x-auto">

            <table className="w-full text-left">

              <thead className="bg-slate-800">
                <tr>
                  {[
                    "Name",
                    "Email",
                    "College",
                    "Degree",
                    "Year",
                    "Status",
                    "Actions",
                  ].map((heading) => (
                    <th key={heading} className="p-3">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>

                {filteredStudents.map((student) => (
                  <tr
                    key={student.id}
                    className="border-b border-slate-800"
                  >
                    <td className="p-3">{student.name}</td>
                    <td className="p-3">{student.email}</td>
                    <td className="p-3">{student.college}</td>
                    <td className="p-3">{student.degree}</td>
                    <td className="p-3">{student.graduation_year}</td>

                    <td className="p-3 capitalize">
                      {student.status}
                    </td>

                    <td className="p-3">
                      <div className="flex gap-2">

                        {student.status !== "approved" && (
                          <button
                            disabled={busy !== null}
                            onClick={() =>
                              handleStatus(student.id, "approved")
                            }
                            className="bg-green-700 px-3 py-2 rounded-lg disabled:opacity-50"
                          >
                            Approve
                          </button>
                        )}

                        {student.status === "pending" && (
                          <button
                            disabled={busy !== null}
                            onClick={() =>
                              handleStatus(student.id, "rejected")
                            }
                            className="bg-red-700 px-3 py-2 rounded-lg disabled:opacity-50"
                          >
                            Reject
                          </button>
                        )}

                        {student.status === "approved" && (
                          <button
                            disabled={busy !== null}
                            onClick={() =>
                              handleStatus(student.id, "revoked")
                            }
                            className="bg-orange-700 px-3 py-2 rounded-lg disabled:opacity-50"
                          >
                            Revoke
                          </button>
                        )}

                      </div>
                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

          </div>
        )}

      </section>

    </div>
  );
}
