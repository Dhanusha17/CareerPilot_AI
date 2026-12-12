
import { useEffect, useState } from "react";

import {
  Target,
  CheckCircle,
  AlertCircle,
  BookOpen,
  Sparkles,
} from "lucide-react";

import { Link } from "react-router-dom";

import useAuth from "../hooks/useAuth";

import {
  getSkillRoles,
  analyzeSkillGap,
  generateSkillRoadmap,
} from "../services/skillService";


export default function SkillGap() {

  const { token, user } = useAuth();

  const [roles, setRoles] = useState({});
  const [role, setRole] = useState("Linux Engineer");

  const [customSkills, setCustomSkills] =
    useState("");

  const [hours, setHours] = useState(2);
  const [days, setDays] = useState(30);

  const [analysis, setAnalysis] = useState(null);
  const [roadmap, setRoadmap] = useState("");

  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const isAdmin = user?.role === "admin";


  useEffect(() => {

    let active = true;

    async function loadRoles() {

      try {

        const data = await getSkillRoles(token);

        if (active) {
          setRoles(data);
        }

      } catch {

        if (active) {
          setError("Unable to load target roles.");
        }
      }
    }

    loadRoles();

    return () => {
      active = false;
    };

  }, [token]);


  function getPayload() {

    return {

      target_role: role,

      required_skills: customSkills
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean),
    };
  }


  function showError(err) {

    const detail = err.response?.data?.detail;

    setError(
      typeof detail === "string"
        ? detail
        : "Unable to complete the request."
    );
  }


  async function analyze() {

    setBusy(true);
    setError("");
    setAnalysis(null);
    setRoadmap("");

    try {

      const result = await analyzeSkillGap(
        getPayload(),
        token
      );

      setAnalysis(result);

    } catch (err) {

      showError(err);

    } finally {

      setBusy(false);
    }
  }


  async function createRoadmap() {

    if (!consent) {

      setError("Consent is required.");
      return;
    }

    setBusy(true);
    setError("");
    setRoadmap("");

    try {

      const result = await generateSkillRoadmap(
        {
          ...getPayload(),
          available_hours: Number(hours),
          duration_days: Number(days),
          consent,
        },
        token
      );

      setAnalysis(result.analysis);
      setRoadmap(result.roadmap);

    } catch (err) {

      showError(err);

    } finally {

      setBusy(false);
    }
  }


  const panel =
    "bg-slate-900 border border-slate-800 rounded-xl p-6";

  const input =
    "w-full bg-slate-800 border border-slate-700 rounded-lg p-3 mt-2 text-white";


  return (

    <div className="p-6 space-y-6 text-white">

      <div>

        <h1 className="text-3xl font-bold">
          Skill Gap Analysis
        </h1>

        <p className="text-slate-400 mt-2">
          Identify missing skills and build your
          personalized career learning roadmap.
        </p>

      </div>


      {error && (

        <div className="bg-red-950 text-red-300 p-4 rounded-lg">
          {error}
        </div>

      )}


      <section className={`${panel} space-y-5`}>

        <h2 className="text-xl font-bold flex gap-2">

          <Target className="text-blue-400" />

          Select Target Role

        </h2>

        <label className="block">

          Target Job Role

          <select
            value={role}
            disabled={busy}
            onChange={(event) => {

              setRole(event.target.value);
              setAnalysis(null);
              setRoadmap("");

            }}
            className={input}
          >

            {Object.keys(roles).map((item) => (

              <option key={item}>
                {item}
              </option>

            ))}

          </select>

        </label>


        <div>

          <h3 className="font-semibold mb-3">
            Standard Required Skills
          </h3>

          <div className="flex flex-wrap gap-2">

            {(roles[role] || []).map((skill) => (

              <span
                key={skill}
                className="bg-slate-800 px-3 py-2 rounded-lg text-sm"
              >
                {skill}
              </span>

            ))}

          </div>

        </div>


        <label className="block">

          Custom Job Requirements (Optional)

          <textarea
            rows={4}
            value={customSkills}
            disabled={busy}
            onChange={(event) => {

              setCustomSkills(event.target.value);
              setAnalysis(null);
              setRoadmap("");

            }}
            placeholder="Linux, AWS, Docker, Networking"
            className={input}
          />

          <p className="text-sm text-slate-400 mt-2">
            Enter comma-separated skills to replace
            the standard role requirements.
          </p>

        </label>


        <button
          onClick={analyze}
          disabled={busy}
          className="bg-blue-600 px-5 py-3 rounded-lg disabled:opacity-50"
        >

          {busy ? "Processing..." : "Analyze Skill Gap"}

        </button>

      </section>


      {analysis && (

        <>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">

            {[
              [
                "Skill Match",
                `${analysis.skill_match_percentage}%`,
              ],
              [
                "Required Skills",
                analysis.total_required,
              ],
              [
                "Matched Skills",
                analysis.total_matched,
              ],
              [
                "Missing Skills",
                analysis.total_missing,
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


          <section className={panel}>

            <h2 className="text-xl font-bold mb-5">
              Skill Match Progress
            </h2>

            <div className="h-4 bg-slate-800 rounded-full overflow-hidden">

              <div
                className="h-full bg-blue-600 rounded-full"
                style={{
                  width:
                    `${analysis.skill_match_percentage}%`,
                }}
              />

            </div>

            <p className="text-slate-400 text-sm mt-3">
              Based on self-reported profile skills.
              This does not measure practical proficiency.
            </p>

          </section>


          <div className="grid md:grid-cols-2 gap-5">

            <section className={panel}>

              <h2 className="text-xl font-bold flex gap-2 mb-5">

                <CheckCircle className="text-green-400" />

                Matching Skills

              </h2>

              {analysis.matched_skills.map((skill) => (

                <div
                  key={skill}
                  className="bg-green-950 text-green-300 p-3 rounded-lg mb-2"
                >
                  {skill}
                </div>

              ))}

              {!analysis.matched_skills.length && (

                <p className="text-slate-400">
                  No matching skills recorded.
                </p>

              )}

            </section>


            <section className={panel}>

              <h2 className="text-xl font-bold flex gap-2 mb-5">

                <AlertCircle className="text-red-400" />

                Missing Skills

              </h2>

              {analysis.missing_skills.map((skill) => (

                <div
                  key={skill}
                  className="bg-red-950 text-red-300 p-3 rounded-lg mb-2"
                >
                  {skill}
                </div>

              ))}

              {!analysis.missing_skills.length && (

                <p className="text-green-400">
                  All required skill names are recorded.
                </p>

              )}

            </section>

          </div>


          <Link
            to="/profile"
            className="inline-block text-blue-400"
          >
            Update Your Profile Skills
          </Link>

        </>

      )}


      <section className={`${panel} space-y-5`}>

        <h2 className="text-xl font-bold flex gap-2">

          <Sparkles className="text-purple-400" />

          AI Learning Roadmap

        </h2>

        {!isAdmin ? (

          <p className="text-slate-400">
            AI roadmap generation is currently
            available only to administrators.
          </p>

        ) : (

          <>

            <div className="grid md:grid-cols-2 gap-5">

              <label>

                Daily Study Hours

                <input
                  type="number"
                  min="1"
                  max="12"
                  value={hours}
                  disabled={busy}
                  onChange={(event) =>
                    setHours(event.target.value)
                  }
                  className={input}
                />

              </label>


              <label>

                Learning Duration

                <select
                  value={days}
                  disabled={busy}
                  onChange={(event) =>
                    setDays(event.target.value)
                  }
                  className={input}
                >

                  {[7, 15, 30, 60, 90, 180].map((day) => (

                    <option key={day} value={day}>
                      {day} Days
                    </option>

                  ))}

                </select>

              </label>

            </div>


            <label className="flex gap-3 items-start">

              <input
                type="checkbox"
                checked={consent}
                onChange={(event) =>
                  setConsent(event.target.checked)
                }
              />

              <span className="text-slate-400 text-sm">
                I consent to sending my skill analysis
                and study preferences to Google Gemini.
              </span>

            </label>


            <button
              disabled={busy || !consent}
              onClick={createRoadmap}
              className="bg-purple-700 px-5 py-3 rounded-lg disabled:opacity-50"
            >

              {busy
                ? "Generating..."
                : "Generate Learning Roadmap"}

            </button>

          </>

        )}

      </section>


      {roadmap && (

        <section className={panel}>

          <h2 className="text-xl font-bold flex gap-2 mb-5">

            <BookOpen className="text-blue-400" />

            Your Personalized Learning Roadmap

          </h2>

          <div className="bg-slate-800 p-5 rounded-lg whitespace-pre-wrap break-words">
            {roadmap}
          </div>

          <button
            onClick={() => {

              const blob = new Blob(
                [roadmap],
                { type: "text/plain;charset=utf-8" }
              );

              const url = URL.createObjectURL(blob);

              const link = document.createElement("a");

              link.href = url;
              link.download = "CareerPilot_Roadmap.txt";

              link.click();

              URL.revokeObjectURL(url);

            }}
            className="mt-5 bg-blue-600 px-5 py-3 rounded-lg"
          >

            Download Roadmap

          </button>

        </section>

      )}

    </div>

  );
}
