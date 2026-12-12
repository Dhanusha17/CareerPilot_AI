
import { useEffect, useState } from "react";

import {
  CheckCircle,
  XCircle,
  AlertCircle,
  MinusCircle,
} from "lucide-react";

import {
  getJobEligibility
} from "../services/jobService";

const statusConfig = {
  passed: {
    icon: CheckCircle,
    color: "text-green-600",
    label: "Passed",
  },
  failed: {
    icon: XCircle,
    color: "text-red-600",
    label: "Not matched",
  },
  unknown: {
    icon: AlertCircle,
    color: "text-amber-600",
    label: "Missing information",
  },
  not_required: {
    icon: MinusCircle,
    color: "text-gray-500",
    label: "Not required",
  },
};

export default function EligibilityCard({
  jobId,
  token,
}) {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const load = async () => {
      setLoading(true);
      setError("");

      try {
        const data = await getJobEligibility(
          jobId,
          token
        );

        if (active) setResult(data);

      } catch {
        if (active) {
          setError("Unable to check eligibility.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    load();

    return () => {
      active = false;
    };
  }, [jobId, token]);

  if (loading) {
    return (
      <div className="bg-white border rounded-xl p-6">
        Checking your eligibility...
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="bg-white border rounded-xl p-6 text-red-600">
        {error || "Eligibility unavailable"}
      </div>
    );
  }

  const resultColor =
    result.eligibility === "Meets Recorded Criteria"
      ? "text-green-700"
      : result.eligibility === "Not Eligible"
        ? "text-red-700"
        : "text-amber-700";

  return (
    <section className="bg-white border rounded-xl p-6 space-y-6">

      <div>
        <h2 className="text-2xl font-bold">
          Personalized Job Eligibility
        </h2>

        <p className={`text-xl font-bold mt-3 ${resultColor}`}>
          {result.eligibility}
        </p>

        <p className="text-sm text-gray-500 mt-2">
          Based on your profile and recorded job requirements.
        </p>
      </div>

      {result.skill_match_percentage !== null && (
        <div>
          <div className="flex justify-between mb-2">
            <span className="font-medium">
              Required Skills Match
            </span>

            <span className="font-bold">
              {result.skill_match_percentage}%
            </span>
          </div>

          <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 rounded-full"
              style={{
                width: `${result.skill_match_percentage}%`,
              }}
            />
          </div>
        </div>
      )}

      <div className="space-y-3">
        <h3 className="font-bold text-lg">
          Eligibility Requirements
        </h3>

        {result.checks.map((check, index) => {
          const config = statusConfig[check.status];
          const Icon = config.icon;

          return (
            <div
              key={index}
              className="flex gap-3 border-b pb-3"
            >
              <Icon
                size={22}
                className={config.color}
              />

              <div>
                <p className="font-medium">
                  {check.name}
                </p>

                <p className={`text-sm ${config.color}`}>
                  {config.label}
                </p>

                <p className="text-sm text-gray-500">
                  {check.reason}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div>
        <h3 className="font-bold text-lg mb-3">
          Your Matching Skills
        </h3>

        <div className="flex flex-wrap gap-2">
          {result.matched_skills.map((skill, index) => (
            <span
              key={index}
              className="bg-green-100 text-green-800 px-3 py-2 rounded-lg"
            >
              {skill}
            </span>
          ))}
        </div>

        {!result.matched_skills.length && (
          <p className="text-gray-500">
            No required skills matched.
          </p>
        )}
      </div>

      <div>
        <h3 className="font-bold text-lg mb-3">
          Missing Required Skills
        </h3>

        <div className="flex flex-wrap gap-2">
          {result.missing_skills.map((skill, index) => (
            <span
              key={index}
              className="bg-red-100 text-red-800 px-3 py-2 rounded-lg"
            >
              {skill}
            </span>
          ))}
        </div>

        {!result.missing_skills.length && (
          <p className="text-gray-500">
            No unmatched required skills recorded.
          </p>
        )}
      </div>

      <div>
        <h3 className="font-bold text-lg mb-3">
          Career Preferences
        </h3>

        {result.preferences.map((item, index) => (
          <div
            key={index}
            className="flex justify-between border-b py-3 gap-3"
          >
            <div>
              <p className="font-medium">
                {item.name}
              </p>

              <p className="text-sm text-gray-500">
                {item.value}
              </p>
            </div>

            <span className={
              item.matched
                ? "text-green-600"
                : "text-amber-600"
            }>
              {item.matched ? "Matches" : "Not matched"}
            </span>
          </div>
        ))}
      </div>

      <p className="text-sm text-gray-500">
        This assessment is advisory. Final eligibility
        and selection are determined by the employer.
      </p>
    </section>
  );
}
