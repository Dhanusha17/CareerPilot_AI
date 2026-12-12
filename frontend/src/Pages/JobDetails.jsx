
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import EligibilityCard from "../components/EligibilityCard";
import { getJobDetails } from "../services/jobService";
import {
  createApplication
} from "../services/applicationService";
export default function JobDetails() {
  const { id } = useParams();
  const { token, user } = useAuth();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError("");

      try {
        setJob(await getJobDetails(id, token));
      } catch {
        setError("Job unavailable or access denied.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [id, token]);

  if (loading) {
    return <div className="p-6">Loading job...</div>;
  }

  if (error || !job) {
    return (
      <div className="p-6 text-red-600">
        {error || "Job not found"}
      </div>
    );
  }

  const batchKnown = Boolean(user?.graduation_year);

  const batchEligible =
    !job.eligible_batches?.length ||
    (
      batchKnown &&
      job.eligible_batches.includes(
        Number(user.graduation_year)
      )
    );

  const available =
    job.is_active &&
    job.is_verified &&
    job.min_experience === 0 &&
    (
      !job.application_deadline ||
      job.application_deadline >=
        new Date().toLocaleDateString("en-CA")
    );

  const details = [
    ["Location", job.location],
    ["Working Mode", job.work_mode],
    ["Employment", job.employment_type],
    ["Minimum Experience", `${job.min_experience} years`],
    ["Minimum CGPA", job.min_cgpa ?? "Not specified"],
    ["10th Percentage", job.min_10th_percentage ?? "Not specified"],
    ["12th Percentage", job.min_12th_percentage ?? "Not specified"],
    ["Eligible Batches", job.eligible_batches?.join(", ") || "Not specified"],
    ["Eligible Degrees", job.eligible_degrees?.join(", ") || "Not specified"],
    ["Departments", job.eligible_departments?.join(", ") || "Not specified"],
    ["Deadline", job.application_deadline || "Not specified"],
    [
      "Salary",
      job.salary_min != null && job.salary_max != null
        ? `₹${job.salary_min}–${job.salary_max} LPA`
        : "Not disclosed",
    ],
  ];
  const [trackerMessage, setTrackerMessage] = useState("");
const [trackerBusy, setTrackerBusy] = useState(false);
const trackJob = async (status) => {
  if (!job) return;

  setTrackerBusy(true);
  setTrackerMessage("");

  try {
    await createApplication(
      {
        job_id: job.id,
        status: status,
      },
      token
    );

    setTrackerMessage(
      "Job added to your application tracker."
    );
  } catch (err) {
    setTrackerMessage(
      err.response?.status === 409
        ? "Job already exists in your tracker. Update its status there."
        : "Unable to add job to tracker."
    );
  } finally {
    setTrackerBusy(false);
  }
};
  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <Link to="/jobs" className="text-blue-600">
        ← Back to Jobs
      </Link>

      <div className="bg-white border rounded-xl p-6">
        <p className="text-sm text-gray-500">
          {job.is_verified ? "Admin verified" : "Unverified"}
        </p>

        <h1 className="text-3xl font-bold mt-2">
          {job.title}
        </h1>

        <p className="text-xl mt-2">{job.company}</p>

        <p className="text-gray-500 mt-2">
          {job.location} · {job.work_mode}
        </p>
      </div>

      <div className="bg-white border rounded-xl p-6">
        <EligibilityCard
  jobId={job.id}
  token={token}
/>

        <p>
          Graduation batch:{" "}
          {!job.eligible_batches?.length
            ? "No batch restriction recorded"
            : !batchKnown
              ? "Your graduation year is unavailable"
              : batchEligible
                ? "Matches"
                : "Does not match"}
        </p>

        <p className="mt-2">
          Experience:{" "}
          {job.min_experience === 0
            ? "Freshers accepted"
            : "Experience required"}
        </p>

        <p className="text-sm text-gray-500 mt-3">
          Full eligibility is not yet calculated.
          Review degree, academic and skill requirements
          before applying.
        </p>
      </div>

      <div className="bg-white border rounded-xl p-6">
        <h2 className="text-xl font-bold mb-4">
          Job Requirements
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {details.map(([label, value]) => (
            <div key={label}>
              <p className="text-sm text-gray-500">{label}</p>
              <p className="font-medium">{value}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white border rounded-xl p-6">
        <h2 className="text-xl font-bold mb-4">
          Required Skills
        </h2>

        <div className="flex flex-wrap gap-2">
          {(job.required_skills || []).map((skill, index) => (
            <span
              key={index}
              className="bg-blue-50 text-blue-700 px-3 py-2 rounded-lg"
            >
              {skill}
            </span>
          ))}
        </div>

        {!job.required_skills?.length && (
          <p>Skills not specified.</p>
        )}

        <h2 className="text-xl font-bold mt-6 mb-3">
          Preferred Skills
        </h2>

        <p>
          {job.preferred_skills?.join(", ") || "Not specified"}
        </p>
      </div>

      <div className="bg-white border rounded-xl p-6">
        <h2 className="text-xl font-bold mb-4">
          Job Description
        </h2>

        <p className="whitespace-pre-wrap leading-relaxed">
          {job.description}
        </p>
      </div>
      {available && (
  <div className="bg-white border rounded-xl p-5">
    <div className="flex flex-wrap gap-3">
      <button
        disabled={trackerBusy}
        onClick={() => trackJob("Saved")}
        className="border px-5 py-3 rounded-lg"
      >
        Save Job
      </button>

      <button
        disabled={trackerBusy}
        onClick={() => trackJob("Applied")}
        className="bg-green-600 text-white px-5 py-3 rounded-lg"
      >
        Mark as Applied
      </button>

      <Link
        to="/applications"
        className="text-blue-600 px-5 py-3"
      >
        View Tracker
      </Link>
    </div>

    {trackerMessage && (
      <p className="mt-3 text-gray-700">
        {trackerMessage}
      </p>
    )}
  </div>
)}

      {available ? (
        <a
          href={job.application_url}
          target="_blank"
          rel="noopener noreferrer"
          className="block text-center bg-blue-600 text-white p-4 rounded-lg font-bold"
        >
          Apply on External Website
        </a>
      ) : (
        <p className="text-gray-500">
          This job is not currently available for applications.
        </p>
      )}
    </div>
  );
}
