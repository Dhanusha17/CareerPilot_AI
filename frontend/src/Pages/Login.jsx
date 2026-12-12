import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, LogIn } from "lucide-react";
import useAuth from "../hooks/useAuth";

export default function Login() {
  const navigate = useNavigate();
  const { login, loading } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const user = await login({
        email,
        password,
      });

      if (user.role === "admin") {
        navigate("/admin", { replace: true });
      } else if (user.status === "approved") {
        navigate("/dashboard", { replace: true });
      } else {
        navigate("/pending-approval");
      }
    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Login failed. Check your credentials."
      );
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4">

      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8">

        <h1 className="text-3xl font-bold text-white text-center">
          CareerPilot AI
        </h1>

        <p className="text-slate-400 text-center mt-2 mb-8">
          Sign in to your account
        </p>

        {error && (
          <div className="bg-red-950 text-red-300 p-3 rounded-lg mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">

          <div>
            <label className="text-slate-300 block mb-2">
              Email address
            </label>

            <div className="flex items-center gap-3 bg-slate-800 rounded-lg px-4">
              <Mail className="text-slate-400" size={20} />

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                autoComplete="email"
                required
                className="w-full bg-transparent text-white py-3 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-slate-300 block mb-2">
              Password
            </label>

            <div className="flex items-center gap-3 bg-slate-800 rounded-lg px-4">
              <Lock className="text-slate-400" size={20} />

              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
                className="w-full bg-transparent text-white py-3 outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white py-3 rounded-lg flex justify-center items-center gap-2"
          >
            <LogIn size={20} />

            {loading ? "Signing in..." : "Sign In"}
          </button>

        </form>

        <p className="text-slate-400 text-center mt-6">
          Don't have an account?{" "}
          <Link to="/register" className="text-blue-400">
            Request access
          </Link>
        </p>

      </div>
    </div>
  );
}