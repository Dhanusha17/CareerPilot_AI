/*import { Link } from "react-router-dom";
import { useEffect } from "react";
import { checkBackendHealth } from "../services/healthService.js";
import {
  BriefcaseBusiness,
  FileCheck,
  ChartNoAxesCombined,
  BrainCircuit,
  GraduationCap,
  ShieldCheck
} from "lucide-react";

const features = [
  {
    icon: BriefcaseBusiness,
    title: "Fresher Jobs",
    description: "Discover suitable entry-level IT opportunities."
  },
  {
    icon: FileCheck,
    title: "ATS Resume Builder",
    description: "Prepare resumes tailored to job requirements."
  },
  {
    icon: ChartNoAxesCombined,
    title: "Application Tracker",
    description: "Track applications, interviews and offers."
  },
  {
    icon: BrainCircuit,
    title: "AI Job Matching",
    description: "Analyze eligibility and identify missing skills."
  },
  {
    icon: GraduationCap,
    title: "Interview Preparation",
    description: "Prepare for technical and HR interviews."
  },
  {
    icon: ShieldCheck,
    title: "Secure Access",
    description: "Only approved students can access career tools."
  }
];

export default function Home() {
  const [backendHealthy, setBackendHealthy] = useEffect(() => {
    const checkHealth = async () => {
      try {
        const data = await checkBackendHealth();
        setBackendHealthy(data.status === "healthy");
      } catch (error) {
        console.error("Error checking backend health:", error);
        setBackendHealthy(false);
      }
    };

    checkHealth();
  }, []);
useEffect(() => {
  checkBackendHealth()
    .then((data) => {
      console.log("Backend connected:", data);
    })
    .catch((error) => {
      console.error("Backend connection failed:", error);
    });
}, []);
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <section className="px-6 py-24 text-center">
        <span className="rounded-full bg-blue-500/10 px-4 py-2 text-sm text-blue-400">
          Built for Freshers
        </span>

        <h1 className="mx-auto mt-8 max-w-4xl text-5xl font-bold md:text-6xl">
          Your Career Journey
          <span className="block text-blue-400">
            Starts Here.
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-400">
          Find suitable jobs, build ATS-friendly resumes,
          track applications and prepare for interviews
          with CareerPilot AI.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link
            to="/register"
            className="rounded-lg bg-blue-600 px-6 py-3 font-semibold hover:bg-blue-700"
          >
            Request Access
          </Link>

          <Link
            to="/login"
            className="rounded-lg border border-slate-600 px-6 py-3 hover:bg-slate-800"
          >
            Login
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-20">
        <h2 className="mb-10 text-center text-3xl font-bold">
          Everything You Need for Your First Job
        </h2>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, description }) => (
            <article
              key={title}
              className="rounded-xl border border-slate-800 bg-slate-900 p-6 transition hover:border-blue-500"
            >
              <Icon className="mb-4 h-8 w-8 text-blue-400" />
              <h3 className="text-xl font-semibold">{title}</h3>
              <p className="mt-3 text-slate-400">{description}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}*/
import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center px-6">

      <h1 className="text-5xl font-bold text-blue-400">
        CareerPilot AI
      </h1>

      <p className="text-slate-400 text-lg mt-4 text-center">
        Your AI-Powered Career Assistant
      </p>

      <div className="flex gap-4 mt-8">

        <Link
          to="/login"
          className="bg-blue-600 hover:bg-blue-700 px-8 py-3 rounded-lg"
        >
          Sign In
        </Link>

        <Link
          to="/register"
          className="border border-blue-500 px-8 py-3 rounded-lg"
        >
          Request Access
        </Link>

      </div>
    </div>
  );
}