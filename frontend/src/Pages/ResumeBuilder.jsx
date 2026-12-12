
import { useEffect, useState } from "react";
import {
  FileText,
  Save,
  Download,
  Sparkles,
  Plus,
  Trash2,
} from "lucide-react";

import ResumeViewer from "../components/resume/ResumeViewer";
import ResumePreview from "../components/resume/ResumePreview";
import useAuth from "../hooks/useAuth";

import {
  extractResume,
  getResumes,
  createResume,
  updateResume,
  deleteResume,
  analyzeResumeKeywords,
  improveResume,
} from "../services/resumeService";

const initialForm = {
  title: "",
  target_role: "",
  job_description: "",
  content: "",
};

export default function ResumeBuilder() {
  const { token, user } = useAuth();

  const [viewing, setViewing] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [resumes, setResumes] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [keywords, setKeywords] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const isAdmin = user?.role === "admin";

  async function loadResumes() {
    try {
      setResumes(await getResumes(token));
    } catch {
      setError("Unable to load saved resumes.");
    }
  }

  useEffect(() => {
    loadResumes();
  }, [token]);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setAnalysis(null);
    setFeedback("");
  }

  function showError(err) {
    const detail = err.response?.data?.detail;

    setError(
      typeof detail === "string"
        ? detail
        : "Operation failed. Please try again."
    );
  }

  function newResume() {
    setSelectedId(null);
    setForm({ ...initialForm });
    setAnalysis(null);
    setFeedback("");
    setMessage("New resume ready. Enter your details or upload a file.");
    setError("");
    document.getElementById("resume-editor")?.scrollIntoView({behavior:"smooth"});
  }

  function selectResume(resume) {
    setSelectedId(resume.id);

    setForm({
      title: resume.title,
      target_role: resume.target_role || "",
      job_description: resume.job_description || "",
      content: resume.content,
    });

    setAnalysis(null);
    setFeedback("");
    setError("");
    setMessage("");
  }

  async function saveResume() {
    if (!form.title.trim() || !form.content.trim()) {
      setError("Enter a resume title and content.");
      return;
    }

    setBusy(true);
    setError("");
    setMessage("");

    try {
      const result = selectedId
        ? await updateResume(selectedId, form, token)
        : await createResume(form, token);

      setSelectedId(result.id);
      setMessage("Resume saved successfully.");

      await loadResumes();
    } catch (err) {
      showError(err);
    } finally {
      setBusy(false);
    }
  }

  async function removeResume(id) {
    if (!window.confirm("Delete this resume?")) return;

    setBusy(true);
    setError("");

    try {
      await deleteResume(id, token);

      if (selectedId === id) {
        newResume();
      }

      await loadResumes();

      setMessage("Resume deleted.");
    } catch (err) {
      showError(err);
    } finally {
      setBusy(false);
    }
  }

  async function checkKeywords() {
    const values = keywords
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    if (!form.content.trim() || !values.length) {
      setError("Enter resume content and keywords.");
      return;
    }

    setBusy(true);
    setError("");

    try {
      const result = await analyzeResumeKeywords(
        {
          content: form.content,
          keywords: values,
        },
        token
      );

      setAnalysis(result);
    } catch (err) {
      showError(err);
    } finally {
      setBusy(false);
    }
  }

  async function requestAIReview() {
    if (
      form.content.trim().length < 10 ||
      !form.target_role.trim()
    ) {
      setError("Enter resume content and target role.");
      return;
    }

    if (!consent) {
      setError("Consent is required for AI review.");
      return;
    }

    setBusy(true);
    setError("");
    setFeedback("");

    try {
      const result = await improveResume(
        {
          content: form.content,
          target_role: form.target_role,
          job_description: form.job_description,
          consent,
        },
        token
      );

      setFeedback(result.feedback);
    } catch (err) {
      showError(err);
    } finally {
      setBusy(false);
    }
  }

  function insertTemplate() {
    if (
      form.content.trim() &&
      !window.confirm("Replace current resume content?")
    ) {
      return;
    }

    setForm((previous) => ({
      ...previous,
      content: [
        user?.name || "YOUR NAME",
        "Email | Phone | LinkedIn | GitHub",
        "",
        "PROFESSIONAL SUMMARY",
        "Write your professional summary here.",
        "",
        "EDUCATION",
        "Degree | College | Graduation Year | CGPA",
        "",
        "TECHNICAL SKILLS",
        "List your actual technical skills.",
        "",
        "PROJECTS",
        "Project Name",
        "- Describe your contribution.",
        "- Describe the technologies used.",
        "",
        "CERTIFICATIONS",
        "List completed certifications.",
        "",
        "ACHIEVEMENTS",
        "List relevant verified achievements.",
      ].join("\n"),
    }));

    setAnalysis(null);
    setFeedback("");
  }

  async function uploadResume(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setBusy(true); setError("");
    try { const result = await extractResume(file, token); setSelectedId(null); setForm({...initialForm, title:file.name.replace(/\.[^.]+$/, ""), content:result.content}); setAnalysis(null); setFeedback(""); setMessage("Resume text imported. Review and save."); }
    catch(err) {showError(err);} finally {setBusy(false);}
  }
  function exportPDF() {
    if (!form.content.trim()) {
      setError("Enter resume content before exporting.");
      return;
    }

    window.print();
  }

  const inputClass =
    "w-full bg-slate-800 border border-slate-700 rounded-lg p-3 mt-2 text-white";

  const panelClass =
    "bg-slate-900 border border-slate-800 rounded-xl p-5";

  return (
    <>
      <style>{`
        @media print {
          body * {
            visibility: hidden !important;
          }

          #resume-print-area,
          #resume-print-area * {
            visibility: visible !important;
          }

          #resume-print-area {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            background: white !important;
            color: black !important;
            padding: 0 !important;
            border: none !important;
            box-shadow: none !important;
            overflow: visible !important;
          }

          @page {
            size: A4;
            margin: 0;
          }
        }
      `}</style>

      {viewing && <ResumeViewer resume={viewing} onClose={() => setViewing(null)} />}
      <div className="p-6 space-y-6 text-white">

        <div className="flex flex-wrap justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">
              AI Resume Builder
            </h1>

            <p className="text-slate-400 mt-2">
              Create and tailor your professional resume.
            </p>
          </div>

          <button
            onClick={newResume}
            disabled={busy}
            className="flex items-center gap-2 bg-blue-600 px-5 py-3 rounded-lg"
          >
            <Plus size={18} />
            New Resume
          </button>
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

        <section className={panelClass}>
          <h2 className="text-xl font-bold mb-4">
            Saved Resumes
          </h2>

          {!resumes.length && (
            <p className="text-slate-400">
              No saved resumes yet.
            </p>
          )}

          {resumes.map((resume) => (
            <div
              key={resume.id}
              className="flex items-center justify-between gap-3 border-b border-slate-800 py-3"
            >
              <button
                disabled={busy}
                onClick={() => setViewing(resume)}
                className="flex gap-3 items-center text-left"
              >
                <FileText className="text-blue-400" />

                <div>
                  <p>{resume.title}</p>

                  <p className="text-sm text-slate-400">
                    {resume.target_role}
                  </p>
                </div>
              </button>

              <button disabled={busy} onClick={() => { selectResume(resume); document.getElementById("resume-editor")?.scrollIntoView({behavior:"smooth"}); }}>Edit</button>
              <button
                disabled={busy}
                onClick={() => removeResume(resume.id)}
                className="text-red-400"
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </section>

        <div className="grid xl:grid-cols-2 gap-6">

          <section id="resume-editor" className={`${panelClass} space-y-4`}>

            <h2 className="text-xl font-bold">
              Resume Editor
            </h2>

            <label className="block">Import PDF, DOCX or TXT (5 MB)<input type="file" accept=".pdf,.docx,.txt" disabled={busy} onChange={uploadResume} className={inputClass}/></label>
            <label className="block">
              Resume Title

              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                className={inputClass}
                placeholder="Linux Engineer Resume"
              />
            </label>

            <label className="block">
              Target Role

              <input
                name="target_role"
                value={form.target_role}
                onChange={handleChange}
                className={inputClass}
              />
            </label>

            <label className="block">
              Job Description

              <textarea
                name="job_description"
                value={form.job_description}
                onChange={handleChange}
                rows={6}
                className={inputClass}
              />
            </label>

            <button
              onClick={insertTemplate}
              disabled={busy}
              className="bg-slate-700 px-4 py-2 rounded-lg"
            >
              Insert Resume Template
            </button>

            <label className="block">
              Resume Content

              <textarea
                name="content"
                value={form.content}
                onChange={handleChange}
                rows={25}
                className={`${inputClass} font-mono text-sm`}
              />
            </label>

            <div className="flex flex-wrap gap-3">

              <button
                disabled={busy}
                onClick={saveResume}
                className="flex items-center gap-2 bg-blue-600 px-4 py-3 rounded-lg"
              >
                <Save size={18} />
                Save Resume
              </button>

              <button
                onClick={exportPDF}
                className="flex items-center gap-2 bg-green-700 px-4 py-3 rounded-lg"
              >
                <Download size={18} />
                Export PDF
              </button>

            </div>

          </section>

          <section className={panelClass}>

            <h2 className="text-xl font-bold mb-4">
              Resume Preview
            </h2>

            <div id="resume-print-area">
              <ResumePreview resume={form} />
            </div>

          </section>

        </div>

        <section className={`${panelClass} space-y-4`}>

          <h2 className="text-xl font-bold">
            ATS Keyword Analysis
          </h2>

          <p className="text-slate-400 text-sm">
            Enter keywords from the job description,
            separated by commas.
          </p>

          <input
            value={keywords}
            onChange={(event) => {
              setKeywords(event.target.value);
              setAnalysis(null);
            }}
            placeholder="Linux, AWS, Python, Networking"
            className={inputClass}
          />

          <button
            disabled={busy}
            onClick={checkKeywords}
            className="bg-blue-600 px-5 py-3 rounded-lg"
          >
            Analyze Keywords
          </button>

          {analysis && (
            <div className="space-y-4">

              <p className="text-3xl font-bold">
                {analysis.keyword_match_percentage}%
              </p>

              <div className="h-3 bg-slate-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-500"
                  style={{
                    width: `${analysis.keyword_match_percentage}%`,
                  }}
                />
              </div>

              <div>
                <h3 className="text-green-400 font-bold">
                  Matched Keywords
                </h3>

                <p>
                  {analysis.matched_keywords.join(", ") || "None"}
                </p>
              </div>

              <div>
                <h3 className="text-red-400 font-bold">
                  Missing Keywords
                </h3>

                <p>
                  {analysis.missing_keywords.join(", ") || "None"}
                </p>
              </div>

              <p className="text-slate-400 text-sm">
                This is a keyword match percentage,
                not an official ATS score.
              </p>

            </div>
          )}

        </section>

        <section className={`${panelClass} space-y-4`}>

          <h2 className="text-xl font-bold flex gap-2">
            <Sparkles className="text-purple-400" />
            Gemini AI Resume Review
          </h2>

          {!isAdmin ? (
            <p className="text-slate-400">
              AI review is currently available only
              to administrators.
            </p>
          ) : (
            <>
              <label className="flex gap-3 items-start">

                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(event) =>
                    setConsent(event.target.checked)
                  }
                  className="mt-1"
                />

                <span className="text-sm text-slate-400">
                  I consent to sending the resume and job
                  description to Google Gemini for analysis.
                  I have removed unnecessary personal information.
                </span>

              </label>

              <button
                disabled={busy || !consent}
                onClick={requestAIReview}
                className="bg-purple-700 px-5 py-3 rounded-lg disabled:opacity-50"
              >
                {busy ? "Processing..." : "Improve Resume with AI"}
              </button>
            </>
          )}

          {feedback && (
            <div className="bg-slate-800 rounded-lg p-5 whitespace-pre-wrap break-words">

              {feedback}

              <button
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(feedback);
                    setMessage("AI feedback copied.");
                  } catch {
                    setError("Unable to copy feedback.");
                  }
                }}
                className="block mt-5 bg-blue-600 px-4 py-2 rounded-lg"
              >
                Copy AI Feedback
              </button>

            </div>
          )}

        </section>

      </div>
    </>
  );
}
