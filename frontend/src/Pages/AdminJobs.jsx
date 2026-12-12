
import { useEffect, useState } from "react";
import useAuth from "../hooks/useAuth";

import {
  getAdminJobs,
  createJob,
  updateJob,
  deleteJob,
  publishJob,
  unpublishJob,
} from "../services/jobService";

const initialForm = {
  company: "",
  title: "",
  description: "",
  location: "",
  work_mode: "On-site",
  employment_type: "Full-time",
  eligible_batches: "2027",
  eligible_degrees: "B.E., B.Tech",
  eligible_departments: "CSE, IT",
  required_skills: "",
  preferred_skills: "",
  min_cgpa: "",
  min_10th_percentage: "",
  min_12th_percentage: "",
  min_experience: 0,
  max_experience: "",
  salary_min: "",
  salary_max: "",
  application_url: "",
  source_url: "",
  application_deadline: "",
  is_verified: false,
  is_active: false,
};

const fields = [
  ["company", "Company Name"],
  ["title", "Job Title"],
  ["location", "Location"],
  ["employment_type", "Employment Type"],
  ["eligible_batches", "Eligible Batches"],
  ["eligible_degrees", "Eligible Degrees"],
  ["eligible_departments", "Eligible Departments"],
  ["required_skills", "Required Skills"],
  ["preferred_skills", "Preferred Skills"],
  ["min_cgpa", "Minimum CGPA", "number"],
  ["min_10th_percentage", "10th Percentage", "number"],
  ["min_12th_percentage", "12th Percentage", "number"],
  ["min_experience", "Minimum Experience", "number"],
  ["max_experience", "Maximum Experience", "number"],
  ["salary_min", "Minimum Salary (LPA)", "number"],
  ["salary_max", "Maximum Salary (LPA)", "number"],
  ["application_url", "Official Application URL", "url"],
  ["source_url", "Source URL", "url"],
  ["application_deadline", "Application Deadline", "date"],
];

const listFields = [
  "eligible_batches",
  "eligible_degrees",
  "eligible_departments",
  "required_skills",
  "preferred_skills",
];

const numberFields = [
  "min_cgpa",
  "min_10th_percentage",
  "min_12th_percentage",
  "min_experience",
  "max_experience",
  "salary_min",
  "salary_max",
];

const inputStyle =
  "w-full border border-gray-300 rounded-lg p-3 mt-1";

const errorMessage = (error) => {
  const detail = error.response?.data?.detail;

  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg).join(", ");
  }

  return typeof detail === "string"
    ? detail
    : "Operation failed. Check the backend.";
};

export default function AdminJobs() {
  const { token } = useAuth();

  const [jobs, setJobs] = useState([]);
  const [form, setForm] = useState({ ...initialForm });
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadJobs = async () => {
    setLoading(true);

    try {
      const data = await getAdminJobs(token);
      setJobs(data);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, [token]);

  const change = (key, value) => {
    setForm((old) => ({ ...old, [key]: value }));
  };

  const resetForm = () => {
    setForm({ ...initialForm });
    setEditingId(null);
    setShowForm(false);
  };

  const submit = async (event) => {
    event.preventDefault();

    setBusy(true);
    setError("");
    setMessage("");

    try {
      const payload = { ...form };

      listFields.forEach((key) => {
        payload[key] = String(form[key])
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean);
      });

      payload.eligible_batches =
        payload.eligible_batches.map(Number);

      if (
        payload.eligible_batches.some(
          (year) => !Number.isInteger(year)
        )
      ) {
        throw new Error("Enter valid graduation years.");
      }

      numberFields.forEach((key) => {
        payload[key] =
          form[key] === "" || form[key] == null
            ? null
            : Number(form[key]);
      });

      payload.min_experience =
        payload.min_experience ?? 0;

      payload.source_url = form.source_url || null;

      payload.application_deadline =
        form.application_deadline || null;

      // Publishing is handled separately.
      payload.is_active = false;

      if (editingId !== null) {
        await updateJob(editingId, payload, token);
        setMessage("Job updated. Publish when ready.");
      } else {
        await createJob(payload, token);
        setMessage("Job created successfully.");
      }

      resetForm();
      await loadJobs();
    } catch (err) {
      setError(
        err.response ? errorMessage(err) : err.message
      );
    } finally {
      setBusy(false);
    }
  };

  const edit = (job) => {
    const values = { ...initialForm };

    Object.keys(initialForm).forEach((key) => {
      values[key] = job[key] ?? initialForm[key];
    });

    listFields.forEach((key) => {
      values[key] = (job[key] || []).join(", ");
    });

    setForm(values);
    setEditingId(job.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const runAction = async (action, id) => {
    setError("");
    setMessage("");
    setBusy(true);

    try {
      await action(id, token);
      setMessage("Job status updated.");
      await loadJobs();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-wrap justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">
            Manage Jobs
          </h1>
          <p className="text-gray-500">
            Manage fresher job opportunities
          </p>
        </div>

        <button
          onClick={() => {
            setForm({ ...initialForm });
            setEditingId(null);
            setShowForm(true);
          }}
          className="bg-blue-600 text-white px-5 py-3 rounded-lg"
        >
          + Add Job
        </button>
      </div>

      {message && (
        <div className="bg-green-100 text-green-800 p-3 rounded">
          {message}
        </div>
      )}

      {error && (
        <div className="bg-red-100 text-red-800 p-3 rounded">
          {error}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={submit}
          className="bg-white border rounded-xl p-6 space-y-5"
        >
          <h2 className="text-xl font-bold">
            {editingId !== null ? "Edit Job" : "Add New Job"}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {fields.map(([key, label, type]) => (
              <label key={key} className="text-sm font-medium">
                {label}

                <input
                  type={type || "text"}
                  step={type === "number" ? "any" : undefined}
                  value={form[key]}
                  onChange={(e) => change(key, e.target.value)}
                  className={inputStyle}
                  required={[
                    "company",
                    "title",
                    "location",
                    "application_url",
                  ].includes(key)}
                />
              </label>
            ))}

            <label className="text-sm font-medium">
              Working Mode

              <select
                value={form.work_mode}
                onChange={(e) =>
                  change("work_mode", e.target.value)
                }
                className={inputStyle}
              >
                <option>On-site</option>
                <option>Hybrid</option>
                <option>Remote</option>
              </select>
            </label>
          </div>

          <label className="block text-sm font-medium">
            Job Description

            <textarea
              required
              rows={6}
              value={form.description}
              onChange={(e) =>
                change("description", e.target.value)
              }
              className={inputStyle}
            />
          </label>

          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.is_verified}
              onChange={(e) =>
                change("is_verified", e.target.checked)
              }
            />
            I have manually verified the official job listing.
          </label>

          <div className="flex gap-3">
            <button
              disabled={busy}
              className="bg-blue-600 text-white px-5 py-3 rounded-lg disabled:opacity-50"
            >
              {busy ? "Saving..." : "Save Job"}
            </button>

            <button
              type="button"
              onClick={resetForm}
              className="border px-5 py-3 rounded-lg"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          ["Total Jobs", jobs.length],
          ["Published", jobs.filter((j) => j.is_active).length],
          ["Verified", jobs.filter((j) => j.is_verified).length],
          ["Unpublished", jobs.filter((j) => !j.is_active).length],
        ].map(([label, count]) => (
          <div key={label} className="bg-white border rounded-xl p-5">
            <p className="text-gray-500">{label}</p>
            <p className="text-3xl font-bold">{count}</p>
          </div>
        ))}
      </div>

      {loading ? (
        <p>Loading jobs...</p>
      ) : (
        <div className="space-y-4">
          {jobs.length === 0 && <p>No jobs added yet.</p>}

          {jobs.map((job) => (
            <div
              key={job.id}
              className="bg-white border rounded-xl p-5"
            >
              <h2 className="text-xl font-bold">
                {job.title}
              </h2>

              <p>{job.company} · {job.location}</p>

              <p className="text-sm text-gray-500 mt-2">
                {job.is_verified ? "Verified" : "Not verified"}
                {" · "}
                {job.is_active ? "Published" : "Unpublished"}
              </p>

              <div className="flex flex-wrap gap-2 mt-4">
                <button
                  disabled={busy}
                  onClick={() => edit(job)}
                  className="border px-4 py-2 rounded"
                >
                  Edit
                </button>

                <button
                  disabled={busy}
                  onClick={() =>
                    runAction(
                      job.is_active ? unpublishJob : publishJob,
                      job.id
                    )
                  }
                  className="bg-blue-600 text-white px-4 py-2 rounded"
                >
                  {job.is_active ? "Unpublish" : "Publish"}
                </button>

                <button
                  disabled={busy}
                  onClick={() => {
                    if (window.confirm("Hide this job?")) {
                      runAction(deleteJob, job.id);
                    }
                  }}
                  className="bg-red-100 text-red-700 px-4 py-2 rounded"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
