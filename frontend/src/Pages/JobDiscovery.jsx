
import { useState } from "react";

import {
  Search,
  Briefcase,
  MapPin,
  ExternalLink,
  Download,
} from "lucide-react";

import { Link } from "react-router-dom";

import useAuth from "../hooks/useAuth";

import {
  discoverJobs,
  importDiscoveredJob,
} from "../services/discoveryService";


const keywords = [
  "Linux Fresher",
  "Linux Support Engineer",
  "Cloud Support Associate",
  "Cloud Engineer Trainee",
  "DevOps Trainee",
  "Junior DevOps Engineer",
  "System Administrator Fresher",
  "Technical Support Engineer",
  "Infrastructure Support Engineer",
  "NOC Engineer",
  "Graduate Engineer Trainee",
  "Associate Software Engineer",
  "Programmer Analyst Trainee",
  "Python Developer Fresher",
  "IT Support Fresher",
];

const locations = [
  "Chennai",
  "Hyderabad",
  "Bengaluru",
  "Pune",
  "Mumbai",
  "India",
  "",
];


export default function JobDiscovery() {

  const { token } = useAuth();

  const [keyword, setKeyword] =
    useState("Linux Fresher");

  const [location, setLocation] =
    useState("Chennai");

  const [jobs, setJobs] = useState([]);

  const [page, setPage] = useState(1);

  const [busy, setBusy] = useState(false);

  const [importing, setImporting] = useState(null);

  const [error, setError] = useState("");

  const [message, setMessage] = useState("");

  const [searched, setSearched] = useState(false);

  const [freshersOnly, setFreshersOnly] =
    useState(false);


  function showError(err) {

    const detail = err.response?.data?.detail;

    setError(
      typeof detail === "string"
        ? detail
        : "Unable to complete the request."
    );
  }


  async function searchJobs(nextPage = 1) {

    if (!keyword.trim()) {

      setError("Enter a job search keyword.");
      return;
    }

    setBusy(true);
    setError("");
    setMessage("");
    setJobs([]);

    try {

      const result = await discoverJobs(
        {
          keyword,
          location,
          page: nextPage,
        },
        token
      );

      setJobs(result);
      setPage(nextPage);
      setSearched(true);

    } catch (err) {

      showError(err);

    } finally {

      setBusy(false);
    }
  }


  async function importJob(job) {

    setImporting(job.application_url);
    setError("");
    setMessage("");

    try {

      const result = await importDiscoveredJob(
        job,
        token
      );

      setJobs((previous) =>
        previous.map((item) =>
          item.application_url === job.application_url
            ? {
                ...item,
                already_imported: true,
              }
            : item
        )
      );

      setMessage(result.message);

    } catch (err) {

      showError(err);

    } finally {

      setImporting(null);
    }
  }


  const visibleJobs = freshersOnly
    ? jobs.filter((job) => job.fresher_hint)
    : jobs;


  const panel =
    "bg-slate-900 border border-slate-800 rounded-xl p-6";

  const input =
    "w-full bg-slate-800 border border-slate-700 rounded-lg p-3 mt-2 text-white";


  return (

    <div className="p-6 space-y-6 text-white">

      <div>

        <h1 className="text-3xl font-bold">
          Automatic Job Discovery
        </h1>

        <p className="text-slate-400 mt-2">
          Discover external job listings and import
          them for administrator verification.
        </p>

      </div>


      {error && (

        <div className="bg-red-950 text-red-300 p-4 rounded-lg">
          {error}
        </div>

      )}


      {message && (

        <div className="bg-green-950 text-green-300 p-4 rounded-lg">
          {message}
        </div>

      )}


      <section className={`${panel} space-y-5`}>

        <h2 className="text-xl font-bold">
          Search External Jobs
        </h2>

        <div className="grid md:grid-cols-2 gap-5">

          <label>

            Job Keyword

            <input
              list="job-keywords"
              value={keyword}
              disabled={busy}
              onChange={(event) =>
                setKeyword(event.target.value)
              }
              className={input}
            />

            <datalist id="job-keywords">

              {keywords.map((item) => (

                <option
                  key={item}
                  value={item}
                />

              ))}

            </datalist>

          </label>


          <label>

            Preferred Location

            <select
              value={location}
              disabled={busy}
              onChange={(event) =>
                setLocation(event.target.value)
              }
              className={input}
            >

              {locations.map((item) => (

                <option
                  key={item}
                  value={item}
                >

                  {item || "All Locations"}

                </option>

              ))}

            </select>

          </label>

        </div>


        <button
          onClick={() => searchJobs(1)}
          disabled={busy}
          className="flex gap-2 items-center bg-blue-600 px-5 py-3 rounded-lg disabled:opacity-50"
        >

          <Search size={20} />

          {busy
            ? "Searching..."
            : "Discover Jobs"}

        </button>


        <label className="flex items-center gap-3">

          <input
            type="checkbox"
            checked={freshersOnly}
            onChange={(event) =>
              setFreshersOnly(event.target.checked)
            }
          />

          Show jobs with fresher-related keywords

        </label>

        <p className="text-sm text-slate-400">
          Keyword matching does not confirm eligibility.
          Verify every listing before publishing.
        </p>

      </section>


      <div className="grid grid-cols-3 gap-4">

        {[
          ["Discovered", jobs.length],
          [
            "Possible Fresher Jobs",
            jobs.filter((job) => job.fresher_hint).length,
          ],
          [
            "Already Imported",
            jobs.filter((job) => job.already_imported).length,
          ],
        ].map(([label, value]) => (

          <div key={label} className={panel}>

            <p className="text-slate-400 text-sm">
              {label}
            </p>

            <p className="text-3xl font-bold mt-3">
              {value}
            </p>

          </div>

        ))}

      </div>


      {searched && !visibleJobs.length && !busy && (

        <div className={panel}>

          No matching jobs found on this page.
          Try another keyword or location.

        </div>

      )}


      <div className="grid lg:grid-cols-2 gap-5">

        {visibleJobs.map((job) => (

          <article
            key={job.application_url}
            className={`${panel} space-y-4`}
          >

            <div className="flex items-start gap-3">

              <Briefcase className="text-blue-400 shrink-0" />

              <div>

                <h2 className="text-xl font-bold">
                  {job.title}
                </h2>

                <p className="text-slate-400">
                  {job.company}
                </p>

              </div>

            </div>


            <p className="flex gap-2 text-slate-400">

              <MapPin size={18} />

              {job.location}

            </p>


            <div className="flex flex-wrap gap-2">

              <span className="bg-slate-800 px-3 py-1 rounded-lg text-sm">
                {job.source}
              </span>

              {job.fresher_hint && (

                <span className="bg-blue-950 text-blue-300 px-3 py-1 rounded-lg text-sm">
                  Possible Fresher Role
                </span>

              )}

              <span className="bg-yellow-950 text-yellow-300 px-3 py-1 rounded-lg text-sm">
                Eligibility Unverified
              </span>

            </div>


            <details>

              <summary className="cursor-pointer text-blue-400">
                View Job Description
              </summary>

              <p className="text-slate-300 mt-3 whitespace-pre-wrap break-words">
                {job.description}
              </p>

            </details>


            <p className="text-sm text-slate-400">
              Published: {
                job.published_at
                  ? job.published_at.slice(0, 10)
                  : "Unknown"
              }
            </p>


            <div className="flex flex-wrap gap-3">

              <a
                href={job.application_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 bg-slate-700 px-4 py-3 rounded-lg"
              >

                <ExternalLink size={18} />

                View Source

              </a>


              <button
                disabled={
                  job.already_imported ||
                  importing !== null ||
                  busy
                }
                onClick={() => importJob(job)}
                className="flex items-center gap-2 bg-blue-600 px-4 py-3 rounded-lg disabled:opacity-50"
              >

                <Download size={18} />

                {job.already_imported
                  ? "Imported"
                  : importing === job.application_url
                  ? "Importing..."
                  : "Import as Draft"}

              </button>

            </div>

          </article>

        ))}

      </div>


      {searched && (

        <div className="flex items-center justify-center gap-4">

          <button
            disabled={page === 1 || busy}
            onClick={() => searchJobs(page - 1)}
            className="bg-slate-800 px-4 py-2 rounded-lg disabled:opacity-50"
          >

            Previous

          </button>

          <span>Page {page}</span>

          <button
            disabled={page === 10 || busy || !jobs.length}
            onClick={() => searchJobs(page + 1)}
            className="bg-slate-800 px-4 py-2 rounded-lg disabled:opacity-50"
          >

            Next

          </button>

        </div>

      )}


      <section className={panel}>

        <h2 className="text-xl font-bold">
          Imported Job Management
        </h2>

        <p className="text-slate-400 mt-3">
          Verify the company, eligibility, experience,
          graduation batch, required skills and official
          application link before publishing.
        </p>

        <Link
          to="/admin/jobs"
          className="inline-block mt-4 bg-blue-600 px-5 py-3 rounded-lg"
        >

          Manage Imported Jobs

        </Link>

      </section>

    </div>

  );
}
