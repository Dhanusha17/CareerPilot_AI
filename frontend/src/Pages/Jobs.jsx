import AutomaticJobs from "../components/AutomaticJobs";

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import { getJobs } from "../services/jobService";

export default function Jobs() {
  const { token } = useAuth();

  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [workMode, setWorkMode] = useState("");
  const [batch, setBatch] = useState("2027");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadJobs = async () => {
    setLoading(true);
    setError("");

    try {
      const filters = {};

      if (search.trim()) filters.search = search.trim();
      if (location) filters.location = location;
      if (workMode) filters.work_mode = workMode;

      const data = await getJobs(filters, token);
      setJobs(data);
    } catch {
      setError("Unable to load jobs. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, [token]);

  const filteredJobs = jobs.filter((job) => {
    if (!batch) return true;

    return (
      !job.eligible_batches?.length ||
      job.eligible_batches.includes(Number(batch))
    );
  });

  const priority = (job) => {
    const city = job.location.toLowerCase();

    if (city.includes("chennai")) return 1;
    if (city.includes("hyderabad")) return 2;
    if (city.includes("bengaluru")) return 3;
    if (city.includes("bangalore")) return 3;
    if (job.work_mode === "Remote") return 4;

    return 5;
  };

  const sortedJobs = [...filteredJobs].sort(
    (a, b) => priority(a) - priority(b)
  );

  return (
    <div className="p-6 space-y-6">
      <AutomaticJobs />
      <div>
        <h1 className="text-3xl font-bold">
          Find Jobs
        </h1>

        <p className="text-gray-500">
          Verified fresher opportunities
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          loadJobs();
        }}
        className="bg-white border rounded-xl p-5"
      >
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <input
            placeholder="Job title or company"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border rounded-lg p-3"
          />

          <select
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="border rounded-lg p-3"
          >
            <option value="">All Locations</option>
            <option>Chennai</option>
            <option>Hyderabad</option>
            <option>Bengaluru</option>
            <option>Bangalore</option>
            <option>Pune</option>
            <option>Mumbai</option>
          </select>

          <select
            value={workMode}
            onChange={(e) => setWorkMode(e.target.value)}
            className="border rounded-lg p-3"
          >
            <option value="">All Working Modes</option>
            <option>Remote</option>
            <option>Hybrid</option>
            <option>On-site</option>
          </select>

          <select
            value={batch}
            onChange={(e) => setBatch(e.target.value)}
            className="border rounded-lg p-3"
          >
            <option value="">All Batches</option>
            <option>2026</option>
            <option>2027</option>
            <option>2028</option>
          </select>
        </div>

        <button className="bg-blue-600 text-white px-6 py-3 rounded-lg mt-4">
          Search Jobs
        </button>
      </form>

      {error && (
        <p className="text-red-600">{error}</p>
      )}

      {loading ? (
        <p>Loading opportunities...</p>
      ) : (
        <>
          <p className="text-gray-500">
            {sortedJobs.length} opportunities found
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {sortedJobs.map((job) => (
              <div
                key={job.id}
                className="bg-white border rounded-xl p-6 space-y-3"
              >
                <p className="text-sm text-green-700 font-medium">
                  Admin verified · Fresher
                </p>

                <h2 className="text-xl font-bold">
                  {job.title}
                </h2>

                <p className="font-medium">
                  {job.company}
                </p>

                <p className="text-gray-500">
                  {job.location} · {job.work_mode}
                </p>

                <p>
                  Salary:{" "}
                  {job.salary_min != null &&
                  job.salary_max != null
                    ? `₹${job.salary_min}–${job.salary_max} LPA`
                    : "Not disclosed"}
                </p>

                <p>
                  Batch:{" "}
                  {job.eligible_batches?.length
                    ? job.eligible_batches.join(", ")
                    : "Not specified"}
                </p>

                <div className="flex flex-wrap gap-2">
                  {(job.required_skills || []).map(
                    (skill, index) => (
                      <span
                        key={index}
                        className="bg-gray-100 px-3 py-1 rounded-full text-sm"
                      >
                        {skill}
                      </span>
                    )
                  )}
                </div>

                <Link
                  to={`/jobs/${job.id}`}
                  className="block text-center bg-blue-600 text-white p-3 rounded-lg"
                >
                  View Job Details
                </Link>
              </div>
            ))}
          </div>

          {!sortedJobs.length && (
            <div className="bg-white border rounded-xl p-10 text-center">
              No matching opportunities found.
            </div>
          )}
        </>
      )}
    </div>
  );
}
