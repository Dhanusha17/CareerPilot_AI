
import { useState } from "react";
import { Link } from "react-router-dom";
import { register } from "../services/authService";

export default function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    college: "",
    degree: "B.E. CSE",
    graduation_year: 2027,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await register({
        ...form,
        graduation_year: Number(form.graduation_year),
      });

      setSuccess(true);
    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Registration failed. Check your details."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputStyle =
    "w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white outline-none focus:border-blue-500";

  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl p-8">

        <h1 className="text-3xl font-bold text-blue-400 text-center">
          CareerPilot AI
        </h1>

        <p className="text-slate-400 text-center mt-2 mb-6">
          Request Student Access
        </p>

        {success ? (
          <div className="text-center space-y-4">
            <h2 className="text-green-400 text-xl font-bold">
              Request Submitted Successfully
            </h2>

            <p className="text-slate-400">
              Please wait for administrator approval.
            </p>

            <Link
              to="/login"
              className="inline-block bg-blue-600 px-6 py-3 rounded-lg"
            >
              Back to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">

            {error && (
              <p className="bg-red-950 text-red-300 p-3 rounded-lg">
                {error}
              </p>
            )}

            <label className="block">
              Full Name
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                className={inputStyle}
                required
              />
            </label>

            <label className="block">
              Email Address
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                className={inputStyle}
                required
              />
            </label>

            <label className="block">
              Password
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                minLength={8}
                autoComplete="new-password"
                className={inputStyle}
                required
              />
            </label>

            <label className="block">
              College Name
              <input
                name="college"
                value={form.college}
                onChange={handleChange}
                className={inputStyle}
                required
              />
            </label>

            <label className="block">
              Degree
              <input
                name="degree"
                value={form.degree}
                onChange={handleChange}
                className={inputStyle}
                required
              />
            </label>

            <label className="block">
              Graduation Year
              <select
                name="graduation_year"
                value={form.graduation_year}
                onChange={handleChange}
                className={inputStyle}
              >
                <option value={2027}>2027</option>
              </select>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg py-3"
            >
              {loading ? "Submitting..." : "Request Access"}
            </button>

            <p className="text-center text-slate-400">
              Already registered?{" "}
              <Link to="/login" className="text-blue-400">
                Sign In
              </Link>
            </p>

          </form>
        )}
      </div>
    </div>
  );
}
