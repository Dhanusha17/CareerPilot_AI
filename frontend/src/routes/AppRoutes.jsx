
import { Routes, Route } from "react-router-dom";

import Home from "../Pages/Home";
import Login from "../Pages/Login";
import Register from "../Pages/Register";
import Dashboard from "../Pages/Dashboard";
import AdminPanel from "../Pages/AdminPanel";
import PendingApproval from "../Pages/PendingApproval";

import ProtectedRoute from "../components/ProtectedRoute";
import AdminRoute from "../components/AdminRoute";

import AdminLayout from "../layouts/AdminLayout";
import DashboardLayout from "../layouts/DashboardLayout";

import AdminJobs from "../Pages/AdminJobs";
import Jobs from "../Pages/Jobs";
import JobDetails from "../Pages/JobDetails";
import ApplicationTracker from "../Pages/ApplicationTracker";
import ResumeBuilder from "../Pages/ResumeBuilder";
import InterviewPrep from "../Pages/InterviewPrep";
import Profile from "../Pages/Profile";
import SkillGap from "../Pages/SkillGap";
import Settings from "../Pages/Settings";
import AdminAnalytics from "../Pages/AdminAnalytics";
import AdminSettings from "../Pages/AdminSettings";
function ComingSoon({ title }) {
  return (
    <div className="bg-slate-900 border border-slate-800 p-8 rounded-xl">

      <h1 className="text-2xl font-bold">
        {title}
      </h1>

      <p className="text-slate-400 mt-3">
        This module is under development.
      </p>

    </div>
  );
}

export default function AppRoutes() {
  return (
    <Routes>

      {/* Public routes */}

      <Route path="/" element={<Home />} />

      <Route path="/login" element={<Login />} />

      <Route path="/register" element={<Register />} />

      <Route
        path="/pending-approval"
        element={<PendingApproval />}
      />

      {/* Shared personal career workspace */}

      <Route element={<ProtectedRoute />}>

        <Route element={<DashboardLayout />}>

          <Route
            path="/dashboard"
            element={<Dashboard />}
          />

         <Route path="/jobs" element={<Jobs />} />
<Route path="/jobs/:id" element={<JobDetails />} />
          <Route
  path="/resume"
  element={<ResumeBuilder />}
/>
          <Route
  path="/applications"
  element={<ApplicationTracker />}
/>

         <Route
  path="/interviews"
  element={<InterviewPrep />}
/>
         <Route
  path="/skills"
  element={<SkillGap />}
/>

          <Route
            path="/profile"
            element={<Profile />} />
          

          <Route
            path="/settings"
            element={<Settings />}
          />

        </Route>

      </Route>

      {/* Administrator-only workspace */}

      <Route element={<AdminRoute />}>

        <Route element={<AdminLayout />}>

          <Route
            path="/admin"
            element={<AdminPanel />}
          />

          <Route
            path="/admin/students"
            element={<AdminPanel />}
          />

          <Route
            path="/admin/jobs"
            element={<AdminJobs />}
          />

          <Route
  path="/admin/analytics"
  element={<AdminAnalytics />}
/>
         <Route
  path="/admin/settings"
  element={<AdminSettings />}
/>

        </Route>

      </Route>
      
      <Route
        path="*"
        element={<h1>404 - Page Not Found</h1>}
      />

    </Routes>
    
  );
}
