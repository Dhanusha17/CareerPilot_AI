
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  Briefcase,
  Bookmark,
  Send,
  Calendar,
  Award,
  XCircle,
  User,
  ClipboardList,
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

import useAuth from "../hooks/useAuth";
import StatCard from "../components/StatCard";

import {
  getDashboard
} from "../services/dashboardService";


export default function Dashboard() {

  const { token } = useAuth();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {

    let active = true;

    async function loadDashboard() {

      setLoading(true);
      setError("");

      try {

        const result = await getDashboard(token);

        if (active) {
          setData(result);
        }

      } catch {

        if (active) {
          setError("Unable to load dashboard.");
        }

      } finally {

        if (active) {
          setLoading(false);
        }

      }
    }

    loadDashboard();

    return () => {
      active = false;
    };

  }, [token]);


  if (loading) {
    return (
      <p className="p-6 text-slate-400">
        Loading dashboard...
      </p>
    );
  }


  if (error || !data) {
    return (
      <div className="p-6 text-red-400">
        {error || "Dashboard unavailable"}

        <button
          onClick={() => window.location.reload()}
          className="ml-4 bg-blue-600 text-white px-4 py-2 rounded-lg"
        >
          Retry
        </button>
      </div>
    );
  }


  const stats = data.statistics || {};

  const chartData = Object.entries(stats).map(
    ([name, value]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      value,
    })
  );


  return (

    <div className="space-y-6 p-6 text-white">

      <div>
        <h1 className="text-3xl font-bold">
          Welcome, {data.name}
        </h1>

        <p className="text-slate-400 mt-2">
          Manage your career journey in one place.
        </p>
      </div>


      {/* Statistics */}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">

        <StatCard
          title="Available Jobs"
          value={data.available_jobs}
          icon={Briefcase}
        />

        <StatCard
          title="Saved Jobs"
          value={stats.saved}
          icon={Bookmark}
        />

        <StatCard
          title="Applied Status"
          value={stats.applied}
          icon={Send}
        />

        <StatCard
          title="Total Tracked Jobs"
          value={data.total_applications}
          icon={ClipboardList}
        />

        <StatCard
          title="Assessments"
          value={stats.assessment}
          icon={Calendar}
          color="text-yellow-400"
        />

        <StatCard
          title="Interviews"
          value={stats.interview}
          icon={Calendar}
          color="text-purple-400"
        />

        <StatCard
          title="Offers"
          value={stats.offer}
          icon={Award}
          color="text-green-400"
        />

        <StatCard
          title="Rejected"
          value={stats.rejected}
          icon={XCircle}
          color="text-red-400"
        />

      </div>


      {/* Profile Completion */}

      <section className="bg-slate-900 border border-slate-800 rounded-xl p-6">

        <div className="flex justify-between items-center">

          <h2 className="text-xl font-bold flex gap-2">
            <User />
            Profile Completion
          </h2>

          <span className="text-blue-400 font-bold">
            {data.profile_completion}%
          </span>

        </div>

        <div className="h-3 bg-slate-800 rounded-full mt-5 overflow-hidden">

          <div
            className="h-full bg-blue-600 rounded-full"
            style={{
              width: `${data.profile_completion}%`,
            }}
          />

        </div>

        <Link
          to="/profile"
          className="inline-block mt-5 text-blue-400"
        >
          Complete Your Profile
        </Link>

      </section>


      {/* Application Chart */}

      <section className="bg-slate-900 border border-slate-800 rounded-xl p-6">

        <h2 className="text-xl font-bold mb-6">
          Application Analytics
        </h2>

        <ResponsiveContainer width="100%" height={300}>

          <BarChart data={chartData}>

            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#334155"
            />

            <XAxis
              dataKey="name"
              stroke="#94a3b8"
              interval={0}
              angle={-25}
              textAnchor="end"
              height={65}
            />

            <YAxis
              stroke="#94a3b8"
              allowDecimals={false}
            />

            <Tooltip
              contentStyle={{
                backgroundColor: "#0f172a",
                border: "1px solid #334155",
              }}
              itemStyle={{ color: "#ffffff" }}
            />

            <Bar
              dataKey="value"
              fill="#3b82f6"
              radius={[6, 6, 0, 0]}
            />

          </BarChart>

        </ResponsiveContainer>

      </section>


      {/* Upcoming Events */}

      <section className="bg-slate-900 border border-slate-800 rounded-xl p-6">

        <h2 className="text-xl font-bold mb-5">
          Upcoming Assessments and Interviews
        </h2>

        {!data.upcoming_events.length && (
          <p className="text-slate-400">
            No upcoming events scheduled.
          </p>
        )}

        {data.upcoming_events.map((event, index) => (

          <div
            key={index}
            className="border-b border-slate-800 py-4 flex justify-between gap-4"
          >

            <div>

              <p className="font-semibold">
                {event.company}
              </p>

              <p className="text-slate-400 text-sm">
                {event.title} — {event.type}
              </p>

            </div>

            <span className="text-blue-400">
              {event.date}
            </span>

          </div>

        ))}

      </section>


      {/* Recent Applications */}

      <section className="bg-slate-900 border border-slate-800 rounded-xl p-6">

        <h2 className="text-xl font-bold mb-5">
          Recent Applications
        </h2>

        {!data.recent_applications.length && (
          <p className="text-slate-400">
            No applications tracked yet.
          </p>
        )}

        {data.recent_applications.map((item) => (

          <div
            key={item.id}
            className="flex justify-between gap-4 py-4 border-b border-slate-800"
          >

            <div>

              <p className="font-semibold">
                {item.company}
              </p>

              <p className="text-sm text-slate-400">
                {item.title}
              </p>

            </div>

            <span className="text-blue-400">
              {item.status}
            </span>

          </div>

        ))}

        <Link
          to="/applications"
          className="inline-block text-blue-400 mt-5"
        >
          View All Applications
        </Link>

      </section>


      {/* Quick Actions */}

      <section className="bg-slate-900 border border-slate-800 rounded-xl p-6">

        <h2 className="text-xl font-bold mb-5">
          Quick Actions
        </h2>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">

          {[
            ["Find Jobs", "/jobs"],
            ["Build Resume", "/resume"],
            ["Application Tracker", "/applications"],
            ["Interview Preparation", "/interviews"],
            ["Skill Gap Analysis", "/skills"],
            ["Update Profile", "/profile"],
          ].map(([label, path]) => (

            <Link
              key={path}
              to={path}
              className="bg-slate-800 hover:bg-blue-600 transition rounded-lg p-4 text-center"
            >
              {label}
            </Link>

          ))}

        </div>

      </section>

    </div>

  );

}
