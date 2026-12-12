
import { useState } from "react";

import {
  MessageSquare,
  Brain,
  Send,
  RefreshCw,
  ClipboardCheck,
} from "lucide-react";

import useAuth from "../hooks/useAuth";

import {
  generateInterviewQuestion,
  evaluateInterviewAnswer,
} from "../services/interviewService";


const roles = [
  "Linux Engineer",
  "Linux Support Engineer",
  "System Administrator",
  "Cloud Engineer",
  "AWS Cloud Support Associate",
  "DevOps Engineer",
  "Technical Support Engineer",
  "NOC Engineer",
  "Associate Software Engineer",
  "Graduate Engineer Trainee",
  "Python Developer",
];

const topics = [
  "Linux",
  "Operating Systems",
  "Computer Networking",
  "Python",
  "AWS",
  "Azure",
  "Git and GitHub",
  "Docker",
  "Kubernetes",
  "Terraform",
  "Ansible",
  "CI/CD",
  "SQL",
  "DBMS",
  "Troubleshooting",
  "Project Explanation",
  "Communication Skills",
  "HR Interview",
];

const initialSettings = {
  role: "Linux Engineer",
  topic: "Linux",
  difficulty: "Beginner",
  interview_type: "Technical",
};


export default function InterviewPrep() {

  const { token, user } = useAuth();

  const [settings, setSettings] =
    useState(initialSettings);

  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState("");
  const [history, setHistory] = useState([]);
  const [askedQuestions, setAskedQuestions] =
    useState([]);

  const [activeRole, setActiveRole] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const isAdmin = user?.role === "admin";


  function handleChange(event) {

    const { name, value } = event.target;

    setSettings((previous) => ({
      ...previous,
      [name]: value,
    }));
  }


  function showError(err) {

    const detail = err.response?.data?.detail;

    setError(
      typeof detail === "string"
        ? detail
        : "Unable to complete the AI request."
    );
  }


  async function nextQuestion() {

    if (!consent) {
      setError("Consent is required.");
      return;
    }

    setBusy(true);
    setError("");

    try {

      const result = await generateInterviewQuestion(
        {
          ...settings,
          previous_questions:
            askedQuestions.slice(-20),
        },
        token
      );

      setQuestion(result.question);
      setActiveRole(settings.role);
      setAnswer("");
      setFeedback("");

      setAskedQuestions((previous) => [
        ...previous,
        result.question,
      ]);

    } catch (err) {

      showError(err);

    } finally {

      setBusy(false);
    }
  }


  async function submitAnswer() {

    if (!answer.trim()) {
      setError("Enter your answer first.");
      return;
    }

    if (!consent) {
      setError("Consent is required.");
      return;
    }

    setBusy(true);
    setError("");

    try {

      const result = await evaluateInterviewAnswer(
        {
          role: activeRole,
          question,
          answer,
        },
        token
      );

      setFeedback(result.feedback);

      setHistory((previous) => [
        {
          question,
          answer,
          feedback: result.feedback,
        },
        ...previous,
      ]);

    } catch (err) {

      showError(err);

    } finally {

      setBusy(false);
    }
  }


  function resetSession() {

    if (!window.confirm("Reset this practice session?")) {
      return;
    }

    setQuestion("");
    setAnswer("");
    setFeedback("");
    setHistory([]);
    setAskedQuestions([]);
    setActiveRole("");
    setError("");
  }


  const panel =
    "bg-slate-900 border border-slate-800 rounded-xl p-6";

  const input =
    "w-full bg-slate-800 border border-slate-700 rounded-lg p-3 mt-2 text-white";


  return (

    <div className="p-6 space-y-6 text-white">

      <div className="flex flex-wrap justify-between gap-4">

        <div>

          <h1 className="text-3xl font-bold">
            AI Interview Preparation
          </h1>

          <p className="text-slate-400 mt-2">
            Practice realistic job interviews
            and improve your answers.
          </p>

        </div>

        <button
          onClick={resetSession}
          disabled={busy}
          className="flex gap-2 items-center bg-slate-800 px-4 py-3 rounded-lg"
        >
          <RefreshCw size={18} />
          Reset Session
        </button>

      </div>


      {error && (

        <div className="bg-red-950 text-red-300 p-4 rounded-lg">
          {error}
        </div>

      )}


      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">

        {[
          ["Questions Generated", askedQuestions.length],
          ["Answers Evaluated", history.length],
          ["Current Level", settings.difficulty],
        ].map(([label, value]) => (

          <div key={label} className={panel}>

            <p className="text-slate-400 text-sm">
              {label}
            </p>

            <p className="text-2xl font-bold mt-3">
              {value}
            </p>

          </div>

        ))}

      </div>


      <section className={panel}>

        <h2 className="text-xl font-bold mb-5">
          Interview Settings
        </h2>

        <div className="grid md:grid-cols-2 gap-5">

          {[
            ["Target Role", "role", roles],
            ["Topic", "topic", topics],
            [
              "Difficulty",
              "difficulty",
              ["Beginner", "Intermediate", "Advanced"],
            ],
            [
              "Interview Type",
              "interview_type",
              ["Technical", "HR", "Scenario", "Behavioral"],
            ],
          ].map(([label, name, options]) => (

            <label key={name}>

              {label}

              <select
                name={name}
                value={settings[name]}
                onChange={handleChange}
                disabled={busy}
                className={input}
              >

                {options.map((option) => (

                  <option key={option}>
                    {option}
                  </option>

                ))}

              </select>

            </label>

          ))}

        </div>


        {!isAdmin ? (

          <p className="mt-5 text-slate-400">
            AI interview practice is currently
            available only to administrators.
          </p>

        ) : (

          <>

            <label className="flex gap-3 items-start mt-6">

              <input
                type="checkbox"
                checked={consent}
                onChange={(event) =>
                  setConsent(event.target.checked)
                }
              />

              <span className="text-sm text-slate-400">
                I consent to sending interview settings
                and answers to Google Gemini.
                I will not include confidential information.
              </span>

            </label>

            <button
              disabled={busy || !consent}
              onClick={nextQuestion}
              className="flex gap-2 items-center mt-5 bg-blue-600 px-5 py-3 rounded-lg disabled:opacity-50"
            >

              <Brain size={20} />

              {busy
                ? "Processing..."
                : question
                ? "Next Question"
                : "Start Interview"}

            </button>

          </>

        )}

      </section>


      {question && (

        <section className={`${panel} space-y-5`}>

          <h2 className="text-xl font-bold flex gap-2">

            <MessageSquare className="text-blue-400" />

            Question {askedQuestions.length}

          </h2>

          <div className="bg-slate-800 p-5 rounded-lg whitespace-pre-wrap">
            {question}
          </div>

          <label className="block">

            Your Answer

            <textarea
              rows={8}
              value={answer}
              onChange={(event) =>
                setAnswer(event.target.value)
              }
              disabled={busy || Boolean(feedback)}
              placeholder="Answer as you would in a real interview..."
              className={input}
            />

          </label>

          <button
            onClick={submitAnswer}
            disabled={
              busy ||
              !answer.trim() ||
              !consent ||
              Boolean(feedback) ||
              !isAdmin
            }
            className="flex gap-2 items-center bg-green-700 px-5 py-3 rounded-lg disabled:opacity-50"
          >

            <Send size={18} />

            {busy ? "Evaluating..." : "Submit Answer"}

          </button>

        </section>

      )}


      {feedback && (

        <section className={panel}>

          <h2 className="text-xl font-bold flex gap-2 mb-5">

            <ClipboardCheck className="text-green-400" />

            Interview Feedback

          </h2>

          <div className="bg-slate-800 p-5 rounded-lg whitespace-pre-wrap break-words">
            {feedback}
          </div>

          <button
            onClick={nextQuestion}
            disabled={busy || !consent || !isAdmin}
            className="mt-5 bg-blue-600 px-5 py-3 rounded-lg disabled:opacity-50"
          >
            Next Question
          </button>

        </section>

      )}


      <section className={panel}>

        <h2 className="text-xl font-bold mb-5">
          Practice History
        </h2>

        {!history.length && (

          <p className="text-slate-400">
            Complete your first interview question.
          </p>

        )}

        {history.map((item, index) => (

          <details
            key={index}
            className="bg-slate-800 rounded-lg p-4 mb-3"
          >

            <summary className="cursor-pointer font-medium">
              {item.question}
            </summary>

            <h3 className="mt-4 text-blue-400 font-bold">
              Your Answer
            </h3>

            <p className="mt-2 whitespace-pre-wrap">
              {item.answer}
            </p>

            <h3 className="mt-4 text-green-400 font-bold">
              AI Feedback
            </h3>

            <p className="mt-2 whitespace-pre-wrap">
              {item.feedback}
            </p>

          </details>

        ))}

        <p className="text-sm text-slate-400 mt-4">
          Practice history is stored only during
          the current browser session on this page.
        </p>

      </section>

    </div>

  );
}
