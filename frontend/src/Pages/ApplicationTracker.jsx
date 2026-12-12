
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import useAuth from "../hooks/useAuth";

import {
  getApplications,
  updateApplication,
  deleteApplication,
} from "../services/applicationService";

const statuses = [
  "Saved",
  "Applied",
  "Shortlisted",
  "Assessment",
  "Interview",
  "Offer",
  "Accepted",
  "Rejected",
  "Withdrawn",
];

const statusColors = {
  Saved: "bg-gray-100 text-gray-700",
  Applied: "bg-blue-100 text-blue-700",
  Shortlisted: "bg-indigo-100 text-indigo-700",
  Assessment: "bg-yellow-100 text-yellow-700",
  Interview: "bg-purple-100 text-purple-700",
  Offer: "bg-green-100 text-green-700",
  Accepted: "bg-green-100 text-green-800",
  Rejected: "bg-red-100 text-red-700",
  Withdrawn: "bg-gray-100 text-gray-700",
};

const dateFields = [
  ["applied_date", "Applied Date"],
  ["assessment_date", "Assessment Date"],
  ["interview_date", "Interview Date"],
  ["follow_up_date", "Follow-up Date"],
];

export default function ApplicationTracker() {
  const { token } = useAuth();

  const [applications, setApplications] = useState([]);
  const [filter, setFilter] = useState("");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadApplications = async () => {
    setLoading(true);

    try {
      setApplications(await getApplications(token));
    } catch {
      setError("Unable to load applications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApplications();
  }, [token]);

  const save = async (event) => {
    event.preventDefault();

    setBusy(true);
    setError("");
    setMessage("");

    try {
      const payload = {
        status: editing.status,
        applied_date: editing.applied_date || null,
        assessment_date: editing.assessment_date || null,
        interview_date: editing.interview_date || null,
        follow_up_date: editing.follow_up_date || null,
        notes: editing.notes || null,
      };

      await updateApplication(
        editing.id,
        payload,
        token
      );

      setEditing(null);
      setMessage("Application updated successfully.");

      await loadApplications();
    } catch {
      setError("Unable to update application.");
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Remove this application?")) {
      return;
    }

    setBusy(true);
    setError("");

    try {
      await deleteApplication(id, token);
      setMessage("Application removed.");
      await loadApplications();
    } catch {
      setError("Unable to remove application.");
    } finally {
      setBusy(false);
    }
  };

  const filtered = applications.filter((item) => {
    const matchesStatus =
      !filter || item.status === filter;

    const matchesSearch =
      `${item.company} ${item.title}`
        .toLowerCase()
        .includes(search.toLowerCase());

    return matchesStatus && matchesSearch;
  });

  const cards = [
    ["Total", applications.length],
    ...statuses.map((status) => [
      status,
      applications.filter(
        (item) => item.status === status
      ).length,
    ]),
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-wrap justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">
            Application Tracker
          </h1>

          <p className="text-gray-500">
            Manage your job application journey
          </p>
        </div>

        <Link
          to="/jobs"
          className="bg-blue-600 text-white px-5 py-3 rounded-lg"
        >
          Find Jobs
        </Link>
      </div>

      {error && (
        <div className="bg-red-100 text-red-700 p-3 rounded">
          {error}
        </div>
      )}

      {message && (
        <div className="bg-green-100 text-green-700 p-3 rounded">
          {message}
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {cards.map(([label, count]) => (
          <div
            key={label}
            className="bg-white border rounded-xl p-4"
          >
            <p className="text-gray-500">{label}</p>

            <p className="text-3xl font-bold mt-2">
              {count}
            </p>
          </div>
        ))}
      </div>

      <div className="bg-white border rounded-xl p-4 flex flex-wrap gap-3">
        <input
          placeholder="Search company or role"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border rounded-lg p-3 flex-1"
        />

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="border rounded-lg p-3"
        >
          <option value="">All Statuses</option>

          {statuses.map((status) => (
            <option key={status}>{status}</option>
          ))}
        </select>
      </div>

      {editing && (
        <form
          onSubmit={save}
          className="bg-white border rounded-xl p-6 space-y-4"
        >
          <h2 className="text-xl font-bold">
            Update Application
          </h2>

          <p>{editing.company} — {editing.title}</p>

          <label className="block">
            Application Status

            <select
              value={editing.status}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  status: e.target.value,
                })
              }
              className="w-full border rounded-lg p-3 mt-2"
            >
              {statuses.map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
          </label>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {dateFields.map(([key, label]) => (
              <label key={key}>
                {label}

                <input
                  type="date"
                  value={editing[key] || ""}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      [key]: e.target.value,
                    })
                  }
                  className="w-full border rounded-lg p-3 mt-2"
                />
              </label>
            ))}
          </div>

          <label className="block">
            Personal Notes

            <textarea
              rows={5}
              value={editing.notes || ""}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  notes: e.target.value,
                })
              }
              className="w-full border rounded-lg p-3 mt-2"
            />
          </label>

          <div className="flex gap-3">
            <button
              disabled={busy}
              className="bg-blue-600 text-white px-5 py-3 rounded-lg"
            >
              Save Changes
            </button>

            <button
              type="button"
              onClick={() => setEditing(null)}
              className="border px-5 py-3 rounded-lg"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p>Loading applications...</p>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="bg-white border rounded-xl p-5"
            >
              <div className="flex flex-wrap justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold">
                    {item.title}
                  </h2>

                  <p>{item.company}</p>

                  <p className="text-gray-500">
                    {item.location}
                  </p>
                </div>

                <span
                  className={`px-3 py-1 rounded-full text-sm h-fit ${
                    statusColors[item.status] ||
                    "bg-gray-100"
                  }`}
                >
                  {item.status}
                </span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-5">
                {dateFields.map(([key, label]) => (
                  <div key={key}>
                    <p className="text-sm text-gray-500">
                      {label}
                    </p>

                    <p>{item[key] || "Not scheduled"}</p>
                  </div>
                ))}
              </div>

              {item.notes && (
                <p className="bg-gray-50 p-3 rounded-lg mt-4 whitespace-pre-wrap">
                  {item.notes}
                </p>
              )}

              <div className="flex flex-wrap gap-3 mt-5">
                <button
                  disabled={busy}
                  onClick={() => {
                    setEditing({ ...item });
                    window.scrollTo({
                      top: 0,
                      behavior: "smooth",
                    });
                  }}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg"
                >
                  Update Status
                </button>

                <Link
                  to={`/jobs/${item.job_id}`}
                  className="border px-4 py-2 rounded-lg"
                >
                  Job Details
                </Link>

                <button
                  disabled={busy}
                  onClick={() => remove(item.id)}
                  className="bg-red-100 text-red-700 px-4 py-2 rounded-lg"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}

          {!filtered.length && (
            <div className="bg-white border rounded-xl p-10 text-center">
              No applications found.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
